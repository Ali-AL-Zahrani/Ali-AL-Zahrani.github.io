import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { projects } from '../content'
import { noise3 } from './glsl'
import { looks } from './looks'
import Planet from './Planet'
import { SUN_RADIUS, easeInOutCubic, getGlowTexture, nowSeconds, planetAnchors, transitProgress } from './shared'

export type View = { kind: 'launch' } | { kind: 'system' } | { kind: 'planet'; slug: string }

type SceneProps = {
  view: View
  hovered: string | null
  onHover: (slug: string | null) => void
  onSelect: (slug: string) => void
  reducedMotion: boolean
}

/* ---------- star field ---------- */

function Stars() {
  const ref = useRef<THREE.Points>(null)
  const { geometry, material } = useMemo(() => {
    const count = 3200
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    let seed = 913
    const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const tints = [
      [0.93, 0.91, 0.86], [1.0, 0.84, 0.67], [0.78, 0.84, 1.0], [1.0, 0.93, 0.82], [0.86, 0.89, 1.0],
    ]
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1
      const th = rand() * Math.PI * 2
      const r = 160 + rand() * 140
      const s = Math.sqrt(1 - u * u)
      pos.set([Math.cos(th) * s * r, u * r, Math.sin(th) * s * r], i * 3)
      const t = tints[Math.floor(rand() * tints.length)]
      const b = 0.35 + Math.pow(rand(), 3) * 0.65
      col.set([t[0] * b, t[1] * b, t[2] * b], i * 3)
      size[i] = rand() > 0.97 ? 2.6 + rand() * 1.6 : 0.8 + rand() * 1.3
      phase[i] = rand() * Math.PI * 2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.setAttribute('size', new THREE.BufferAttribute(size, 1))
    g.setAttribute('phase', new THREE.BufferAttribute(phase, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uDpr: { value: Math.min(window.devicePixelRatio, 2) } },
      vertexShader: /* glsl */ `
        attribute float size; attribute float phase; attribute vec3 color;
        uniform float uTime; uniform float uDpr;
        varying vec3 vCol; varying float vTw;
        void main(){
          vCol = color;
          vTw = 0.78 + 0.22*sin(uTime*(0.6+fract(phase)*1.4) + phase);
          gl_PointSize = size * uDpr;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vCol; varying float vTw;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float a = smoothstep(0.5, 0.0, length(c));
          gl_FragColor = vec4(vCol * vTw, a);
        }`,
    })
    return { geometry: g, material: m }
  }, [])
  useFrame(() => {
    const t = nowSeconds()
    material.uniforms.uTime.value = t
    if (ref.current) ref.current.rotation.y = t * 0.0015 // very slow drift
  })
  return <points ref={ref} geometry={geometry} material={material} />
}

/* ---------- the star ---------- */

function Sun() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vObj; varying vec3 vN; varying vec3 vPosW;
          void main(){ vObj = position; vN = normalize(mat3(modelMatrix)*normal);
            vec4 w = modelMatrix*vec4(position,1.0); vPosW = w.xyz;
            gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying vec3 vObj; varying vec3 vN; varying vec3 vPosW;
          ${noise3}
          void main(){
            vec3 p = normalize(vObj);
            float n = fbm(p*4.0 + vec3(0.0, uTime*0.02, 0.0));
            float g = snoise(p*22.0 + uTime*0.05);
            vec3 V = normalize(cameraPosition - vPosW);
            float mu = max(dot(normalize(vN), V), 0.0);
            vec3 core = vec3(1.0, 0.88, 0.70);
            vec3 edge = vec3(1.0, 0.62, 0.33);
            vec3 c = mix(edge, core, pow(mu, 0.55));
            c *= 0.92 + 0.10*n + 0.05*g;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  )
  const glow = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: '#ffb874',
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  useFrame(() => {
    mat.uniforms.uTime.value = nowSeconds()
  })
  return (
    <group>
      <mesh material={mat}>
        <sphereGeometry args={[SUN_RADIUS, 64, 48]} />
      </mesh>
      <sprite material={glow} scale={[SUN_RADIUS * 7, SUN_RADIUS * 7, 1]} />
    </group>
  )
}

/* ---------- small planet crossing the star (transit method) ---------- */

function Transit() {
  const ref = useRef<THREE.Mesh>(null)
  const { camera } = useThree()
  const tmp = useMemo(() => ({ dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) }), [])
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const p = transitProgress(nowSeconds())
    if (p < 0) {
      m.visible = false
      return
    }
    m.visible = true
    tmp.dir.copy(camera.position).normalize()
    tmp.right.crossVectors(tmp.up, tmp.dir).normalize()
    const x = (p * 2 - 1) * SUN_RADIUS * 1.25
    m.position.copy(tmp.dir).multiplyScalar(SUN_RADIUS * 1.6).addScaledVector(tmp.right, x).addScaledVector(tmp.up, -SUN_RADIUS * 0.28)
  })
  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.09, 16, 12]} />
      <meshBasicMaterial color="#050608" />
    </mesh>
  )
}

/* ---------- orbits: thin hairline ellipses ---------- */

