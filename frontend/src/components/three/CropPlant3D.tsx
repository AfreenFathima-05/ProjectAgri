import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  healthScore: number
  stage: string
}

function PlantModel({ healthScore }: Props) {
  const groupRef = useRef<THREE.Group>(null)
  const leafColor = healthScore >= 85 ? '#2E7D4B' : healthScore >= 65 ? '#5E9147' : '#A98E39'
  const ringColor = healthScore >= 85 ? '#C5DD83' : healthScore >= 65 ? '#D99B26' : '#B4472F'

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.45) * 0.22
    }
  })

  const leaves = [
    { pos: [-0.45, 0.72, 0.12] as [number, number, number], rot: [0.2, 0.2, 0.65] as [number, number, number] },
    { pos: [0.46, 0.85, -0.08] as [number, number, number], rot: [-0.2, -0.2, -0.65] as [number, number, number] },
    { pos: [-0.35, 1.15, -0.22] as [number, number, number], rot: [-0.3, 0.4, 0.55] as [number, number, number] },
    { pos: [0.38, 1.28, 0.2] as [number, number, number], rot: [0.3, -0.3, -0.5] as [number, number, number] },
    { pos: [0, 1.55, 0.15] as [number, number, number], rot: [0.4, 0, 0] as [number, number, number] },
  ]

  return (
    <>
      <color attach="background" args={['#EFF2E6']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 7, 4]} intensity={1.15} />
      <directionalLight position={[-4, 3, -3]} intensity={0.4} color="#C5DD83" />

      <group ref={groupRef} position={[0, -0.85, 0]}>
        {/* Soil pot / root mound */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.9, 0.72, 0.28, 24]} />
          <meshStandardMaterial color="#4D3928" roughness={0.9} />
        </mesh>
        {/* Health indicator ring */}
        <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.88, 0.98, 36]} />
          <meshStandardMaterial color={ringColor} emissive={ringColor} emissiveIntensity={0.45} />
        </mesh>
        {/* Main stem */}
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.05, 0.085, 1.45, 10]} />
          <meshStandardMaterial color="#3B7A47" />
        </mesh>
        {/* Leaf canopy */}
        {leaves.map((l, idx) => (
          <mesh key={idx} position={l.pos} rotation={l.rot}>
            <boxGeometry args={[0.72, 0.04, 0.34]} />
            <meshStandardMaterial color={leafColor} roughness={0.65} />
          </mesh>
        ))}
        {/* Flowering / fruiting nodes */}
        <mesh position={[-0.22, 0.98, 0.22]}>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color="#D95338" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 1.12, -0.18]}>
          <sphereGeometry args={[0.095, 14, 14]} />
          <meshStandardMaterial color="#D95338" roughness={0.4} />
        </mesh>
      </group>

      <OrbitControls enablePan={false} minDistance={2.8} maxDistance={6.2} maxPolarAngle={Math.PI / 2} />
    </>
  )
}

export default function CropPlant3D(props: Props) {
  return (
    <Canvas camera={{ position: [2.4, 1.4, 3.0], fov: 42 }} dpr={[1, 1.5]}>
      <PlantModel {...props} />
    </Canvas>
  )
}
