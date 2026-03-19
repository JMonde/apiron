'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Anomaly } from '@/types'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function AnomaliesPage() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<'all' | 'open' | 'acknowledged' | 'resolved'>('open')

  const { data: anomalies, isLoading } = useQuery({
    queryKey: ['anomalies'],
    queryFn: api.getAnomalies,
  })

  const acknowledgeMutation = useMutation({
    mutationFn: (anomalyId: string) => api.acknowledgeAnomaly(anomalyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anomalies'] })
      toast.success('Anomaly acknowledged')
    },
  })

  const resolveMutation = useMutation({
    mutationFn: (anomalyId: string) => api.resolveAnomaly(anomalyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anomalies'] })
      toast.success('Anomaly resolved')
    },
  })

  const anomalyList: Anomaly[] = anomalies || []

  const filteredAnomalies = anomalyList.filter((anomaly) => {
    if (filter === 'open') return !anomaly.acknowledged
    if (filter === 'acknowledged') return anomaly.acknowledged && !anomaly.resolved
    if (filter === 'resolved') return anomaly.resolved
    return true
  })

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'error'
      case 'high': return 'error'
      case 'medium': return 'warning'
      case 'low': return 'info'
      default: return 'default'
    }
  }

  return (
    <Layout 
      title="Anomalies" 
      subtitle="Detected anomalies and alerts"
      actions={
        <div className="flex gap-2">
          {(['all', 'open', 'acknowledged', 'resolved'] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center text-dark-400 py-12">Loading...</div>
        ) : filteredAnomalies.length === 0 ? (
          <div className="text-center text-dark-400 py-12">
            No anomalies found
          </div>
        ) : (
          filteredAnomalies.map((anomaly) => (
            <Card key={anomaly.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant={getSeverityColor(anomaly.severity) as any}>
                      {anomaly.severity}
                    </Badge>
                    <span className="text-sm text-dark-400">{anomaly.anomaly_type}</span>
                    <span className="text-sm text-dark-400">•</span>
                    <span className="text-sm text-dark-400">{anomaly.service_id}</span>
                    {anomaly.endpoint && (
                      <>
                        <span className="text-sm text-dark-400">•</span>
                        <span className="text-sm text-dark-400">{anomaly.endpoint}</span>
                      </>
                    )}
                  </div>
                  
                  <p className="text-white mb-3">{anomaly.description}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-dark-400">Current Value:</span>
                      <p className="text-white font-medium">{anomaly.metrics.current_value.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-dark-400">Baseline:</span>
                      <p className="text-white font-medium">{anomaly.metrics.baseline_value.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-dark-400">Deviation:</span>
                      <p className="text-white font-medium">{anomaly.metrics.deviation.toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-dark-400">Affected Requests:</span>
                      <p className="text-white font-medium">{anomaly.metrics.affected_requests}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4">
                    {!anomaly.acknowledged && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => acknowledgeMutation.mutate(anomaly.id)}
                      >
                        Acknowledge
                      </Button>
                    )}
                    {!anomaly.resolved && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => resolveMutation.mutate(anomaly.id)}
                      >
                        Resolve
                      </Button>
                    )}
                    {anomaly.acknowledged && !anomaly.resolved && (
                      <span className="text-sm text-dark-400">Acknowledged</span>
                    )}
                    {anomaly.resolved && (
                      <span className="text-sm text-green-400">Resolved</span>
                    )}
                  </div>
                </div>
                
                <div className="text-right text-sm text-dark-400">
                  <p>Detected:</p>
                  <p>{new Date(anomaly.detected_at).toLocaleString()}</p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Layout>
  )
}
