import { Canvas } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import { useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { pipelineStages } from './pipelineData'
import type { PipelineStage } from './pipelineData'

const positions = pipelineStages.map((_, index): [number, number, number] => {
  const column = index % 7
  const row = Math.floor(index / 7)
  const x = (row === 0 ? column : 6 - column) * 1.55 - 4.65
  return [x, row === 0 ? 0.9 : -0.9, 0]
})

function StageNode({
  stage,
  position,
  selected,
  onSelect,
}: {
  stage: PipelineStage
  position: [number, number, number]
  selected: boolean
  onSelect: (stage: PipelineStage) => void
}) {
  const [hovered, setHovered] = useState(false)
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(stage)
  }

  return (
    <mesh
      position={position}
      onClick={handleClick}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default' }}
    >
      <sphereGeometry args={[selected ? 0.17 : 0.13, 24, 24]} />
      <meshStandardMaterial color={selected ? '#4263eb' : hovered ? '#7388ed' : '#9aabea'} roughness={0.42} />
      {(hovered || selected) && (
        <Html distanceFactor={10} position={[0, 0.25, 0]} center>
          <span className="scene-label">{stage.label}</span>
        </Html>
      )}
    </mesh>
  )
}

export default function PipelineScene({
  onSelect,
  selectedId,
}: {
  onSelect: (stage: PipelineStage) => void
  selectedId: string
}) {
  const edges = pipelineStages.slice(0, -1).map((stage, index) => ({
    id: `${stage.id}-${pipelineStages[index + 1].id}`,
    from: positions[index],
    to: positions[index + 1],
  }))

  return (
    <div className="pipeline-canvas" role="img" aria-label="Interactive three-dimensional TrustRAG processing pipeline">
      <Canvas camera={{ position: [0, 0, 13], fov: 48 }}>
        <color attach="background" args={['#fbfcff']} />
        <ambientLight intensity={1.4} />
        <directionalLight position={[2, 4, 5]} intensity={1.5} />
        {edges.map((edge) => {
          const dx = edge.to[0] - edge.from[0]
          const dy = edge.to[1] - edge.from[1]
          const angle = Math.atan2(dy, dx)
          const arrowPosition: [number, number, number] = [
            edge.from[0] + dx * 0.78,
            edge.from[1] + dy * 0.78,
            0.02,
          ]
          return (
            <group key={edge.id}>
              <Line points={[edge.from, edge.to]} color="#cbd5f1" lineWidth={1.5} />
              <mesh position={arrowPosition} rotation={[0, 0, angle - Math.PI / 2]}>
                <coneGeometry args={[0.055, 0.13, 8]} />
                <meshBasicMaterial color="#aebce9" />
              </mesh>
            </group>
          )
        })}
        {pipelineStages.map((stage, index) => (
          <StageNode key={stage.id} stage={stage} position={positions[index]} selected={selectedId === stage.id} onSelect={onSelect} />
        ))}
        <OrbitControls enablePan enableZoom minDistance={7} maxDistance={20} />
      </Canvas>
    </div>
  )
}
