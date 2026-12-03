import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  moisture: number
  temperature: number
  ph: number
  ec: number
}

function SoilCrossSectionContent({ moisture, temperature, ph, ec }: Props) {
  const dropletsRef = useRef<THREE.Group>(null)

  const droplets = useMemo(() => {
    const count = Math.max(10, Math.round((moisture / 100) * 32))
    return Array.from({ length: count }).map((_, i) => ({
      x: ((i * 37) % 34) / 10 - 1.7,
      y: 0.45 - ((i * 19) % 14) / 10,
      z: ((i * 23) % 20) / 10 - 1.0,
      phase: i * 0.4,
    }))
  }, [moisture])

  useFrame(({ clock }) => {
    if (!dropletsRef.current) return
    const t = clock.getElapsedTime()
    dropletsRef.current.children.forEach((child, idx) => {
      const base = droplets[idx]
      if (!base) return
      child.position.y = base.y + Math.sin(t * 1.6 + base.phase) * 0.04
    })
  })

  const moistureTone = moisture < 45 ? '#D99B26' : moisture <= 70 ? '#38bdf8' : '#0284c7'

  return (
    <>
      <color attach="background" args={['#F1F3E9']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 5]} intensity={1.1} />

      {/* Bedrock / Mineral layer */}
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[4.4, 0.7, 2.6]} />
        <meshStandardMaterial color="#4B443C" roughness={0.95} />
      </mesh>
      {/* Subsoil layer */}
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[4.4, 0.75, 2.6]} />
        <meshStandardMaterial color="#6D543D" roughness={0.9} />
      </mesh>
      {/* Topsoil / Root zone */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[4.4, 0.65, 2.6]} />
        <meshStandardMaterial color="#4D3928" roughness={0.88} />
      </mesh>
      {/* Surface grass/mulch rim */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[4.44, 0.1, 2.64]} />
        <meshStandardMaterial color="#598350" roughness={0.8} />
      </mesh>

      {/* Plant stem + leaves above soil */}
      <group position={[-0.35, 0.88, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.9, 8]} />
          <meshStandardMaterial color="#3B7A47" />
        </mesh>
        <mesh position={[-0.25, 0.72, 0.1]} rotation={[0.2, 0, 0.65]}>
          <boxGeometry args={[0.45, 0.04, 0.2]} />
          <meshStandardMaterial color="#4C9558" />
        </mesh>
        <mesh position={[0.28, 0.84, -0.08]} rotation={[-0.15, 0, -0.6]}>
          <boxGeometry args={[0.48, 0.04, 0.22]} />
          <meshStandardMaterial color="#68AD64" />
        </mesh>
        {/* Root network extending into topsoil & subsoil */}
        {[-0.28, -0.1, 0.12, 0.3].map((rx, idx) => (
          <mesh key={idx} position={[rx * 0.6, -0.45 - idx * 0.08, (idx % 2 === 0 ? 1 : -1) * 0.12]} rotation={[0.15, 0, rx]}>
            <cylinderGeometry args={[0.015, 0.032, 0.95, 6]} />
            <meshStandardMaterial color="#D8C39E" />
          </mesh>
        ))}
      </group>

      {/* IoT multi-depth probe */}
      <group position={[1.15, 0.45, 0.35]}>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[0.26, 0.2, 0.2]} />
          <meshStandardMaterial color="#123C2D" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.04, 0.03, 1.35, 10]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#C5DD83" emissive="#C5DD83" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Moisture distribution particles */}
      <group ref={dropletsRef}>
        {droplets.map((d, i) => (
          <mesh key={i} position={[d.x, d.y, d.z]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color={moistureTone} emissive={moistureTone} emissiveIntensity={0.25} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      <Html position={[1.55, 1.35, 0.35]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-lg border border-ink/15 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-sm">
          Probe 20cm · {moisture}% VWC · {temperature}°C · pH {ph} · EC {ec}
        </div>
      </Html>

      <OrbitControls enablePan={false} minDistance={4} maxDistance={9} maxPolarAngle={Math.PI / 2} />
    </>
  )
}

export default function SoilCrossSection3D(props: Props) {
  return (
    <Canvas camera={{ position: [4.2, 2.4, 4.8], fov: 40 }} dpr={[1, 1.5]}>
      <SoilCrossSectionContent {...props} />
    </Canvas>
  )
}
