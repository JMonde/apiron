'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useState } from 'react'

export default function SchemasPage() {
  const [selectedSchema, setSelectedSchema] = useState<string | null>(null)

  const { data: schemasData, isLoading } = useQuery({
    queryKey: ['schemas'],
    queryFn: api.getSchemas,
  })

  // Mock schemas for demo (since we don't have a real endpoint yet)
  const mockSchemas = [
    {
      id: 'schema-1',
      service_id: 'svc-2',
      endpoint: '/api/v1/users',
      method: 'GET',
      fields: [
        { name: 'user_id', type: 'string', required: true },
        { name: 'email', type: 'string', required: true },
        { name: 'name', type: 'string', required: false },
      ],
      version: 1,
      confidence: 0.95,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'schema-2',
      service_id: 'svc-3',
      endpoint: '/api/v1/payments',
      method: 'POST',
      fields: [
        { name: 'id', type: 'string', required: true },
        { name: 'email', type: 'string', required: true },
        { name: 'amount', type: 'number', required: true },
      ],
      version: 1,
      confidence: 0.92,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]

  const schemas = schemasData?.data || mockSchemas

  return (
    <Layout 
      title="Schema Intelligence" 
      subtitle="Auto-detected API schemas"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
        {/* Schema List */}
        <Card title="Detected Schemas" className="overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-dark-400 py-12">Loading...</div>
          ) : schemas.length === 0 ? (
            <div className="text-center text-dark-400 py-12">No schemas found</div>
          ) : (
            <div className="space-y-3">
              {schemas.map((schema: any) => (
                <div
                  key={schema.id}
                  className={`p-4 bg-dark-700/50 rounded-lg border border-dark-600 cursor-pointer transition-colors ${
                    selectedSchema === schema.id ? 'border-primary-500' : 'hover:border-dark-500'
                  }`}
                  onClick={() => setSelectedSchema(schema.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="info" size="sm">{schema.method}</Badge>
                      <span className="text-white text-sm">{schema.endpoint}</span>
                    </div>
                    <span className="text-xs text-dark-400">v{schema.version}</span>
                  </div>
                  <div className="text-sm text-dark-400">
                    <span>Service: </span>
                    <span className="text-white">{schema.service_id}</span>
                    <span className="ml-3">Fields: </span>
                    <span className="text-white">{schema.fields.length}</span>
                    <span className="ml-3">Confidence: </span>
                    <span className="text-green-400">{(schema.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Schema Detail */}
        <Card 
          title="Schema Details" 
          className="overflow-y-auto"
        >
          {selectedSchema ? (
            (() => {
              const schema = schemas.find((s: any) => s.id === selectedSchema)
              if (!schema) return null

              return (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="info">{schema.method}</Badge>
                    <span className="text-white font-mono">{schema.endpoint}</span>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-white">Fields:</h4>
                    {schema.fields.map((field: any, index: number) => (
                      <div
                        key={index}
                        className="p-3 bg-dark-700/50 rounded-lg border border-dark-600"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-white font-medium">{field.name}</span>
                            <Badge variant="default" size="sm">{field.type}</Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            {field.required && (
                              <span className="text-xs text-red-400">Required</span>
                            )}
                            {field.nullable && (
                              <span className="text-xs text-dark-400">Nullable</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-dark-700">
                    <h4 className="text-sm font-medium text-white mb-2">Metadata:</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-dark-400">Version:</span>
                        <span className="text-white ml-2">{schema.version}</span>
                      </div>
                      <div>
                        <span className="text-dark-400">Confidence:</span>
                        <span className="text-green-400 ml-2">{(schema.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div>
                        <span className="text-dark-400">Created:</span>
                        <span className="text-white ml-2">{new Date(schema.created_at).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-dark-400">Updated:</span>
                        <span className="text-white ml-2">{new Date(schema.updated_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })()
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">Select a schema to view details</span>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  )
}
