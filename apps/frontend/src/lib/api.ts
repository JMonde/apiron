import axios from 'axios'
import { endpoints, MOCK_DB } from './config'

// Create axios instance
export const apiClient = axios.create({
  baseURL: endpoints.health.replace('/health', ''),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for auth
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available (for mock auth)
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('apiron_user')
      if (user) {
        const userData = JSON.parse(user)
        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`
        }
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// API functions
export const api = {
  // Health check
  health: async () => {
    const response = await apiClient.get(endpoints.health)
    return response.data
  },
  
  // Services
  getServices: async () => {
    const response = await apiClient.get(endpoints.services)
    return response.data
  },
  
  getService: async (id: string) => {
    const response = await apiClient.get(endpoints.service(id))
    return response.data
  },
  
  getServiceDependencies: async (id: string) => {
    const response = await apiClient.get(endpoints.serviceDependencies(id))
    return response.data
  },
  
  // Events
  getEvents: async (params?: Record<string, string | number>) => {
    const response = await apiClient.get(endpoints.events, { params })
    return response.data
  },
  
  getTrace: async (traceId: string) => {
    const response = await apiClient.get(endpoints.trace(traceId))
    return response.data
  },
  
  // Anomalies
  getAnomalies: async (params?: Record<string, string | number | boolean>) => {
    const response = await apiClient.get(endpoints.anomalies, { params })
    return response.data
  },
  
  acknowledgeAnomaly: async (anomalyId: string) => {
    const response = await apiClient.post(`${endpoints.anomalies}/${anomalyId}/acknowledge`)
    return response.data
  },
  
  resolveAnomaly: async (anomalyId: string) => {
    const response = await apiClient.post(`${endpoints.anomalies}/${anomalyId}/resolve`)
    return response.data
  },
  
  // Graph
  getServiceGraph: async () => {
    const response = await apiClient.get(endpoints.graph)
    return response.data
  },
  
  // Schema
  getSchemas: async () => {
    const response = await apiClient.get(endpoints.schemas)
    return response.data
  },
  
  getSchema: async (id: string) => {
    const response = await apiClient.get(endpoints.schema(id))
    return response.data
  },
  
  getSchemaVersions: async (id: string) => {
    const response = await apiClient.get(endpoints.schemaVersions(id))
    return response.data
  },
  
  validateSchema: async (payload: { payload: Record<string, unknown>; schema_id: string }) => {
    const response = await apiClient.post(endpoints.schemaValidate, payload)
    return response.data
  },
  
  // Mapping
  suggestMapping: async (payload: { source_schema_id: string; target_schema_id: string }) => {
    const response = await apiClient.post(endpoints.mappingSuggest, payload)
    return response.data
  },
  
  applyMapping: async (payload: { mapping_id: string; payload: Record<string, unknown> }) => {
    const response = await apiClient.post(endpoints.mappingApply, payload)
    return response.data
  },
  
  getMappingHistory: async () => {
    const response = await apiClient.get(endpoints.mappingHistory)
    return response.data
  },
  
  // AI
  generateAdapter: async (payload: {
    source_schema: Record<string, unknown>
    target_schema: Record<string, unknown>
    language: string
    include_tests: boolean
  }) => {
    const response = await apiClient.post(endpoints.aiGenerateAdapter, payload)
    return response.data
  },
  
  explainAnomaly: async (payload: {
    anomaly_id: string
    anomaly_type: string
    service_id: string
    metrics: Record<string, unknown>
  }) => {
    const response = await apiClient.post(endpoints.aiExplainAnomaly, payload)
    return response.data
  },
  
  getInsights: async (payload: { service_ids: string[]; time_range: Record<string, string> }) => {
    const response = await apiClient.post(endpoints.aiInsights, payload)
    return response.data
  },
}
