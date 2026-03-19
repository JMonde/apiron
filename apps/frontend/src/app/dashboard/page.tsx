'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Service, Anomaly } from '@/types'

export default function Dashboard() {
  const { data: servicesData, isLoading: servicesLoading } = useQuery({
    queryKey: ['services'],
    queryFn: api.getServices,
  })

  const { data: anomaliesData, isLoading: anomaliesLoading } = useQuery({
    queryKey: ['anomalies'],
    queryFn: api.getAnomalies,
  })

  const services: Service[] = servicesData?.data || []
  const anomalies: Anomaly[] = anomaliesData || []

  const healthyServices = services.filter(s => s.status === 'healthy').length
  const degradedServices = services.filter(s => s.status === 'degraded').length
  const unhealthyServices = services.filter(s => s.status === 'unhealthy').length
  const openAnomalies = anomalies.filter(a => !a.resolved).length

  return (
    <Layout title="Dashboard" subtitle="Overview of your API ecosystem">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Total Services */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-400">Total Services</p>
              <p className="text-3xl font-bold text-white mt-1">{services.length}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary-600/10 flex items-center justify-center">
              <span className="text-2xl">🔧</span>
            </div>
          </div>
        </Card>

        {/* Healthy Services */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-400">Healthy</p>
              <p className="text-3xl font-bold text-green-400 mt-1">{healthyServices}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </Card>

        {/* Anomalies */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-400">Open Anomalies</p>
              <p className="text-3xl font-bold text-red-400 mt-1">{openAnomalies}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
              <span className="text-2xl">⚠️</span>
            </div>
          </div>
        </Card>

        {/* Avg Latency */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-400">Avg Latency</p>
              <p className="text-3xl font-bold text-white mt-1">
                {services.length > 0 
                  ? Math.round(services.reduce((acc, s) => acc + s.metrics.avg_latency, 0) / services.length)
                  : 0}ms
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Services List */}
        <Card title="Services" className="h-96 overflow-y-auto">
          {servicesLoading ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">Loading...</span>
            </div>
          ) : services.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">No services found</span>
            </div>
          ) : (
            <table className="w-full">
              <thead className="text-left text-xs font-medium text-dark-400 uppercase tracking-wider border-b border-dark-700">
                <tr>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700">
                {services.map((service) => (
                  <tr key={service.id} className="text-sm">
                    <td className="py-3 text-white">{service.name}</td>
                    <td className="py-3">
                      <Badge
                        variant={
                          service.status === 'healthy' ? 'success' :
                          service.status === 'degraded' ? 'warning' : 'error'
                        }
                        size="sm"
                      >
                        {service.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right text-dark-300">
                      {Math.round(service.metrics.avg_latency)}ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {/* Recent Anomalies */}
        <Card title="Recent Anomalies" className="h-96 overflow-y-auto">
          {anomaliesLoading ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">Loading...</span>
            </div>
          ) : anomalies.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-dark-400">No anomalies detected</span>
            </div>
          ) : (
            <div className="space-y-3">
              {anomalies.slice(0, 10).map((anomaly) => (
                <div
                  key={anomaly.id}
                  className="p-3 bg-dark-700/50 rounded-lg border border-dark-600"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            anomaly.severity === 'critical' ? 'error' :
                            anomaly.severity === 'high' ? 'error' :
                            anomaly.severity === 'medium' ? 'warning' : 'info'
                          }
                          size="sm"
                        >
                          {anomaly.severity}
                        </Badge>
                        <span className="text-xs text-dark-400">{anomaly.anomaly_type}</span>
                      </div>
                      <p className="text-sm text-white mt-2">{anomaly.description}</p>
                      <p className="text-xs text-dark-400 mt-1">
                        Service: {anomaly.service_id}
                      </p>
                    </div>
                    {anomaly.acknowledged && (
                      <span className="text-xs text-dark-400">✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  )
}
