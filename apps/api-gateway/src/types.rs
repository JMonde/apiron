use serde::{Deserialize, Serialize};
use std::collections::HashMap;

// Core Event Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Event {
    pub id: String,
    pub timestamp: String,
    pub trace_id: String,
    pub span_id: String,
    pub service_from: String,
    pub service_to: String,
    pub endpoint: String,
    pub method: String,
    pub latency_ms: u32,
    pub status_code: u16,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error_message: Option<String>,
    pub payload: serde_json::Value,
    pub tags: HashMap<String, String>,
    pub resource_attrs: HashMap<String, String>,
}

// Service Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Service {
    pub id: String,
    pub name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub version: Option<String>,
    pub environment: String,
    pub status: String,
    pub health_score: f32,
    pub dependencies: Vec<ServiceDependency>,
    pub schemas: Vec<Schema>,
    pub metrics: ServiceMetrics,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceDependency {
    pub target_service_id: String,
    pub call_count: u32,
    pub latency_avg: f32,
    pub latency_p95: f32,
    pub latency_p99: f32,
    pub error_rate: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceMetrics {
    pub requests_per_second: f32,
    pub avg_latency: f32,
    pub p95_latency: f32,
    pub p99_latency: f32,
    pub error_rate: f32,
    pub uptime: f32,
}

// Schema Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Schema {
    pub id: String,
    pub service_id: String,
    pub endpoint: String,
    pub method: String,
    pub fields: Vec<SchemaField>,
    pub version: u32,
    pub created_at: String,
    pub updated_at: String,
    pub confidence: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SchemaField {
    pub name: String,
    #[serde(rename = "type")]
    pub field_type: String,
    pub required: bool,
    pub nullable: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub example: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub nested: Option<Vec<SchemaField>>,
}

// Mapping Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Mapping {
    pub id: String,
    pub source_schema_id: String,
    pub target_schema_id: String,
    pub field_mappings: Vec<FieldMapping>,
    pub confidence: f32,
    pub created_at: String,
    pub created_by: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FieldMapping {
    pub source_field: String,
    pub target_field: String,
    pub transformation: Transformation,
    pub confidence: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum Transformation {
    #[serde(rename = "direct")]
    Direct,
    #[serde(rename = "concat")]
    Concat { fields: Vec<String> },
    #[serde(rename = "split")]
    Split { delimiter: String },
    #[serde(rename = "format")]
    Format { format: String },
    #[serde(rename = "custom")]
    Custom { code: String },
}

// Anomaly Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Anomaly {
    pub id: String,
    pub timestamp: String,
    pub anomaly_type: String,
    pub service_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub endpoint: Option<String>,
    pub severity: String,
    pub description: String,
    pub metrics: AnomalyMetrics,
    pub detected_at: String,
    pub acknowledged: bool,
    pub resolved: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnomalyMetrics {
    pub current_value: f32,
    pub baseline_value: f32,
    pub deviation: f32,
    pub affected_requests: u32,
}

// Graph Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphData {
    pub nodes: Vec<GraphNode>,
    pub edges: Vec<GraphEdge>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphNode {
    pub id: String,
    #[serde(rename = "type")]
    pub node_type: String,
    pub label: String,
    pub status: String,
    pub metrics: NodeMetrics,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub position: Option<Position>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Position {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeMetrics {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub requests_per_second: Option<f32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub latency: Option<f32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error_rate: Option<f32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GraphEdge {
    pub id: String,
    pub source: String,
    pub target: String,
    #[serde(rename = "type")]
    pub edge_type: String,
    pub metrics: EdgeMetrics,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EdgeMetrics {
    pub call_count: u32,
    pub latency_avg: f32,
    pub error_rate: f32,
}

// API Response Types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub data: T,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub meta: Option<ResponseMeta>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<ApiError>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ResponseMeta {
    pub total: u32,
    pub page: u32,
    pub page_size: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiError {
    pub code: String,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub details: Option<HashMap<String, Vec<String>>>,
}
