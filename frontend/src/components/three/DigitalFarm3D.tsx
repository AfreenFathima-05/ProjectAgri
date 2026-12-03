import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { Zone } from '../../types'

interface Props {
  zones: Zone[]
  selectedId?: string
  onSelect?: (id: string) => void
  autoRotate?: boolean
  irrigatingOverride?: boolean
  showLabels?: boolean
}

function WaterParticles({ active, zPos }: { active: boolean; zPos: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const offsets = useMemo(() => [-1.2, -0.4, 0.4, 1.2], [])

  useFrame(({ clock }) => {
    if (!groupRef.current || !active) return
    const t = clock.getElapsedTime()
    groupRef.current.children.forEach((child, idx) => {
      const progress = (t * 0.9 + idx * 0.25) % 1
      child.position.y = 0.28 - progress * 0.24
      child.scale.setScalar(0.8 + Math.sin(progress * Math.PI) * 0.5)
    })
  })

  if (!active) return null

  return (
    <group ref={groupRef} position={[0, 0, zPos]}>
      {offsets.map((x, i) => (
        <mesh key={i} position={[x, 0.2, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function FarmSceneContent({ zones, selectedId, onSelect, autoRotate = false, irrigatingOverride, showLabels = true }: Props) {
  const pulseRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.14
      pulseRef.current.scale.set(s, s, s)
    }
  })

  return (
    <>
      <color attach="background" args={['#EBF0E2']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[8, 12, 6]} intensity={1.15} castShadow />
      <directionalLight position={[-6, 5, -4]} intensity={0.35} color="#C5DD83" />

      {/* Soil & plinth base */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.55, 6.8]} />
        <meshStandardMaterial color="#4A3B2C" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10.2, 0.12, 6.6]} />
        <meshStandardMaterial color="#7D8C6D" roughness={0.85} />
      </mesh>

      {/* Main irrigation manifold header */}
      <mesh position={[-4.55, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 5.4, 14]} />
        <meshStandardMaterial color="#173B2F" metalness={0.3} roughness={0.4} />
      </mesh>

      {/* 6 Selectable Farm Zones */}
      {zones.map((z) => {
        const x = (z.col - 1) * 3.1
        const zPos = (z.row - 0.5) * 2.7
        const selected = z.id === selectedId
        const isIrrigating = irrigatingOverride ?? Boolean(z.irrigating || z.status === 'critical')
        const foliageColor = z.moisture < 45 ? '#8FA34B' : z.moisture < 60 ? '#4B8B59' : '#1F6E43'
        const beaconColor = z.status === 'critical' ? '#B4472F' : z.status === 'warning' ? '#D99B26' : '#C5DD83'

        return (
          <group
            key={z.id}
            position={[x, 0, zPos]}
            onClick={(e) => {
              e.stopPropagation()
              onSelect?.(z.id)
            }}
          >
            {/* Zone soil plot */}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[2.75, 0.1, 2.25]} />
              <meshStandardMaterial color={selected ? '#5D4834' : '#534131'} roughness={0.9} />
            </mesh>

            {/* Selection outline frame */}
            {selected && (
              <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.28, 1.38, 4]} />
                <meshBasicMaterial color="#C5DD83" />
              </mesh>
            )}

            {/* Crop rows inside zone */}
            {[-0.65, 0, 0.65].map((rowOffset, rIdx) => (
              <group key={rIdx} position={[0, 0.12, rowOffset]}>
                {/* Drip pipe */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.025, 0.025, 2.4, 8]} />
                  <meshStandardMaterial color={isIrrigating ? '#0284c7' : '#2E4337'} />
                </mesh>
                <WaterParticles active={isIrrigating} zPos={0} />
                {/* Crop plants along row */}
                {[-0.9, -0.45, 0, 0.45, 0.9].map((px, pIdx) => (
                  <group key={pIdx} position={[px, 0.14, 0]}>
                    <mesh position={[0, 0.06, 0]}>
                      <cylinderGeometry args={[0.025, 0.035, 0.18, 6]} />
                      <meshStandardMaterial color="#3A6B3E" />
                    </mesh>
                    <mesh position={[0, 0.2, 0]}>
                      <dodecahedronGeometry args={[0.16, 0]} />
                      <meshStandardMaterial color={foliageColor} roughness={0.75} />
                    </mesh>
                  </group>
                ))}
              </group>
            ))}

            {/* IoT sensor post & pulsing beacon */}
            <group position={[1.08, 0.35, -0.82]}>
              <mesh>
                <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
                <meshStandardMaterial color="#17251E" metalness={0.4} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.34, 0]} ref={selected ? pulseRef : undefined}>
                <sphereGeometry args={[0.085, 12, 12]} />
                <meshStandardMaterial color={beaconColor} emissive={beaconColor} emissiveIntensity={selected ? 0.9 : 0.45} />
              </mesh>
            </group>

            {showLabels && (
              <Html position={[-0.9, 0.65, 0.85]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
                <div
                  className={`whitespace-nowrap rounded-lg border px-2 py-0.5 text-[10px] font-semibold shadow-sm ${
                    selected
                      ? 'border-lime bg-forest text-white'
                      : 'border-ink/15 bg-white/90 text-ink'
                  }`}
                >
                  {z.name} · {z.moisture}%
                </div>
              </Html>
            )}
          </group>
        )
      })}

      <OrbitControls
        enablePan={false}
        minDistance={5.5}
        maxDistance={13.5}
        maxPolarAngle={Math.PI / 2.25}
        minPolarAngle={Math.PI / 6}
        autoRotate={autoRotate}
        autoRotateSpeed={0.65}
      />
    </>
  )
}

export default function DigitalFarm3D(props: Props) {
  return (
    <Canvas camera={{ position: [6.4, 5.2, 7.2], fov: 42 }} dpr={[1, 1.5]}>
      <FarmSceneContent {...props} />
    </Canvas>
  )
}
