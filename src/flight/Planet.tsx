import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei/web/Html'
import * as THREE from 'three'
import type { Project } from '../content'
import { noise3 } from './glsl'
import { looks, surfaceIndex } from './looks'
import { getGlowTexture, nowSeconds, planetAnchors } from './shared'

const vertex = /* glsl */ `
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vPosW;
void main(){
  vObj = position;
  vec4 w = modelMatrix * vec4(position,1.0);
  vPosW = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

const fragment = /* glsl */ `
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uAtmo;
uniform float uType; uniform float uTime; uniform float uSeed; uniform float uPulse;
varying vec3 vObj; varying vec3 vNormalW; varying vec3 vPosW;
${noise3}
void main(){
  vec3 p = normalize(vObj);
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(-vPosW);            // the star sits at the origin
  vec3 V = normalize(cameraPosition - vPosW);
  float n = fbm(p*2.2 + uSeed);
  vec3 col; vec3 emit = vec3(0.0);

  if (uType < 0.5) {                     // desert
    float d = fbm(p*3.5 + uSeed*1.7);
    col = mix(uA, uB, smoothstep(-0.35, 0.45, n));
    col = mix(col, uC, smoothstep(0.25, 0.7, d) * 0.55);
    col *= 0.88 + 0.12*snoise(p*28.0);
    // faint scan line swept by the small satellite, now and then
    float cyc = fract(uTime/11.0);
    float sy = mix(-1.1, 1.1, cyc/0.35);
    float band = exp(-pow((p.y - sy)*55.0, 2.0)) * step(cyc, 0.35);
    emit += vec3(0.95,0.9,0.8) * band * 0.22;
  } else if (uType < 1.5) {              // ocean
    col = mix(uA, uB, smoothstep(-0.4, 0.5, n));
    float cl = smoothstep(0.2, 0.65, fbm(p*3.0 + vec3(uTime*0.006, 0.0, 0.0) + 7.0));
    col = mix(col, uC, cl*0.55);
    vec3 H = normalize(L + V);
    col += vec3(0.6,0.7,0.7) * pow(max(dot(N,H),0.0), 60.0) * (1.0-cl) * 0.35;
  } else if (uType < 2.5) {              // soft coral
    float b = sin(p.y*7.0 + n*2.0);
    col = mix(uA, uB, smoothstep(-0.6, 0.6, n));
    col = mix(col, uC, smoothstep(0.4, 1.0, b)*0.35);
  } else if (uType < 3.5) {              // warm white, heartbeat glow
    col = mix(uB, uC, smoothstep(-0.3, 0.5, n));
    col = mix(col, uA, smoothstep(0.3, 0.8, fbm(p*5.0+uSeed))*0.3);
    emit += uC * uPulse * 0.12;
  } else if (uType < 4.5) {              // night side with aurora
    col = mix(uA, uB, smoothstep(-0.5, 0.5, n));
    col = mix(col, uC, smoothstep(0.35, 0.8, fbm(p*4.0+uSeed))*0.4);
    float lat = p.y;
    float lon = atan(p.z, p.x);
    float curtain = 0.5 + 0.5*sin(lon*7.0 + uTime*0.6 + n*5.0);
    float flicker = 0.75 + 0.25*sin(uTime*3.1 + lon*3.0) * sin(uTime*1.7);
    float ring = exp(-pow((lat - 0.86)*15.0, 2.0));
    emit += vec3(0.42, 0.86, 0.6) * ring * curtain * flicker * 0.55;
  } else {                               // banded gas giant
    float warp = fbm(p*vec3(1.5, 5.0, 1.5) + uSeed) * 1.6;
    float bands = sin(p.y*15.0 + warp);
    col = mix(uA, uB, smoothstep(-0.8, 0.8, bands));
    col = mix(col, uC, smoothstep(0.55, 1.0, sin(p.y*31.0 + warp*1.3))*0.5);
  }

  // slightly desaturate
  float lum = dot(col, vec3(0.299,0.587,0.114));
  col = mix(col, vec3(lum), 0.12);

  // soft terminator
  float d = dot(N, L);
  float lit = smoothstep(-0.18, 0.55, d);
  vec3 c = col * (0.035 + 0.965*lit);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  c += uAtmo * rim * (0.08 + 0.45*lit);
  c += emit;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`

type Props = {
  project: Project
  index: number
  hovered: boolean
  focused: boolean
  dimmed: boolean
  showName: boolean
  onHover: (slug: string | null) => void
  onSelect: (slug: string) => void
}

export default function Planet({ project, index, hovered, focused, dimmed, showName, onHover, onSelect }: Props) {
  const look = looks[project.slug]
  const orbitGroup = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)
  const extras = useRef<THREE.Group>(null)

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uA: { value: new THREE.Color(look.colours[0]) },
          uB: { value: new THREE.Color(look.colours[1]) },
          uC: { value: new THREE.Color(look.colours[2]) },
          uAtmo: { value: new THREE.Color(look.atmosphere) },
          uType: { value: surfaceIndex[look.surface] },
          uTime: { value: 0 },
          uSeed: { value: index * 3.17 + 1.3 },
          uPulse: { value: 0 },
        },
      }),
    [look, index],
  )

  useEffect(() => {
    const g = orbitGroup.current
    if (g) planetAnchors.set(project.slug, g)
    return () => {
      planetAnchors.delete(project.slug)
    }
  }, [project.slug])

  useFrame(() => {
    const t = nowSeconds()
    const a = look.phase + t * look.speed
    if (orbitGroup.current) orbitGroup.current.position.set(Math.cos(a) * look.orbit, 0, Math.sin(a) * look.orbit)
    if (body.current) body.current.rotation.y = t * 0.05
    material.uniforms.uTime.value = t
    if (look.surface === 'pale') {
      const ph = t % 1 // 60 bpm
      const beat = Math.exp(-Math.pow((ph - 0.08) * 14, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.3) * 14, 2))
      material.uniforms.uPulse.value = beat
    }
    if (extras.current) extras.current.userData.t = t
  })

  return (
    <group ref={orbitGroup}>
      <group rotation={[look.tilt, 0, look.tilt * 0.4]}>
        <mesh
          ref={body}
          material={material}
          onPointerOver={(e) => {
            e.stopPropagation()
            onHover(project.slug)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            onHover(null)
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(project.slug)
          }}
        >
          <sphereGeometry args={[look.radius, 96, 64]} />
        </mesh>
        {/* larger invisible hit area makes small planets easier to pick */}
        <mesh
          visible={false}
          onPointerOver={(e) => {
            e.stopPropagation()
            onHover(project.slug)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            onHover(null)
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(project.slug)
          }}
        >
          <sphereGeometry args={[Math.max(look.radius * 1.6, 0.9), 16, 12]} />
        </mesh>
        <group ref={extras}>
          {look.surface === 'desert' && <Satellite radius={look.radius} />}
          {look.surface === 'ocean' && <RadarRing radius={look.radius} />}
          {look.surface === 'coral' && <Moons radius={look.radius} count={6} />}
          {look.surface === 'pale' && <Heartbeat radius={look.radius} />}
        </group>
      </group>

      {showName && !hovered && (
        <Html position={[0, -look.radius - 0.25, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <p className="pointer-events-none translate-y-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] text-dim">
            {project.name.length > 18 ? project.name.split(' ')[0] : project.name}
          </p>
        </Html>
      )}

      {hovered && !focused && !dimmed && (
        <Html position={[0, look.radius + 0.35, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none -translate-y-full whitespace-nowrap pb-2 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-dim">{project.mission}</p>
            <p className="serif text-[22px] leading-tight text-star">{project.name}</p>
            {project.badge && <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">{project.badge}</p>}
            <p className="mt-0.5 font-mono text-[10px] tracking-[0.04em] text-dim">
              {project.context.split(' · ')[0]}
            </p>
            <span className="mx-auto mt-1.5 block h-3 w-px bg-signal/70" />
          </div>
        </Html>
      )}
    </group>
  )
}

function Satellite({ radius }: { radius: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const t = nowSeconds()
    if (ref.current) ref.current.rotation.y = t * 0.55
  })
  return (
    <group ref={ref} rotation={[0.9, 0, 0.3]}>
      <group rotation={[0, 0, 0]}>
        <mesh position={[radius * 1.55, 0, 0]}>
          <boxGeometry args={[0.022, 0.022, 0.04]} />
          <meshBasicMaterial color="#d8d2c4" />
        </mesh>
        <mesh position={[radius * 1.55, 0, 0]}>
          <boxGeometry args={[0.004, 0.08, 0.02]} />
          <meshBasicMaterial color="#8a8f98" />
        </mesh>
      </group>
    </group>
  )
}

function RadarRing({ radius }: { radius: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#bfe0e2', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    [],
  )
  useFrame(() => {
    const t = nowSeconds() % 4
    const p = Math.min(t / 1.8, 1)
    const s = radius * (1.15 + p * 1.6)
    if (ref.current) ref.current.scale.set(s, s, s)
    mat.opacity = t < 1.8 ? 0.55 * (1 - p) : 0
  })
  return (
    <>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.18, radius * 1.185, 128]} />
        <meshBasicMaterial color="#bfe0e2" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <ringGeometry args={[1, 1.012, 128]} />
      </mesh>
    </>
  )
}

function Moons({ radius, count }: { radius: number; count: number }) {
  const ref = useRef<THREE.Group>(null)
  const r = radius * 1.75
  const line = useMemo(() => {
    const pts = Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)
    })
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ece7dc', transparent: true, opacity: 0.16 }))
  }, [r])
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = nowSeconds() * 0.12
  })
  return (
    <group rotation={[0.35, 0, 0]}>
      <primitive object={line} />
      <group ref={ref}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
              <sphereGeometry args={[0.045, 16, 12]} />
              <meshBasicMaterial color={i % 2 ? '#e6cbbd' : '#cfa594'} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function Heartbeat({ radius }: { radius: number }) {
  const ref = useRef<THREE.Sprite>(null)
  const mat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: '#ffe6c4',
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  useFrame(() => {
    const ph = nowSeconds() % 1
    const beat = Math.exp(-Math.pow((ph - 0.08) * 14, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.3) * 14, 2))
    const s = radius * (4.2 + beat * 0.6)
    if (ref.current) ref.current.scale.set(s, s, s)
    mat.opacity = 0.16 + beat * 0.2
  })
  return <sprite ref={ref} material={mat} />
}
