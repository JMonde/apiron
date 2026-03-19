'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Event } from '@/types'
import { useState } from 'react'

export default function TracesPage() {
  const [selectedTrace, setSelectedTrace] = useState<string | null>(null)

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events', { limit: 100 }],
    queryFn: () => api.getEvents({ limit: 100 }),
  })

  const events: Event[] = eventsData?.data || []

  // Group events by trace_id
  const traces = events.reduce((acc, event) => {
    if (!acc[event.trace_id]) {
      acc[event.trace_id] = []
    }
    acc[event.trace_id].push(event)
    return acc
  }, {} as Record<string, Event[]>)

  return (
    <Layout 
      title="Traces" 
      subtitle="Explore distributed traces"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
        {/* Trace List */}
        <Card title="Recent Traces" className="overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-dark-400 py-12">Loading...</div>
          ) : Object.keys(traces).length === 0 ? (
            <div className="text-center text-dark-400 py-12">No traces found</div>
          ) : (
            <table className="w-full">
              <thead className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider border-b border-dark-700 sticky top-0 bg-dark-800">
                <tr>
                  <th className="pb-3">Trace ID</th>
                  <th className="pb-3">Spans</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700">
                {Object.entries(traces).map(([traceId, spanEvents]) => {
                  const hasError = spanEvents.some(e => e.status_code >= 400)
                  return (
                    <tr
                      key={traceId}
                      className="text-sm cursor-pointer hover:bg-dark-700 transition-colors"
                      onClick={() => setSelectedTrace(traceId)}
                    >
                      <td className="py-3 text-white font-mono text-xs">
                        {traceId.slice(0, 8)}...{traceId.slice(-8)}
                      </td>
                      <td className="py-3 text-dark-300">{spanEvents.length}</td>
                      <td className="py-3">
                        <Badge
                          variant={hasError ? 'error' : 'success'}
                          size="sm"
                        >
                          {hasError ? 'Error' : 'OK'}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>

        {/* Trace Detail */}
        <Card 
          title="Trace Detail" 
          className="overflow-y-auto"
        >
          {selectedTrace && traces[selectedTrace] ? (
            <div className="space-y-2">
              {traces[selectedTrace].map((event, index) => (
                <div
                  key={event.id}
                  className="p-3 bg-dark-700/50 rounded-lg border border-dark-600"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="info" size="sm">
                        {event.method}
                      </Badge>
                      <span className="text-white text-sm">{event.endpoint}</span>
                    </div>
                    <span className="text-sm text-dark-400">
                      {event.latency_ms}ms
                    </span>
                  </div>
                  <div className="text-xs text-dark-400 space-y-1">
                    <div>
                      <span className="text-dark-500">From:</span>{' '}
                      <span className="text-white">{event.service_from}</span>
                      <span className="text-dark-500 ml-2">→</span>
                      <span className="text-white ml-2">{event.service_to}</span>
                    </div>
                    <div>
                      <span className="text-dark-500">Status:</span>{' '}
                      <span className={event.status_code >= 400 ? 'text-red-400' : 'text-green-400'}>
                        {event.status_code}
                      </span>
                    </div>
                    {event.error_message && (
                      <div className="text-red-400">{event.error_message}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">Select a trace to view details</span>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  )
}
