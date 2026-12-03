import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

function IrrigationContent({ active, zoneName }: { active: boolean; zoneName: string }) {
  const particlesRef = useRef<THREE.Group>(null)
  const drops = useMemo(() => Array.from({ length: 18 }).map((_, i) => i), [])

  useFrame(({ clock }) => {
    if (!particlesRef.current) return
    const t = clock.getElapsedTime()
    particlesRef.current.children.forEach((child, i) => {
      if (!active) {
        child.visible = false
        return
      }
      child.visible = true
      const lane = i % 3
      const step = ((t * 1.2 + i * 0.18) % 1)
      child.position.set(-1.6 + step * 3.4, 0.22 - Math.abs(Math.sin(step * Math.PI)) * 0.08, (lane - 1) * 0.9)
    })
  })

  return (
    <>
      <color attach="background" args={['#EDF1E5']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 4]} intensity={1.1} />

      {/* Field bed */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[5.2, 0.35, 3.4]} />
        <meshStandardMaterial color="#523E2D" roughness={0.92} />
      </mesh>

      {/* Main supply pipe */}
      <mesh position={[-1.95, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 2.8, 14]} />
        <meshStandardMaterial color="#123C2D" />
      </mesh>

      {/* Smart valve actuator */}
      <group position={[-1.95, 0.34, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.26, 0.36]} />
          <meshStandardMaterial color={active ? '#1F6E43' : '#6b7280'} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial
            color={active ? '#C5DD83' : '#B7791F'}
            emissive={active ? '#C5DD83' : '#B7791F'}
            emissiveIntensity={0.75}
          />
        </mesh>
      </group>

      {/* 3 Lateral drip lines */}
      {[-0.9, 0, 0.9].map((zOff, idx) => (
        <group key={idx} position={[0, 0.12, zOff]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 3.7, 10]} />
            <meshStandardMaterial color={active ? '#0284c7' : '#334155'} />
          </mesh>
          {/* Plants along drip line */}
          {[-1.1, 0, 1.1].map((px, pIdx) => (
            <mesh key={pIdx} position={[px, 0.18, 0]}>
              <dodecahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color={active ? '#2E7D4B' : '#6A8752'} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Flowing water droplets */}
      <group ref={particlesRef}>
        {drops.map((d) => (
          <mesh key={d}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.65} />
          </mesh>
        ))}
      </group>

      <OrbitControls enablePan={false} minDistance={4} maxDistance={8} maxPolarAngle={Math.PI / 2.2} />
      <group name={zoneName} />
    </>
  )
}

export default function IrrigationFlow3D({ active, zoneName }: { active: boolean; zoneName: string }) {
  return (
    <Canvas camera={{ position: [3.8, 3.0, 4.2], fov: 42 }} dpr={[1, 1.5]}>
      <IrrigationContent active={active} zoneName={zoneName} />
    </Canvas>
  )
}
