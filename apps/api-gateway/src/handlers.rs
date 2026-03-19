use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tokio::sync::RwLock;
use crate::types::*;

// Shared application state
#[derive(Clone)]
pub struct AppState {
    pub mock_db: Arc<RwLock<MockDatabase>>,
}

// Mock database structure
pub struct MockDatabase {
    pub events: Vec<Event>,
    pub services: Vec<Service>,
    pub schemas: Vec<Schema>,
    pub anomalies: Vec<Anomaly>,
    pub mappings: Vec<Mapping>,
}

impl Default for MockDatabase {
    fn default() -> Self {
        Self {
            events: Vec::new(),
            services: Vec::new(),
            schemas: Vec::new(),
            anomalies: Vec::new(),
            mappings: Vec::new(),
        }
    }
}

// Health check handler
pub async fn health_check() -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "status": "healthy",
        "timestamp": chrono::Utc::now().to_rfc3339()
    }))
}

// Get all services
pub async fn get_services(
    State(state): State<AppState>,
) -> Json<ApiResponse<Vec<Service>>> {
    let db = state.mock_db.read().await;
    Json(ApiResponse {
        data: db.services.clone(),
        meta: None,
        error: None,
    })
}

// Get service by ID
pub async fn get_service(
    State(state): State<AppState>,
    Path(service_id): Path<String>,
) -> Result<Json<ApiResponse<Service>>, StatusCode> {
    let db = state.mock_db.read().await;
    
    if let Some(service) = db.services.iter().find(|s| s.id == service_id) {
        Ok(Json(ApiResponse {
            data: service.clone(),
            meta: None,
            error: None,
        }))
    } else {
        Err(StatusCode::NOT_FOUND)
    }
}

// Get service dependencies
pub async fn get_service_dependencies(
    State(state): State<AppState>,
    Path(service_id): Path<String>,
) -> Result<Json<ApiResponse<Vec<ServiceDependency>>>, StatusCode> {
    let db = state.mock_db.read().await;
    
    if let Some(service) = db.services.iter().find(|s| s.id == service_id) {
        Ok(Json(ApiResponse {
            data: service.dependencies.clone(),
            meta: None,
            error: None,
        }))
    } else {
        Err(StatusCode::NOT_FOUND)
    }
}

// Query events
#[derive(Debug, Deserialize)]
pub struct EventQueryParams {
    #[serde(default = "default_limit")]
    limit: u32,
    #[serde(default)]
    offset: u32,
    service_from: Option<String>,
    service_to: Option<String>,
    endpoint: Option<String>,
    method: Option<String>,
    trace_id: Option<String>,
    min_latency: Option<u32>,
    max_latency: Option<u32>,
}

fn default_limit() -> u32 {
    100
}

pub async fn get_events(
    State(state): State<AppState>,
    Query(params): Query<EventQueryParams>,
) -> Json<ApiResponse<Vec<Event>>> {
    let db = state.mock_db.read().await;
    
    let mut events = db.events.clone();
    
    // Apply filters
    if let Some(service_from) = &params.service_from {
        events.retain(|e| &e.service_from == service_from);
    }
    if let Some(service_to) = &params.service_to {
        events.retain(|e| &e.service_to == service_to);
    }
    if let Some(endpoint) = &params.endpoint {
        events.retain(|e| &e.endpoint == endpoint);
    }
    if let Some(method) = &params.method {
        events.retain(|e| e.method.as_str() == method);
    }
    if let Some(trace_id) = &params.trace_id {
        events.retain(|e| &e.trace_id == trace_id);
    }
    if let Some(min_latency) = params.min_latency {
        events.retain(|e| e.latency_ms >= min_latency);
    }
    if let Some(max_latency) = params.max_latency {
        events.retain(|e| e.latency_ms <= max_latency);
    }
    
    let total = events.len();
    
    // Apply pagination
    events = events
        .into_iter()
        .skip(params.offset as usize)
        .take(params.limit as usize)
        .collect();
    
    Json(ApiResponse {
        data: events,
        meta: Some(ResponseMeta {
            total: total as u32,
            page: (params.offset / params.limit) + 1,
            page_size: params.limit,
        }),
        error: None,
    })
}

// Get trace by ID
pub async fn get_trace(
    State(state): State<AppState>,
    Path(trace_id): Path<String>,
) -> Result<Json<ApiResponse<Vec<Event>>>, StatusCode> {
    let db = state.mock_db.read().await;
    
    let events: Vec<Event> = db
        .events
        .iter()
        .filter(|e| &e.trace_id == &trace_id)
        .cloned()
        .collect();
    
    if events.is_empty() {
        return Err(StatusCode::NOT_FOUND);
    }
    
    Ok(Json(ApiResponse {
        data: events,
        meta: None,
        error: None,
    }))
}

// Get anomalies
pub async fn get_anomalies(
    State(state): State<AppState>,
    Query(params): Query<EventQueryParams>,
) -> Json<ApiResponse<Vec<Anomaly>>> {
    let db = state.mock_db.read().await;
    
    let anomalies = db.anomalies.clone();
    
    Json(ApiResponse {
        data: anomalies,
        meta: Some(ResponseMeta {
            total: anomalies.len() as u32,
            page: 1,
            page_size: params.limit,
        }),
        error: None,
    })
}

// Get graph data
pub async fn get_service_graph(
    State(state): State<AppState>,
) -> Json<ApiResponse<GraphData>> {
    let db = state.mock_db.read().await;
    
    let nodes: Vec<GraphNode> = db
        .services
        .iter()
        .map(|s| GraphNode {
            id: s.id.clone(),
            node_type: "service".to_string(),
            label: s.name.clone(),
            status: s.status.clone(),
            metrics: NodeMetrics {
                requests_per_second: Some(s.metrics.requests_per_second),
                latency: Some(s.metrics.avg_latency),
                error_rate: Some(s.metrics.error_rate),
            },
            position: None,
        })
        .collect();
    
    let edges: Vec<GraphEdge> = db
        .services
        .iter()
        .flat_map(|s| {
            s.dependencies.iter().map(|dep| GraphEdge {
                id: format!("{}-{}", s.id, dep.target_service_id),
                source: s.id.clone(),
                target: dep.target_service_id.clone(),
                edge_type: "calls".to_string(),
                metrics: EdgeMetrics {
                    call_count: dep.call_count,
                    latency_avg: dep.latency_avg,
                    error_rate: dep.error_rate,
                },
            })
        })
        .collect();
    
    Json(ApiResponse {
        data: GraphData { nodes, edges },
        meta: None,
        error: None,
    })
}
