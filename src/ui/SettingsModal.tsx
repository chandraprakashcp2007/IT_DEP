import { useState } from 'react'
import { Gauge, Music, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { Modal } from './Modal'
import { useStore } from '../state/store'
import { sound } from '../lib/audio'
import { Button } from './Button'

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, updateSettings, setQuality, profile, resetProgress } = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const qOpt = [
    { id: 'auto', label: 'Auto', sub: 'Best for this device' },
    { id: 'high', label: 'High', sub: 'Full 3D + bloom' },
    { id: 'balanced', label: 'Balanced', sub: 'Lighter 3D' },
    { id: 'low', label: 'Low', sub: 'Battery saver' },
  ] as const
  const activeQ = settings.qualityAuto ? 'auto' : settings.quality
  return (
    <Modal open={open} onClose={() => { setConfirmReset(false); onClose() }} labelledBy="settings-title" width="max-w-xl">
      <div className="hud-label">System</div>
      <h2 id="settings-title" className="mt-1 font-display text-2xl font-semibold text-white">Experience settings</h2>

      <section className="mt-7 space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            {settings.muted ? <VolumeX size={18} className="text-steel" /> : <Volume2 size={18} className="text-cyan" />}
            <div>
              <div className="font-display text-sm font-semibold text-white">Sound effects</div>
              <div className="text-xs text-steel">Clicks, rewards and celebrations</div>
            </div>
          </div>
          <Toggle on={!settings.muted} onChange={(on) => { sound.unlock(); updateSettings({ muted: !on }); sound.setMuted(!on) }} label="Sound effects" />
        </div>
        <label className="block rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-display font-semibold text-white">Volume</span>
            <span className="font-mono text-xs text-steel">{Math.round(settings.volume * 100)}%</span>
          </div>
          <input
            type="range" min={0} max={1} step={0.05} value={settings.volume}
            onChange={(e) => { const v = Number(e.target.value); updateSettings({ volume: v }); sound.setVolume(v) }}
            onPointerUp={() => sound.play('correct')}
            className="mt-3 w-full accent-[var(--color-cyan)]" aria-label="Volume"
          />
        </label>
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            <Music size={18} className={settings.ambient ? 'text-violet' : 'text-steel'} />
            <div>
              <div className="font-display text-sm font-semibold text-white">Ambient soundscape</div>
              <div className="text-xs text-steel">Soft synthesized background tone</div>
            </div>
          </div>
          <Toggle on={settings.ambient} onChange={(on) => { updateSettings({ ambient: on }); sound.unlock(); sound.setAmbient(on) }} label="Ambient soundscape" />
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-white"><Gauge size={16} className="text-cyan" /> Visual quality</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Visual quality">
          {qOpt.map((o) => (
            <button
              key={o.id} role="radio" aria-checked={activeQ === o.id}
              onClick={() => { sound.play('click'); setQuality(o.id) }}
              className={`rounded-xl border p-3 text-left transition ${activeQ === o.id ? 'border-cyan/60 bg-cyan/10 shadow-[0_0_24px_-10px_var(--color-cyan)]' : 'border-white/10 bg-white/[0.02] hover:border-white/25'}`}
            >
              <div className="font-display text-sm font-semibold text-white">{o.label}</div>
              <div className="mt-0.5 text-[11px] leading-tight text-steel">{o.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {profile && (
        <section className="mt-7 rounded-2xl border border-white/10 p-4">
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="flex items-center gap-2 text-sm text-mist/70 transition hover:text-white">
              <RotateCcw size={15} /> Reset my game progress
            </button>
          ) : (
            <div>
              <p className="text-sm text-mist">Start all 25 levels again from zero? {profile.certificate ? 'Your earned certificate stays safe.' : ''}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="quiet" onClick={() => setConfirmReset(false)}>Keep progress</Button>
                <Button size="sm" variant="ghost" onClick={() => { resetProgress(); setConfirmReset(false); onClose() }}>Reset</Button>
              </div>
            </div>
          )}
        </section>
      )}
    </Modal>
  )
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full border transition ${on ? 'border-cyan/60 bg-cyan/30' : 'border-white/15 bg-white/5'}`}>
      <span className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow transition-all duration-300 ${on ? 'left-[22px] shadow-[0_0_12px_var(--color-cyan)]' : 'left-0.5'}`} style={{ height: 22, width: 22 }} />
    </button>
  )
}