function Orbits({ focus }: { focus: string | null }) {
  const lines = useMemo(
    () =>
      projects.map((p) => {
        const r = looks[p.slug].orbit
        const pts = Array.from({ length: 257 }, (_, i) => {
          const a = (i / 256) * Math.PI * 2
          return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)
        })
        const g = new THREE.BufferGeometry().setFromPoints(pts)
        const mat = new THREE.LineBasicMaterial({ color: '#ece7dc', transparent: true, opacity: 0.13 })
        return { slug: p.slug, line: new THREE.Line(g, mat) }
      }),
    [],
  )
  useEffect(() => {
    lines.forEach(({ slug, line }) => {
      const m = line.material as THREE.LineBasicMaterial
      if (focus === slug) {
        m.color.set('#ff9f45')
        m.opacity = 0.45
      } else {
        m.color.set('#ece7dc')
        m.opacity = 0.13
      }
    })
  }, [focus, lines])
  return (
    <>
      {lines.map(({ slug, line }) => (
        <primitive key={slug} object={line} />
      ))}
    </>
  )
}

/* ---------- camera: slow eased flights between views ---------- */

const LAUNCH = { pos: new THREE.Vector3(-6, 24, 54), target: new THREE.Vector3(-16, -2, 0) }
// phones and narrow windows: the system sits low and small, under the text
const LAUNCH_NARROW = { pos: new THREE.Vector3(0, 40, 70), target: new THREE.Vector3(0, 22, 0) }
const SYSTEM = { pos: new THREE.Vector3(0, 29, 35), target: new THREE.Vector3(0, -3.5, 0) }

function CameraRig({ view, reducedMotion }: { view: View; reducedMotion: boolean }) {
  const { camera, size } = useThree()
  const state = useRef({
    fromPos: LAUNCH.pos.clone(),
    fromTarget: LAUNCH.target.clone(),
    start: -1,
    target: LAUNCH.target.clone(),
    pointer: new THREE.Vector2(),
  })
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(), tgt: new THREE.Vector3(), p: new THREE.Vector3(), out: new THREE.Vector3(),
      tan: new THREE.Vector3(), fwd: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0),
    }),
    [],
  )

  useEffect(() => {
    const s = state.current
    s.fromPos.copy(camera.position)
    s.fromTarget.copy(s.target)
    s.start = reducedMotion ? -2 : nowSeconds()
  }, [view, camera, reducedMotion])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      state.current.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // where the camera wants to be for the current view (planets move, so this is live)
  const desired = () => {
    if (view.kind === 'launch') {
      const v = size.width < 900 ? LAUNCH_NARROW : LAUNCH
      tmp.pos.copy(v.pos)
      tmp.tgt.copy(v.target)
      return
    }
    if (view.kind === 'system') {
      tmp.pos.copy(SYSTEM.pos)
      tmp.tgt.copy(SYSTEM.target)
      return
    }
    const anchor = planetAnchors.get(view.slug)
    const look = looks[view.slug]
    if (!anchor) return
    anchor.getWorldPosition(tmp.p)
    const r = look.radius
    tmp.out.copy(tmp.p).setY(0).normalize()
    tmp.tan.set(-tmp.out.z, 0, tmp.out.x)
    // stand on the sunward side, a little to one side, so the terminator shows
    tmp.pos.copy(tmp.p).addScaledVector(tmp.out, -r * 2.4).addScaledVector(tmp.tan, r * 5.2).addScaledVector(tmp.up, r * 1.5)
    // shift the aim to the right so the planet sits left of the landing report
    tmp.fwd.subVectors(tmp.p, tmp.pos).normalize()
    tmp.right.crossVectors(tmp.fwd, tmp.up).normalize()
    tmp.tgt.copy(tmp.p).addScaledVector(tmp.right, size.width > 900 ? r * 1.7 : 0)
  }

  useFrame(() => {
    const s = state.current
    desired()
    const dur = 1.6
    const k = s.start < 0 ? 1 : Math.min((nowSeconds() - s.start) / dur, 1)
    const e = easeInOutCubic(k)
    camera.position.lerpVectors(s.fromPos, tmp.pos, e)
    s.target.lerpVectors(s.fromTarget, tmp.tgt, e)
    // very slow parallax with the pointer
    if (!reducedMotion && view.kind !== 'planet') {
      camera.position.x += s.pointer.x * 0.6
      camera.position.y -= s.pointer.y * 0.35
    }
    camera.lookAt(s.target)
  })
  return null
}

export default function Scene({ view, hovered, onHover, onSelect, reducedMotion }: SceneProps) {
  const focus = view.kind === 'planet' ? view.slug : null
  return (
    <Canvas
      className="!fixed inset-0"
      dpr={[1, 1.75]}
      camera={{ fov: 42, near: 0.05, far: 800, position: LAUNCH.pos.toArray() }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => onHover(null)}
      aria-hidden="true"
    >
      <color attach="background" args={['#07080b']} />
      <Stars />
      <Sun />
      <Transit />
      <Orbits focus={focus} />
      {projects.map((p, i) => (
        <Planet
          key={p.slug}
          project={p}
          index={i}
          hovered={hovered === p.slug}
          focused={focus === p.slug}
          dimmed={view.kind === 'launch'}
          showName={view.kind === 'system'}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
      <CameraRig view={view} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
