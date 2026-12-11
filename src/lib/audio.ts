/**
 * Synthesized sound design (Web Audio API). No audio files, no licensing issues.
 * The AudioContext is only created after a user gesture (browser autoplay policy).
 * Every call is wrapped so audio failure never affects gameplay.
 */
type Cue = 'click' | 'hover' | 'correct' | 'wrong' | 'level' | 'achievement' | 'certificate' | 'whoosh' | 'scan' | 'granted' | 'type'

class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private ambientNodes: AudioNode[] = []
  private ambientGain: GainNode | null = null
  muted = false
  volume = 0.7
  ambientOn = true

  private ensure(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AC) return null
        this.ctx = new AC()
        this.master = this.ctx.createGain()
        this.master.gain.value = this.muted ? 0 : this.volume
        const comp = this.ctx.createDynamicsCompressor()
        this.master.connect(comp).connect(this.ctx.destination)
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume()
      return this.ctx
    } catch {
      return null
    }
  }

  /** Call from a user gesture to unlock audio. */
  unlock() {
    this.ensure()
    if (this.ambientOn && !this.muted) this.startAmbient()
  }

  setMuted(m: boolean) {
    this.muted = m
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.05)
    if (!m && this.ambientOn) this.startAmbient()
  }
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v))
    if (this.master && this.ctx && !this.muted) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05)
  }
  setAmbient(on: boolean) {
    this.ambientOn = on
    if (on) this.startAmbient()
    else this.stopAmbient()
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType, gain: number, glideTo?: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, start)
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, start + dur)
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(gain, start + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    o.connect(g).connect(this.master!)
    o.start(start)
    o.stop(start + dur + 0.05)
  }

  private noise(start: number, dur: number, gain: number, from: number, to: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * dur)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 1.2
    f.frequency.setValueAtTime(from, start)
    f.frequency.exponentialRampToValueAtTime(to, start + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(gain, start + dur * 0.4)
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    src.connect(f).connect(g).connect(this.master!)
    src.start(start)
  }

  play(cue: Cue) {
    if (this.muted) return
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    try {
      const t = ctx.currentTime + 0.005
      switch (cue) {
        case 'hover': this.tone(1800, t, 0.05, 'sine', 0.025); break
        case 'type': this.tone(2400 + Math.random() * 400, t, 0.03, 'square', 0.012); break
        case 'click': this.tone(880, t, 0.07, 'triangle', 0.09, 1320); break
        case 'correct':
          this.tone(784, t, 0.16, 'sine', 0.14); this.tone(1175, t + 0.08, 0.26, 'sine', 0.12); this.tone(1568, t + 0.16, 0.3, 'triangle', 0.05); break
        case 'wrong': this.tone(330, t, 0.22, 'sine', 0.1, 247); this.tone(262, t + 0.1, 0.25, 'sine', 0.06); break
        case 'whoosh': this.noise(t, 0.7, 0.18, 300, 4800); break
        case 'scan': for (let i = 0; i < 6; i++) this.tone(1200 + i * 120, t + i * 0.09, 0.06, 'square', 0.02); break
        case 'granted': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.09, 0.45, 'sine', 0.1)); this.noise(t, 0.9, 0.06, 2000, 8000); break
        case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.07, 0.5, 'triangle', 0.09)); break
        case 'achievement':
          [392, 523, 659, 784].forEach((f, i) => this.tone(f, t + i * 0.12, 0.9, 'sine', 0.1))
          ;[1047, 1319, 1568].forEach((f, i) => this.tone(f, t + 0.5 + i * 0.1, 1.1, 'triangle', 0.05)); this.noise(t + 0.4, 1.4, 0.05, 3000, 9000); break
        case 'certificate':
          [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.11, 1.4, 'sine', 0.08)); this.noise(t, 2, 0.05, 1500, 9000); break
      }
    } catch {
      /* never break gameplay because of audio */
    }
  }

  private startAmbient() {
    const ctx = this.ensure()
    if (!ctx || !this.master || this.ambientNodes.length) return
    try {
      const g = ctx.createGain()
      g.gain.value = 0
      g.gain.setTargetAtTime(0.05, ctx.currentTime, 2.5)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 520
      filter.Q.value = 3
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.05
      lfoGain.gain.value = 260
      lfo.connect(lfoGain).connect(filter.frequency)
      lfo.start()
      const nodes: AudioNode[] = [g, filter, lfo, lfoGain]
      ;[55, 82.4, 110, 164.8, 220.4].forEach((f, i) => {
        const o = ctx.createOscillator()
        o.type = i % 2 ? 'sawtooth' : 'sine'
        o.frequency.value = f
        o.detune.value = (i - 2) * 6
        const og = ctx.createGain()
        og.gain.value = i % 2 ? 0.08 : 0.25
        o.connect(og).connect(filter)
        o.start()
        nodes.push(o, og)
      })
      filter.connect(g).connect(this.master)
      this.ambientGain = g
      this.ambientNodes = nodes
    } catch {
      /* ignore */
    }
  }

  private stopAmbient() {
    if (!this.ctx || !this.ambientGain) return
    const nodes = this.ambientNodes
    this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4)
    this.ambientNodes = []
    this.ambientGain = null
    setTimeout(() => nodes.forEach((n) => { try { (n as OscillatorNode).stop?.(); n.disconnect() } catch { /* */ } }), 2000)
  }
}

export const sound = new SoundEngine()
