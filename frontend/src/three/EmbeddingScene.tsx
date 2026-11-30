import { Canvas } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { EmbeddingPoint, EmbeddingRelationship } from '../types/api'

function PointNode({
  point,
  selected,
  onSelect,
}: {
  point: EmbeddingPoint
  selected: boolean
  onSelect: (point: EmbeddingPoint) => void
}) {
  return (
    <mesh
      position={point.position}
      onClick={(event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onSelect(point) }}
    >
      <sphereGeometry args={[selected ? 0.16 : 0.12, 20, 20]} />
      <meshStandardMaterial color={selected ? '#4263eb' : '#8292dd'} />
      {selected && <Html distanceFactor={10} position={[0, 0.24, 0]} center><span className="scene-label">{point.label}</span></Html>}
    </mesh>
  )
}

export default function EmbeddingScene({
  points,
  relationships,
  selectedId,
  onSelect,
}: {
  points: EmbeddingPoint[]
  relationships: EmbeddingRelationship[]
  selectedId: string | null
  onSelect: (point: EmbeddingPoint) => void
}) {
  const pointById = new Map(points.map((point) => [point.id, point]))

  return (
    <div className="embedding-canvas" role="img" aria-label="Interactive embedding-space view. Nodes appear when the backend provides real embedding coordinates.">
      <Canvas camera={{ position: [0, 0, 6], fov: 48 }}>
        <color attach="background" args={['#fbfcff']} />
        <ambientLight intensity={1.3} />
        <axesHelper args={[1.3]} />
        {relationships.map((relationship) => {
          const source = pointById.get(relationship.sourceId)
          const target = pointById.get(relationship.targetId)
          if (!source || !target) return null
          const highlighted = selectedId === source.id || selectedId === target.id
          return <Line key={`${relationship.sourceId}-${relationship.targetId}`} points={[source.position, target.position]} color={highlighted ? '#7187e5' : '#d6ddef'} lineWidth={highlighted ? 2 : 1} />
        })}
        {points.map((point) => <PointNode key={point.id} point={point} selected={selectedId === point.id} onSelect={onSelect} />)}
        <OrbitControls enablePan enableZoom />
      </Canvas>
    </div>
  )
}
