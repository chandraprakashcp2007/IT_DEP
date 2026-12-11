import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { makeGlowTexture } from './NexusScene'

/**
 * Real-time cinematic: Digital Awakening → Keyboard/Mouse macro → particles into monitor →
 * portal flash → tunnel flight. Timeline in seconds (matches Intro.tsx overlays).
 */
import { INTRO_TIMELINE } from './timeline'

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))

interface Key { pos: THREE.Vector3; look: THREE.Vector3; t: number }
const CAM_KEYS: Key[] = [
  { t: 0.0, pos: new THREE.Vector3(-12, 2.0, 6.5), look: new THREE.Vector3(-4, 0.4, -0.5) },
  { t: 2.6, pos: new THREE.Vector3(-1, 2.6, 7.2), look: new THREE.Vector3(3, 0.5, -0.6) },
  { t: 3.8, pos: new THREE.Vector3(6.5, 3.4, 8.5), look: new THREE.Vector3(5, 1.2, -2) },
  { t: 5.0, pos: new THREE.Vector3(2.5, 7.5, 18), look: new THREE.Vector3(0, 6.5, -6) },
  { t: 5.8, pos: new THREE.Vector3(0, 7.6, 9), look: new THREE.Vector3(0, 7.6, -8) },
  { t: 6.6, pos: new THREE.Vector3(0, 7.6, -6.9), look: new THREE.Vector3(0, 7.6, -12) },
]

