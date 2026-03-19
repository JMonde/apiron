export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
export const MOCK_DB = process.env.NEXT_PUBLIC_MOCK_DB === 'true'

export const endpoints = {
  // Health
  health: `${API_URL}/health`,
  
  // Services
  services: `${API_URL}/api/v1/services`,
  service: (id: string) => `${API_URL}/api/v1/services/${id}`,
  serviceDependencies: (id: string) => `${API_URL}/api/v1/services/${id}/dependencies`,
  
  // Events
  events: `${API_URL}/api/v1/events`,
  trace: (traceId: string) => `${API_URL}/api/v1/traces/${traceId}`,
  
  // Anomalies
  anomalies: `${API_URL}/api/v1/anomalies`,
  
  // Graph
  graph: `${API_URL}/api/v1/graph/services`,
  
  // Schema
  schemas: `${API_URL}/v1/schema`,
  schema: (id: string) => `${API_URL}/v1/schema/${id}`,
  schemaVersions: (id: string) => `${API_URL}/v1/schema/${id}/versions`,
  schemaValidate: `${API_URL}/v1/schema/validate`,
  
  // Mapping
  mappingSuggest: `${API_URL}/v1/mapping/suggest`,
  mappingApply: `${API_URL}/v1/mapping/apply`,
  mappingHistory: `${API_URL}/v1/mapping/history`,
  
  // AI
  aiGenerateAdapter: `${API_URL}/v1/ai/generate-adapter`,
  aiExplainAnomaly: `${API_URL}/v1/ai/explain-anomaly`,
  aiInsights: `${API_URL}/v1/ai/insights`,
}
