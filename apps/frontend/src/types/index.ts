// Core Event Types
export interface Event {
  id: string;
  timestamp: string;
  trace_id: string;
  span_id: string;
  service_from: string;
  service_to: string;
  endpoint: string;
  method: HttpMethod;
  latency_ms: number;
  status_code: number;
  error_message?: string;
  payload: Record<string, unknown>;
  tags: Record<string, string>;
  resource_attrs: Record<string, string>;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

// Service Types
export interface Service {
  id: string;
  name: string;
  version?: string;
  environment: Environment;
  status: ServiceStatus;
  health_score: number;
  dependencies: ServiceDependency[];
  schemas: Schema[];
  metrics: ServiceMetrics;
}

export type Environment = 'production' | 'staging' | 'development';
export type ServiceStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

export interface ServiceDependency {
  target_service_id: string;
  call_count: number;
  latency_avg: number;
  latency_p95: number;
  latency_p99: number;
  error_rate: number;
}

export interface ServiceMetrics {
  requests_per_second: number;
  avg_latency: number;
  p95_latency: number;
  p99_latency: number;
  error_rate: number;
  uptime: number;
}

// Schema Types
export interface Schema {
  id: string;
  service_id: string;
  endpoint: string;
  method: string;
  fields: SchemaField[];
  version: number;
  created_at: string;
  updated_at: string;
  confidence: number;
}

export interface SchemaField {
  name: string;
  type: FieldType;
  required: boolean;
  nullable: boolean;
  description?: string;
  example?: unknown;
  nested?: SchemaField[];
}

export type FieldType = 'string' | 'number' | 'boolean' | 'array' | 'object' | 'datetime' | 'uuid';

// Mapping Types
export interface Mapping {
  id: string;
  source_schema_id: string;
  target_schema_id: string;
  field_mappings: FieldMapping[];
  confidence: number;
  created_at: string;
  created_by: 'ai' | 'manual';
}

export interface FieldMapping {
  source_field: string;
  target_field: string;
  transformation: Transformation;
  confidence: number;
}

export interface Transformation {
  type: 'direct' | 'concat' | 'split' | 'format' | 'custom';
  fields?: string[];
  delimiter?: string;
  format?: string;
  code?: string;
}

// Anomaly Types
export interface Anomaly {
  id: string;
  timestamp: string;
  anomaly_type: AnomalyType;
  service_id: string;
  endpoint?: string;
  severity: Severity;
  description: string;
  metrics: AnomalyMetrics;
  detected_at: string;
  acknowledged: boolean;
  resolved: boolean;
}

export type AnomalyType = 'latency_spike' | 'error_spike' | 'traffic_anomaly' | 'schema_mismatch' | 'dependency_failure';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface AnomalyMetrics {
  current_value: number;
  baseline_value: number;
  deviation: number;
  affected_requests: number;
}

// AI Types
export interface AdapterGenerationRequest {
  source_schema: Schema;
  target_schema: Schema;
  language: 'typescript' | 'python' | 'go' | 'rust';
  include_tests: boolean;
}

export interface AdapterGenerationResponse {
  code: string;
  language: string;
  tests?: string;
  explanation: string;
}

export interface AIInsight {
  id: string;
  type: 'recommendation' | 'warning' | 'optimization';
  title: string;
  description: string;
  affected_services: string[];
  confidence: number;
  suggested_action?: string;
}

// Graph Types
export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphNode {
  id: string;
  type: 'service' | 'schema' | 'endpoint';
  label: string;
  status: ServiceStatus;
  metrics: NodeMetrics;
  position?: { x: number; y: number; z: number };
}

export interface NodeMetrics {
  requests_per_second?: number;
  latency?: number;
  error_rate?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'calls' | 'uses_schema' | 'mapped_to';
  metrics: EdgeMetrics;
}

export interface EdgeMetrics {
  call_count: number;
  latency_avg: number;
  error_rate: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  meta?: ResponseMeta;
  error?: ApiError;
}

export interface ResponseMeta {
  total: number;
  page: number;
  page_size: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

// Mock Auth Types
export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer';
  token?: string;
}

// Time Range Types
export interface TimeRange {
  start: Date;
  end: Date;
}
