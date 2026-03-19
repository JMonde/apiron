'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function MappingPage() {
  const queryClient = useQueryClient()
  const [sourceSchema, setSourceSchema] = useState<string>('')
  const [targetSchema, setTargetSchema] = useState<string>('')
  const [mappingResult, setMappingResult] = useState<any>(null)

  // Mock schemas for demo
  const mockSchemas = [
    { id: 'schema-1', name: 'User Service - GET /users', service_id: 'svc-2' },
    { id: 'schema-2', name: 'Payment Service - POST /payments', service_id: 'svc-3' },
  ]

  const { data: schemasData } = useQuery({
    queryKey: ['schemas'],
    queryFn: api.getSchemas,
  })

  const schemas = schemasData?.data || mockSchemas

  const suggestMappingMutation = useMutation({
    mutationFn: (payload: { source_schema_id: string; target_schema_id: string }) =>
      api.suggestMapping(payload),
    onSuccess: (data) => {
      setMappingResult(data)
      toast.success('Mapping suggestions generated')
    },
  })

  const handleSuggest = () => {
    if (!sourceSchema || !targetSchema) {
      toast.error('Please select both source and target schemas')
      return
    }
    suggestMappingMutation.mutate({ source_schema_id: sourceSchema, target_schema_id: targetSchema })
  }

  return (
    <Layout 
      title="Mapping Studio" 
      subtitle="AI-powered field mapping between schemas"
    >
      <div className="space-y-6">
        {/* Schema Selection */}
        <Card title="Select Schemas">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Source Schema
              </label>
              <select
                value={sourceSchema}
                onChange={(e) => setSourceSchema(e.target.value)}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select source...</option>
                {schemas.map((schema: any) => (
                  <option key={schema.id} value={schema.id}>
                    {schema.name || `${schema.endpoint} (${schema.method})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Target Schema
              </label>
              <select
                value={targetSchema}
                onChange={(e) => setTargetSchema(e.target.value)}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select target...</option>
                {schemas.map((schema: any) => (
                  <option key={schema.id} value={schema.id}>
                    {schema.name || `${schema.endpoint} (${schema.method})`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <Button
              onClick={handleSuggest}
              disabled={suggestMappingMutation.isPending || !sourceSchema || !targetSchema}
            >
              {suggestMappingMutation.isPending ? 'Generating...' : 'Generate Mapping Suggestions'}
            </Button>
          </div>
        </Card>

        {/* Mapping Results */}
        {mappingResult && (
          <Card title="Mapping Suggestions">
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="info">
                  Confidence: {(mappingResult.overall_confidence * 100).toFixed(0)}%
                </Badge>
              </div>

              <div className="space-y-2">
                {mappingResult.field_mappings?.map((mapping: any, index: number) => (
                  <div
                    key={index}
                    className="p-4 bg-dark-700/50 rounded-lg border border-dark-600"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <span className="text-white font-medium">{mapping.source_field}</span>
                      </div>
                      <div className="text-dark-400">→</div>
                      <div className="flex-1">
                        <span className="text-white font-medium">{mapping.target_field}</span>
                      </div>
                      <Badge 
                        variant={
                          mapping.confidence > 0.9 ? 'success' :
                          mapping.confidence > 0.7 ? 'warning' : 'info'
                        }
                        size="sm"
                      >
                        {(mapping.confidence * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    <div className="mt-2 text-xs text-dark-400">
                      Transformation: <span className="text-white">{mapping.transformation.type}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-4 border-t border-dark-700">
                <Button variant="primary">
                  Apply Mapping
                </Button>
                <Button variant="outline">
                  Edit Mapping
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  )
}
