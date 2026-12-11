import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export type NexusMood = 'entry' | 'dashboard' | 'farewell' | 'world'

const MOODS: Record<NexusMood, { a: THREE.Color; b: THREE.Color; cam: THREE.Vector3; look: THREE.Vector3 }> = {
  entry: { a: new THREE.Color('#45e3ff'), b: new THREE.Color('#8c72ff'), cam: new THREE.Vector3(0, 6, 34), look: new THREE.Vector3(0, 9, -40) },
  dashboard: { a: new THREE.Color('#3aa8ff'), b: new THREE.Color('#8c72ff'), cam: new THREE.Vector3(0, 11, 40), look: new THREE.Vector3(0, 6, -60) },
  farewell: { a: new THREE.Color('#f1c776'), b: new THREE.Color('#45e3ff'), cam: new THREE.Vector3(0, 4, 26), look: new THREE.Vector3(0, 12, -40) },
  world: { a: new THREE.Color('#45e3ff'), b: new THREE.Color('#8c72ff'), cam: new THREE.Vector3(0, 8, 36), look: new THREE.Vector3(0, 8, -50) },
}

export class NexusScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private composer: EffectComposer | null = null
  private clock = new THREE.Clock()
  private raf = 0
  private mouse = new THREE.Vector2()
  private camTarget = new THREE.Vector3()
  private lookTarget = new THREE.Vector3()
  private look = new THREE.Vector3()
  private colorA = new THREE.Color()
  private colorB = new THREE.Color()
  private uniforms = {
    uTime: { value: 0 }, uColorA: { value: new THREE.Color() }, uColorB: { value: new THREE.Color() }, uPixel: { value: 1 },
  }
  private rings: THREE.Mesh[] = []
  private strips!: THREE.InstancedMesh
  private disposed = false
  private running = true

  constructor(private canvas: HTMLCanvasElement, private quality: 'high' | 'balanced', mood: NexusMood) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === 'high', alpha: false, powerPreference: 'high-performance' })
    const dpr = Math.min(window.devicePixelRatio, quality === 'high' ? 1.75 : 1.15)
    this.renderer.setPixelRatio(dpr)
    this.uniforms.uPixel.value = dpr
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.scene.background = new THREE.Color('#04060d')
    this.scene.fog = new THREE.FogExp2('#04060d', 0.0125)
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 600)
    const m = MOODS[mood]
    this.colorA.copy(m.a)
    this.colorB.copy(m.b)
    this.camera.position.copy(m.cam)
    this.camTarget.copy(m.cam)
    this.lookTarget.copy(m.look)
    this.look.copy(m.look)
    this.build()
    this.resize()
    if (quality === 'high') {
      this.composer = new EffectComposer(this.renderer)
      this.composer.addPass(new RenderPass(this.scene, this.camera))
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.85, 0.6, 0.12))
      this.composer.addPass(new OutputPass())
      this.composer.setPixelRatio(dpr)
    }
    window.addEventListener('resize', this.resize)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    document.addEventListener('visibilitychange', this.onVisibility)
    this.loop()
  }

  setPaused(p: boolean) {
    const wasRunning = this.running
    this.paused = p
    this.running = !p && !document.hidden
    if (this.running && !wasRunning) { this.clock.getDelta(); this.loop() }
  }

  setMood(mood: NexusMood) {
    const m = MOODS[mood]
    this.colorA.copy(m.a)
    this.colorB.copy(m.b)
    this.camTarget.copy(m.cam)
    this.lookTarget.copy(m.look)
  }

  private build() {
    const u = this.uniforms
    // --- Floor: analytic grid with travelling energy pulse
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600, 1, 1),
      new THREE.ShaderMaterial({
        uniforms: u,
        fog: false,
        vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; varying vec3 vW;
          float grid(vec2 p, float s){ vec2 q=p/s; vec2 g=abs(fract(q-.5)-.5)/fwidth(q); return 1.-min(min(g.x,g.y),1.); }
          void main(){
            float d = length(vW.xz - vec2(0.,-30.));
            float fade = exp(-d*0.018);
            float g1 = grid(vW.xz, 6.0)*0.55 + grid(vW.xz, 30.0)*0.9;
            float pr = mod(uTime*18., 240.);
            float pulse = smoothstep(3.5, 0., abs(d-pr)) * (1.- pr/240.);
            vec3 col = mix(uColorB, uColorA, smoothstep(0., 120., d)) * g1 * (0.22 + pulse*1.6) * fade;
            col += uColorA * pulse * 0.05 * fade;
            col += vec3(0.008,0.012,0.03) * fade;
            gl_FragColor = vec4(col, 1.);
          }`,
      }),
    )
    floor.rotation.x = -Math.PI / 2
    this.scene.add(floor)

    // --- Architecture: monolithic pillars receding into fog
    const count = 34
    const pillarGeo = new THREE.BoxGeometry(3.2, 80, 3.2)
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#0b0f19', metalness: 0.85, roughness: 0.45 })
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, count)
    const stripGeo = new THREE.BoxGeometry(0.14, 1, 0.14)
    const stripMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
    this.strips = new THREE.InstancedMesh(stripGeo, stripMat, count)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const row = Math.floor(i / 2)
      const x = side * (26 + (row % 3) * 5)
      const z = 20 - row * 16
      const h = 0.7 + ((row * 37) % 10) / 20
      dummy.position.set(x, 40 * h - 4, z)
      dummy.scale.set(1, h, 1)
      dummy.updateMatrix()
      pillars.setMatrixAt(i, dummy.matrix)
      dummy.position.set(x - side * 1.65, 18 + (row % 4) * 6, z)
      dummy.scale.set(1, 18 + (row % 5) * 8, 1)
      dummy.updateMatrix()
      this.strips.setMatrixAt(i, dummy.matrix)
      this.strips.setColorAt(i, new THREE.Color(i % 5 === 0 ? '#f1c776' : '#45e3ff'))
    }
    this.scene.add(pillars, this.strips)

    // --- Overhead beams
    const beamMat = new THREE.MeshStandardMaterial({ color: '#0a0e17', metalness: 0.9, roughness: 0.4 })
    for (let i = 0; i < 6; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(80, 1.6, 2.2), beamMat)
      beam.position.set(0, 62, -10 - i * 40)
      this.scene.add(beam)
    }

    // --- Holographic ring core
    const ringGroup = new THREE.Group()
    ringGroup.position.set(0, 18, -70)
    const ringData: [number, number, string][] = [[16, 0.07, '#45e3ff'], [12.5, 0.05, '#8c72ff'], [20, 0.04, '#b4ecff'], [9, 0.09, '#f1c776']]
    ringData.forEach(([r, t, c], i) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(r, t, 8, 160),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
      )
      mesh.rotation.set(Math.PI / 2 + i * 0.35, i * 0.6, 0)
      this.rings.push(mesh)
      ringGroup.add(mesh)
    })
    // Light core glow
    const glowTex = makeGlowTexture()
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#7fdcff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }))
    glow.scale.set(46, 46, 1)
    ringGroup.add(glow)
    this.scene.add(ringGroup)

    // Volumetric shaft of light
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(6, 18, 120, 48, 1, true),
      new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 uColorA; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.-abs(dot(vN,vV)), 2.0); float a = smoothstep(0.,0.6,vUv.y)*smoothstep(1.,0.4,vUv.y);
          float flick = 0.85+0.15*sin(uTime*1.3+vUv.y*6.);
          gl_FragColor = vec4(uColorA*0.9, (1.-f)*a*0.06*flick); }`,
      }),
    )
    shaft.position.set(0, 50, -70)
    this.scene.add(shaft)

    // --- Particles (dust in the light)
    const n = this.quality === 'high' ? 2400 : 1100
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 160
      pos[i * 3 + 1] = Math.random() * 70
      pos[i * 3 + 2] = 40 - Math.random() * 220
      seed[i] = Math.random()
    }
    const pg = new THREE.BufferGeometry()
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const points = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTime; uniform float uPixel; attribute float aSeed; varying float vA; varying float vS;
        void main(){ vec3 p = position; p.y = mod(p.y + uTime*(0.6+aSeed*1.6), 70.); p.x += sin(uTime*0.3+aSeed*20.)*1.5;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = (1.2+aSeed*2.6)*uPixel*(60./-mv.z); vA = (0.35+0.65*sin(uTime*2.+aSeed*40.))*smoothstep(260.,20.,-mv.z); vS=aSeed; }`,
      fragmentShader: `uniform vec3 uColorA; uniform vec3 uColorB; varying float vA; varying float vS;
        void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float s=smoothstep(.5,0.,d);
        gl_FragColor = vec4(mix(uColorA,uColorB,step(.8,vS))*1.4, s*vA*0.85); }`,
    }))
    this.scene.add(points)

    // Lighting for metal surfaces
    this.scene.add(new THREE.AmbientLight('#2a3a66', 0.6))
    const key = new THREE.PointLight('#45e3ff', 900, 160, 1.6)
    key.position.set(0, 24, -60)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight('#8c72ff', 0.8)
    rim.position.set(-30, 40, -80)
    this.scene.add(rim)
  }

  private onPointer = (e: PointerEvent) => {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  }
  private paused = false
  private onVisibility = () => {
    const was = this.running
    this.running = !document.hidden && !this.paused
    if (this.running && !was) { this.clock.getDelta(); this.loop() }
  }
  private resize = () => {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.composer?.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.fov = w / h < 0.8 ? 62 : 48
    this.camera.updateProjectionMatrix()
  }

  private loop = () => {
    if (this.disposed || !this.running) return
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const t = (this.uniforms.uTime.value += dt)
    const k = 1 - Math.pow(0.0015, dt)
    this.uniforms.uColorA.value.lerp(this.colorA, k)
    this.uniforms.uColorB.value.lerp(this.colorB, k)
    const desired = this.camTarget.clone().add(new THREE.Vector3(this.mouse.x * 3.5 + Math.sin(t * 0.07) * 2, -this.mouse.y * 1.8 + Math.sin(t * 0.11) * 0.8, 0))
    this.camera.position.lerp(desired, 1 - Math.pow(0.04, dt))
    this.look.lerp(this.lookTarget, 1 - Math.pow(0.05, dt))
    this.camera.lookAt(this.look)
    this.rings.forEach((r, i) => { r.rotation.z += dt * (0.08 + i * 0.05) * (i % 2 ? -1 : 1); r.rotation.x += dt * 0.03 * (i + 1) })
    if (this.strips.instanceColor) {
      // emissive strips breathe gently
      const s = 0.85 + Math.sin(t * 1.4) * 0.15
      ;(this.strips.material as THREE.MeshBasicMaterial).color.setScalar(s * 1.6)
    }
    if (this.composer) this.composer.render()
    else this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resize)
    window.removeEventListener('pointermove', this.onPointer)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose?.()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose?.()
    })
    this.composer?.dispose()
    this.renderer.dispose()
  }
}

export function makeGlowTexture(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.2, 'rgba(200,240,255,0.6)')
  grd.addColorStop(0.5, 'rgba(80,180,255,0.15)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
