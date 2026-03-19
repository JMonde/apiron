'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Service } from '@/types'

export default function ServicesPage() {
  const { data: servicesData, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: api.getServices,
  })

  const services: Service[] = servicesData?.data || []

  return (
    <Layout 
      title="Services" 
      subtitle="Manage and monitor your services"
    >
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <div className="text-center text-dark-400 py-12">Loading...</div>
        ) : services.length === 0 ? (
          <div className="text-center text-dark-400 py-12">
            No services found
          </div>
        ) : (
          services.map((service) => (
            <Card key={service.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{service.name}</h3>
                    <Badge
                      variant={
                        service.status === 'healthy' ? 'success' :
                        service.status === 'degraded' ? 'warning' : 'error'
                      }
                    >
                      {service.status}
                    </Badge>
                    {service.version && (
                      <span className="text-sm text-dark-400">v{service.version}</span>
                    )}
                  </div>
                  
                  <p className="text-sm text-dark-400 mb-4">
                    Environment: <span className="text-white capitalize">{service.environment}</span>
                  </p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-dark-400">Health Score:</span>
                      <p className="text-white font-medium">{service.health_score.toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-dark-400">RPS:</span>
                      <p className="text-white font-medium">{service.metrics.requests_per_second.toFixed(0)}</p>
                    </div>
                    <div>
                      <span className="text-dark-400">Avg Latency:</span>
                      <p className="text-white font-medium">{service.metrics.avg_latency.toFixed(0)}ms</p>
                    </div>
                    <div>
                      <span className="text-dark-400">P95 Latency:</span>
                      <p className="text-white font-medium">{service.metrics.p95_latency.toFixed(0)}ms</p>
                    </div>
                    <div>
                      <span className="text-dark-400">Error Rate:</span>
                      <p className="text-white font-medium">{(service.metrics.error_rate * 100).toFixed(2)}%</p>
                    </div>
                  </div>
                  
                  {service.dependencies.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-dark-700">
                      <h4 className="text-sm font-medium text-white mb-2">Dependencies</h4>
                      <div className="flex flex-wrap gap-2">
                        {service.dependencies.map((dep, index) => (
                          <div
                            key={index}
                            className="px-3 py-1.5 bg-dark-700 rounded-lg text-sm"
                          >
                            <span className="text-white">{dep.target_service_id}</span>
                            <span className="text-dark-400 ml-2">
                              {dep.latency_avg.toFixed(0)}ms
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Layout>
  )
}