export class IntroScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private tunnelScene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(42, 1, 0.05, 400)
  private composer: EffectComposer | null = null
  private tunnelComposer: EffectComposer | null = null
  private start = 0
  private raf = 0
  private disposed = false
  private u = { uTime: { value: 0 }, uPower: { value: 0 }, uFlow: { value: -1 }, uReveal: { value: 0 }, uPixel: { value: 1 } }
  private keyGlow!: THREE.InstancedMesh
  private keyCount = 0
  private keyCols = 15
  private mouse!: THREE.Group
  private distantLight!: THREE.Sprite
  private envGroup = new THREE.Group()
  private desk!: THREE.Mesh
  private tunnelRings: THREE.Mesh[] = []
  private tunnelStreaks!: THREE.Points
  private streakBase = new Float32Array(0)
  private underLight!: THREE.PointLight
  private screenLight!: THREE.PointLight
  private tmpColor = new THREE.Color()

  /** QA: freeze the cinematic at a fixed time (seconds). */
  fixedTime: number | null = null

  constructor(private canvas: HTMLCanvasElement, private quality: 'high' | 'balanced') {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    const dpr = Math.min(window.devicePixelRatio, quality === 'high' ? 1.75 : 1.2)
    this.renderer.setPixelRatio(dpr)
    this.u.uPixel.value = dpr
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.scene.background = new THREE.Color('#020308')
    this.scene.fog = new THREE.FogExp2('#020308', 0.028)
    this.tunnelScene.background = new THREE.Color('#010207')
    this.tunnelScene.fog = new THREE.FogExp2('#010207', 0.018)
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = 0.35
    pmrem.dispose()
    this.buildDesk()
    this.buildTunnel()
    this.resize()
    const bloomStrength = quality === 'high' ? 1.05 : 0.7
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), bloomStrength, 0.55, 0.18))
    this.composer.addPass(new OutputPass())
    this.tunnelComposer = new EffectComposer(this.renderer)
    this.tunnelComposer.addPass(new RenderPass(this.tunnelScene, this.camera))
    this.tunnelComposer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), bloomStrength * 1.2, 0.6, 0.1))
    this.tunnelComposer.addPass(new OutputPass())
    this.resize()
    window.addEventListener('resize', this.resize)
  }

  play() {
    this.start = performance.now()
    this.loop()
  }

  private buildDesk() {
    const s = this.scene
    // Glossy desk surface with reflections from the environment
    this.desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#05070d', metalness: 0.75, roughness: 0.28 }))
    this.desk.rotation.x = -Math.PI / 2
    s.add(this.desk)

    // Keyboard chassis: brushed titanium
    const chassis = new THREE.Mesh(new RoundedBoxGeometry(17, 0.7, 6.4, 4, 0.28), new THREE.MeshStandardMaterial({ color: '#1c2231', metalness: 0.92, roughness: 0.32 }))
    chassis.position.set(0, 0.35, 0)
    s.add(chassis)
    const edge = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#45e3ff', toneMapped: false }))
    edge.position.set(0, 0.12, 3.22)
    s.add(edge)

    // Keycaps + RGB under-glow (instanced)
    const rows = 5
    const cols = this.keyCols
    this.keyCount = rows * cols
    const capGeo = new RoundedBoxGeometry(0.92, 0.5, 0.92, 2, 0.14)
    const caps = new THREE.InstancedMesh(capGeo, new THREE.MeshStandardMaterial({ color: '#10141e', metalness: 0.35, roughness: 0.42 }), this.keyCount)
    this.keyGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.02, 1.02), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), this.keyCount)
    const d = new THREE.Object3D()
    let i = 0
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = -7.14 + c * 1.02
      const z = -2.1 + r * 1.04
      d.position.set(x, 0.95, z)
      d.rotation.set(0, 0, 0)
      d.updateMatrix()
      caps.setMatrixAt(i, d.matrix)
      d.position.set(x, 0.72, z)
      d.rotation.set(-Math.PI / 2, 0, 0)
      d.updateMatrix()
      this.keyGlow.setMatrixAt(i, d.matrix)
      this.keyGlow.setColorAt(i, new THREE.Color(0, 0, 0))
      i++
    }
    s.add(caps, this.keyGlow)
    this.underLight = new THREE.PointLight('#45e3ff', 0, 14, 1.8)
    this.underLight.position.set(0, 1.6, 1)
    s.add(this.underLight)

    // Gaming mouse
    this.mouse = new THREE.Group()
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: '#141a27', metalness: 0.88, roughness: 0.26 }))
    shell.scale.set(0.95, 0.5, 1.55)
    shell.position.y = 0.42
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 24), new THREE.MeshBasicMaterial({ color: '#8fe9ff', toneMapped: false }))
    wheel.rotation.z = Math.PI / 2
    wheel.position.set(0, 0.9, -0.7)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: '#45e3ff', toneMapped: false }))
    ring.rotation.x = Math.PI / 2
    ring.scale.set(0.97, 1.58, 1)
    ring.position.y = 0.12
    this.mouse.add(shell, wheel, ring)
    this.mouse.position.set(11, 0, 1.2)
    s.add(this.mouse)

    // Monitor
    const monitor = new THREE.Group()
    monitor.position.set(0, 7.6, -8)
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(22.4, 12.8, 0.6, 4, 0.3), new THREE.MeshStandardMaterial({ color: '#0c1019', metalness: 0.9, roughness: 0.3 }))
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(21.6, 12),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `
          uniform float uTime; uniform float uPower; varying vec2 vUv;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
          void main(){
            vec2 p = vUv*2.-1.; p.x *= 1.8;
            float r = length(p); float a = atan(p.y, p.x);
            float swirl = sin(a*5. + r*9. - uTime*3.5)*.5+.5;
            float rings = sin(r*26. - uTime*9.)*.5+.5;
            float core = exp(-r*r*2.4/max(uPower*uPower,0.02));
            vec3 c1 = vec3(.27,.89,1.); vec3 c2 = vec3(.55,.45,1.); vec3 c3 = vec3(.95,.78,.46);
            vec3 col = mix(c2, c1, swirl);
            col = mix(col, c3, smoothstep(.6,1.,sin(a*3.+uTime)*.5+.5)*.25);
            col *= (rings*.45+.35) * smoothstep(2.2, 0., r) * uPower * 1.6;
            col += core * uPower * vec3(.85,.97,1.) * 2.2;
            // idle UI: faint grid & scanlines before activation
            vec2 g = abs(fract(vUv*vec2(32.,18.))-.5);
            float grid = step(.47, max(g.x,g.y)) * .05;
            float scan = sin(vUv.y*600. + uTime*20.) * .015;
            float boot = (1.-uPower);
            col += (vec3(.03,.08,.16) + grid*vec3(.2,.6,1.) + scan) * boot * 0.9;
            col += hash(vUv*uTime) * 0.02;
            gl_FragColor = vec4(col, 1.);
          }`,
      }),
    )
    screen.position.z = 0.31
    const neck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6, 0.6), new THREE.MeshStandardMaterial({ color: '#141926', metalness: 0.9, roughness: 0.3 }))
    neck.position.set(0, -8.4, -0.6)
    const foot = new THREE.Mesh(new RoundedBoxGeometry(7, 0.35, 4, 3, 0.15), new THREE.MeshStandardMaterial({ color: '#141926', metalness: 0.9, roughness: 0.3 }))
    foot.position.set(0, -11.4, 0.4)
    monitor.add(bezel, screen, neck, foot)
    s.add(monitor)
    this.screenLight = new THREE.PointLight('#6fd8ff', 0, 40, 1.4)
    this.screenLight.position.set(0, 7.6, -4)
    s.add(this.screenLight)

    // Distant awakening light
    this.distantLight = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture(), color: '#4fb8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.distantLight.position.set(0, 9, -60)
    this.distantLight.scale.set(30, 30, 1)
    s.add(this.distantLight)

    // Background architecture (fades in from fog)
    const archMat = new THREE.MeshStandardMaterial({ color: '#0b0f18', metalness: 0.85, roughness: 0.4 })
    const stripMat = new THREE.MeshBasicMaterial({ color: '#45e3ff', toneMapped: false, transparent: true, opacity: 0 })
    for (let k = 0; k < 10; k++) {
      const side = k % 2 ? 1 : -1
      const z = -20 - Math.floor(k / 2) * 12
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 40, 2.6), archMat)
      pillar.position.set(side * (18 + (k % 3) * 3), 18, z)
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 22, 0.1), stripMat)
      strip.position.set(pillar.position.x - side * 1.35, 14, z + 1.35)
      this.envGroup.add(pillar, strip)
    }
    s.add(this.envGroup)

    // Lights
    s.add(new THREE.AmbientLight('#1a2440', 0.4))
    const key = new THREE.SpotLight('#bfe9ff', 260, 60, 0.6, 0.6, 1.4)
    key.position.set(-6, 18, 10)
    key.target.position.set(0, 0, 0)
    s.add(key, key.target)
    const rim = new THREE.SpotLight('#8c72ff', 300, 60, 0.7, 0.8, 1.4)
    rim.position.set(12, 10, -14)
    s.add(rim)

    // Particle stream: from keyboard/mouse to the screen (GPU-animated bezier paths)
    const n = this.quality === 'high' ? 2600 : 1300
    const a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new Float32Array(n * 3), dl = new Float32Array(n)
    for (let k = 0; k < n; k++) {
      const fromMouse = k % 4 === 0
      const sx = fromMouse ? 11 + (Math.random() - 0.5) * 1.6 : -7.5 + Math.random() * 15
      const sz = fromMouse ? 1.2 + (Math.random() - 0.5) * 2.6 : -2.4 + Math.random() * 5
      a.set([sx, 1.0 + Math.random() * 0.3, sz], k * 3)
      b.set([(Math.random() - 0.5) * 3, 7.6 + (Math.random() - 0.5) * 2, -7.6], k * 3)
      c.set([sx * 0.5 + (Math.random() - 0.5) * 6, 6 + Math.random() * 6, 2 + Math.random() * 4], k * 3)
      dl[k] = Math.random()
    }
    const pg = new THREE.BufferGeometry()
    pg.setAttribute('position', new THREE.BufferAttribute(a, 3))
    pg.setAttribute('aEnd', new THREE.BufferAttribute(b, 3))
    pg.setAttribute('aCtrl', new THREE.BufferAttribute(c, 3))
    pg.setAttribute('aDelay', new THREE.BufferAttribute(dl, 1))
    const stream = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uFlow; uniform float uPixel; attribute vec3 aEnd; attribute vec3 aCtrl; attribute float aDelay; varying float vA; varying float vT;
        void main(){ float t = clamp((uFlow - aDelay*1.3)/1.1, 0., 1.); float e = t*t*(3.-2.*t);
          vec3 p = mix(mix(position, aCtrl, e), mix(aCtrl, aEnd, e), e);
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = (2.2 + 3.0*sin(t*3.1416)) * uPixel * (14./-mv.z);
          vA = (t > 0. && t < 1.) ? sin(t*3.1416) : 0.; vT = aDelay; }`,
      fragmentShader: `varying float vA; varying float vT; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard;
          vec3 c = mix(vec3(.3,.9,1.), vec3(.95,.8,.5), step(.86, vT)); gl_FragColor = vec4(c*2., smoothstep(.5,0.,d)*vA); }`,
    }))
    s.add(stream)

    // Ambient dust
    const dn = 500
    const dp = new Float32Array(dn * 3)
    for (let k = 0; k < dn; k++) dp.set([(Math.random() - 0.5) * 60, Math.random() * 25, -40 + Math.random() * 55], k * 3)
    const dg = new THREE.BufferGeometry()
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3))
    s.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: '#7fcfff', size: 0.06, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })))
  }

  private buildTunnel() {
    const t = this.tunnelScene
    const colors = ['#45e3ff', '#8c72ff', '#b4ecff', '#f1c776']
    for (let i = 0; i < 46; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(6 + (i % 3) * 0.6, i % 4 === 3 ? 0.05 : 0.03, 6, 96),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
      )
      ring.position.set(0, 7.6, -10 - i * 5)
      ring.rotation.z = i * 0.3
      ring.scale.y = 0.62 + (i % 2) * 0.05
      this.tunnelRings.push(ring)
      t.add(ring)
    }
    const n = 1800
    const p = new Float32Array(n * 3)
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2
      const r = 2 + Math.random() * 9
      p.set([Math.cos(a) * r, 7.6 + Math.sin(a) * r * 0.7, -10 - Math.random() * 230], k * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    this.streakBase = Float32Array.from({ length: n }, (_, k) => p[k * 3 + 2])
    this.tunnelStreaks = new THREE.Points(g, new THREE.PointsMaterial({ color: '#bfefff', size: 0.09, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }))
    t.add(this.tunnelStreaks)
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture(), color: '#9fe6ff', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }))
    glow.position.set(0, 7.6, -180)
    glow.scale.set(120, 120, 1)
    t.add(glow)
  }

  private cameraAt(t: number) {
    const ks = CAM_KEYS
    if (t <= ks[0].t) return ks[0]
    for (let i = 0; i < ks.length - 1; i++) {
      const A = ks[i], B = ks[i + 1]
      if (t <= B.t) {
        const e = ease((t - A.t) / (B.t - A.t))
        return { pos: A.pos.clone().lerp(B.pos, e), look: A.look.clone().lerp(B.look, e), t }
      }
    }
    return ks[ks.length - 1]
  }

  private loop = () => {
    if (this.disposed) return
    this.raf = requestAnimationFrame(this.loop)
    const T = INTRO_TIMELINE
    const t = this.fixedTime ?? (performance.now() - this.start) / 1000
    this.u.uTime.value = t

    if (t < T.tunnel) {
      // Scene 1: awakening
      const awake = seg(t, 0.2, 1.6)
      ;(this.distantLight.material as THREE.SpriteMaterial).opacity = awake * (1 - seg(t, 4, 6)) * 0.9
      this.renderer.toneMappingExposure = 0.25 + 0.85 * seg(t, T.desk - 0.4, T.desk + 1.6)
      const envMat = (this.envGroup.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial
      envMat.opacity = seg(t, 1.0, 2.6)
      // Scene 2: keyboard illumination wave
      const wave = t - T.keysWave
      for (let i = 0; i < this.keyCount; i++) {
        const col = i % this.keyCols
        const row = Math.floor(i / this.keyCols)
        const on = clamp01((wave * 9 - col - row * 0.5) / 3)
        const hue = 0.52 + 0.12 * Math.sin(col * 0.35 + t * 1.5)
        const pulse = 0.6 + 0.4 * Math.sin(t * 6 - col * 0.6)
        this.tmpColor.setHSL(hue, 0.9, 0.55).multiplyScalar(on * pulse * 1.8)
        this.keyGlow.setColorAt(i, this.tmpColor)
      }
      if (this.keyGlow.instanceColor) this.keyGlow.instanceColor.needsUpdate = true
      this.underLight.intensity = 30 * seg(t, T.keysWave, T.keysWave + 1)
      // Mouse glides toward the monitor
      const mm = ease(seg(t, T.mouseMove, T.mouseMove + 1.4))
      this.mouse.position.set(11 - mm * 4.2, 0, 1.2 - mm * 2.6)
      this.mouse.rotation.y = mm * 0.35
      // Particle flow + portal power
      this.u.uFlow.value = t >= T.flow ? (t - T.flow) * 1.2 : -1
      this.u.uPower.value = 0.08 + 0.92 * ease(seg(t, T.flow + 0.3, T.flash))
      this.screenLight.intensity = 400 * this.u.uPower.value
      const cam = this.cameraAt(t)
      // subtle handheld drift for a camera feel
      this.camera.position.copy(cam.pos).add(new THREE.Vector3(Math.sin(t * 0.9) * 0.05, Math.sin(t * 1.3) * 0.04, 0))
      this.camera.lookAt(cam.look)
      this.composer!.render()
    } else {
      // Scene 3: tunnel flight, decelerating into calm
      const tt = t - T.tunnel
      const speed = 70 * Math.exp(-tt * 0.55) + 6
      this.camera.position.set(Math.sin(tt * 0.4) * 0.3, 7.6 + Math.cos(tt * 0.3) * 0.2, -6.9)
      this.camera.lookAt(0, 7.6, -40)
      this.camera.rotation.z = Math.sin(tt * 0.25) * 0.06
      // distance travelled = integral of speed(t) = 70/0.55 * (1 - e^(-0.55 t)) + 6 t
      const dist = (70 / 0.55) * (1 - Math.exp(-tt * 0.55)) + 6 * tt
      this.tunnelRings.forEach((r, i) => {
        r.position.z = -4 - ((((-10 - i * 5 + 4) * -1 - dist * 1.0) % 230) + 230) % 230
        r.rotation.z = i * 0.3 + tt * 0.12
      })
      const pos = this.tunnelStreaks.geometry.attributes.position as THREE.BufferAttribute
      const base = this.streakBase
      for (let k = 0; k < pos.count; k++) {
        pos.setZ(k, -4 - ((((-base[k] - 4) - dist * 2.0) % 230) + 230) % 230)
      }
      pos.needsUpdate = true
      void speed
      this.renderer.toneMappingExposure = 1.1
      this.tunnelComposer!.render()
    }
  }

  private resize = () => {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.composer?.setSize(w, h)
    this.tunnelComposer?.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.fov = w / h < 0.8 ? 68 : 42
    this.camera.updateProjectionMatrix()
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resize)
    for (const sc of [this.scene, this.tunnelScene]) sc.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose?.()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose?.()
    })
    this.scene.environment?.dispose()
    this.composer?.dispose()
    this.tunnelComposer?.dispose()
    this.renderer.dispose()
  }
}
