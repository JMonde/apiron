'use client'

import Layout from '@/components/layout/Layout'
import { Card } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { GraphData } from '@/types'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text, Sphere } from '@react-three/drei'
import * as THREE from 'three'
import { useState, useMemo } from 'react'

export default function GraphPage() {
  const { data: graphData, isLoading } = useQuery({
    queryKey: ['service-graph'],
    queryFn: api.getServiceGraph,
  })

  const data: GraphData = graphData?.data || { nodes: [], edges: [] }

  return (
    <Layout 
      title="Service Graph" 
      subtitle="Real-time visualization of service dependencies"
    >
      <Card className="h-[calc(100vh-12rem)]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-dark-400">Loading graph...</span>
          </div>
        ) : data.nodes.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-dark-400">No services found</span>
          </div>
        ) : (
          <ServiceGraph data={data} />
        )}
      </Card>
    </Layout>
  )
}

interface ServiceGraphProps {
  data: GraphData
}

function ServiceGraph({ data }: ServiceGraphProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  // Calculate node positions in a circular layout
  const positions = useMemo(() => {
    const radius = 5
    const count = data.nodes.length
    return data.nodes.map((node, index) => {
      const angle = (index / count) * Math.PI * 2
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: 0,
      }
    })
  }, [data.nodes])

  // Get node color based on status
  const getNodeColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#22c55e'
      case 'degraded': return '#eab308'
      case 'unhealthy': return '#ef4444'
      default: return '#6b7280'
    }
  }

  return (
    <div className="relative w-full h-full">
      <Canvas camera={{ position: [0, 0, 12], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        {/* Render edges */}
        {data.edges.map((edge, index) => {
          const sourceIndex = data.nodes.findIndex(n => n.id === edge.source)
          const targetIndex = data.nodes.findIndex(n => n.id === edge.target)
          if (sourceIndex === -1 || targetIndex === -1) return null

          const sourcePos = positions[sourceIndex]
          const targetPos = positions[targetIndex]

          return (
            <line key={edge.id}>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  count={2}
                  array={new Float32Array([
                    sourcePos.x, sourcePos.y, sourcePos.z,
                    targetPos.x, targetPos.y, targetPos.z,
                  ])}
                  itemSize={3}
                />
              </bufferGeometry>
              <lineBasicMaterial color="#4b5563" linewidth={2} />
            </line>
          )
        })}

        {/* Render nodes */}
        {data.nodes.map((node, index) => {
          const pos = positions[index]
          const isSelected = selectedNode === node.id
          const color = getNodeColor(node.status)

          return (
            <group
              key={node.id}
              position={[pos.x, pos.y, pos.z]}
              onClick={(e) => {
                e.stopPropagation()
                setSelectedNode(node.id)
              }}
            >
              <Sphere args={[isSelected ? 0.6 : 0.5, 32, 32]}>
                <meshStandardMaterial color={color} />
              </Sphere>
              <Text
                position={[0, -0.8, 0]}
                fontSize={0.3}
                color="white"
                anchorX="center"
                anchorY="middle"
              >
                {node.label}
              </Text>
            </group>
          )
        })}

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      </Canvas>

      {/* Node details panel */}
      {selectedNode && (
        <div className="absolute top-4 right-4 w-80 bg-dark-800 rounded-lg border border-dark-700 p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-white">
              {data.nodes.find(n => n.id === selectedNode)?.label}
            </h3>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-dark-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-400">Status:</span>
              <span className="text-white capitalize">
                {data.nodes.find(n => n.id === selectedNode)?.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">RPS:</span>
              <span className="text-white">
                {data.nodes.find(n => n.id === selectedNode)?.metrics.requests_per_second?.toFixed(0) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Latency:</span>
              <span className="text-white">
                {data.nodes.find(n => n.id === selectedNode)?.metrics.latency?.toFixed(0) || 'N/A'}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Error Rate:</span>
              <span className="text-white">
                {((data.nodes.find(n => n.id === selectedNode)?.metrics.error_rate || 0) * 100).toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
