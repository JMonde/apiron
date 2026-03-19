use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

// Shared application state - in production this would connect to ClickHouse/Neo4j
#[derive(Clone)]
pub struct AppState {
    pub events: Arc<RwLock<Vec<Event>>>,
    pub services: Arc<RwLock<Vec<Service>>>,
}

// Event types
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

// Service types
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

// Graph types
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

// Query parameters
#[derive(Debug, Deserialize)]
pub struct EventQuery {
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

// API Response types
#[derive(Debug, Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub data: T,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub meta: Option<ResponseMeta>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ResponseMeta {
    pub total: u32,
    pub page: u32,
    pub page_size: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct HealthResponse {
    pub status: String,
    pub timestamp: String,
}

// Health check handler
async fn health_check() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "healthy".to_string(),
        timestamp: chrono::Utc::now().to_rfc3339(),
    })
}

// Get events handler
async fn get_events(
    State(state): State<AppState>,
    Query(params): Query<EventQuery>,
) -> Json<ApiResponse<Vec<Event>>> {
    let events = state.events.read().await;

    let mut filtered: Vec<Event> = events.clone();

    // Apply filters
    if let Some(service_from) = &params.service_from {
        filtered.retain(|e| &e.service_from == service_from);
    }
    if let Some(service_to) = &params.service_to {
        filtered.retain(|e| &e.service_to == service_to);
    }
    if let Some(endpoint) = &params.endpoint {
        filtered.retain(|e| &e.endpoint == endpoint);
    }
    if let Some(method) = &params.method {
        filtered.retain(|e| e.method.as_str() == method);
    }
    if let Some(trace_id) = &params.trace_id {
        filtered.retain(|e| &e.trace_id == trace_id);
    }
    if let Some(min_latency) = params.min_latency {
        filtered.retain(|e| e.latency_ms >= min_latency);
    }
    if let Some(max_latency) = params.max_latency {
        filtered.retain(|e| e.latency_ms <= max_latency);
    }

    let total = filtered.len();

    // Apply pagination
    filtered = filtered
        .into_iter()
        .skip(params.offset as usize)
        .take(params.limit as usize)
        .collect();

    Json(ApiResponse {
        data: filtered,
        meta: Some(ResponseMeta {
            total: total as u32,
            page: (params.offset / params.limit.max(1)) + 1,
            page_size: params.limit,
        }),
    })
}

// Get trace by ID handler
async fn get_trace(
    State(state): State<AppState>,
    Path(trace_id): Path<String>,
) -> Result<Json<ApiResponse<Vec<Event>>>, StatusCode> {
    let events = state.events.read().await;

    let trace_events: Vec<Event> = events
        .iter()
        .filter(|e| e.trace_id == trace_id)
        .cloned()
        .collect();

    if trace_events.is_empty() {
        return Err(StatusCode::NOT_FOUND);
    }

    Ok(Json(ApiResponse {
        data: trace_events,
        meta: None,
    }))
}

// Get services handler
async fn get_services(
    State(state): State<AppState>,
) -> Json<ApiResponse<Vec<Service>>> {
    let services = state.services.read().await;
    Json(ApiResponse {
        data: services.clone(),
        meta: Some(ResponseMeta {
            total: services.len() as u32,
            page: 1,
            page_size: services.len() as u32,
        }),
    })
}

// Get service dependencies handler
async fn get_service_dependencies(
    State(state): State<AppState>,
    Path(service_id): Path<String>,
) -> Result<Json<ApiResponse<Vec<ServiceDependency>>>, StatusCode> {
    let services = state.services.read().await;

    if let Some(service) = services.iter().find(|s| s.id == service_id) {
        Ok(Json(ApiResponse {
            data: service.dependencies.clone(),
            meta: None,
        }))
    } else {
        Err(StatusCode::NOT_FOUND)
    }
}

// Get service graph handler
async fn get_service_graph(
    State(state): State<AppState>,
) -> Json<ApiResponse<GraphData>> {
    let services = state.services.read().await;

    let nodes: Vec<GraphNode> = services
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
        })
        .collect();

    let edges: Vec<GraphEdge> = services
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
    })
}

#[tokio::main]
async fn main() {
    // Initialize tracing
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "query_service=debug,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    // Load environment variables
    dotenvy::dotenv().ok();

    // Check if mock mode is enabled
    let mock_enabled = std::env::var("MOCK_DB").unwrap_or_else(|_| "false".to_string()) == "true";
    if mock_enabled {
        tracing::info!("Mock database mode enabled");
    }

    // Create shared state with mock data
    let events = Arc::new(RwLock::new(Vec::new()));
    let services = Arc::new(RwLock::new(generate_mock_services()));
    let state = AppState { events, services };

    // Create CORS layer
    let cors = tower_http::cors::CorsLayer::new()
        .allow_origin(tower_http::cors::Any)
        .allow_methods(tower_http::cors::Any)
        .allow_headers(tower_http::cors::Any);

    // Build router
    let app = Router::new()
        .route("/health", get(health_check))
        .route("/api/v1/events", get(get_events))
        .route("/api/v1/traces/:trace_id", get(get_trace))
        .route("/api/v1/services", get(get_services))
        .route("/api/v1/services/:id/dependencies", get(get_service_dependencies))
        .route("/api/v1/graph/services", get(get_service_graph))
        .with_state(state)
        .layer(tower_http::trace::TraceLayer::new_for_http())
        .layer(cors);

    // Get port from environment
    let port: u16 = std::env::var("QUERY_PORT")
        .unwrap_or_else(|_| "3002".to_string())
        .parse()
        .unwrap_or(3002);

    let addr = std::net::SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("Starting Query Service on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

// Generate mock services for development
fn generate_mock_services() -> Vec<Service> {
    vec![
        Service {
            id: "svc-1".to_string(),
            name: "api-gateway".to_string(),
            version: Some("1.0.0".to_string()),
            environment: "production".to_string(),
            status: "healthy".to_string(),
            health_score: 98.0,
            dependencies: vec![
                ServiceDependency {
                    target_service_id: "svc-2".to_string(),
                    call_count: 1500,
                    latency_avg: 45.0,
                    latency_p95: 120.0,
                    latency_p99: 250.0,
                    error_rate: 0.02,
                },
                ServiceDependency {
                    target_service_id: "svc-4".to_string(),
                    call_count: 800,
                    latency_avg: 65.0,
                    latency_p95: 150.0,
                    latency_p99: 300.0,
                    error_rate: 0.03,
                },
            ],
            metrics: ServiceMetrics {
                requests_per_second: 2500.0,
                avg_latency: 52.0,
                p95_latency: 130.0,
                p99_latency: 270.0,
                error_rate: 0.025,
                uptime: 99.95,
            },
        },
        Service {
            id: "svc-2".to_string(),
            name: "user-service".to_string(),
            version: Some("2.1.0".to_string()),
            environment: "production".to_string(),
            status: "healthy".to_string(),
            health_score: 95.0,
            dependencies: vec![],
            metrics: ServiceMetrics {
                requests_per_second: 1800.0,
                avg_latency: 35.0,
                p95_latency: 85.0,
                p99_latency: 180.0,
                error_rate: 0.01,
                uptime: 99.98,
            },
        },
        Service {
            id: "svc-3".to_string(),
            name: "payment-service".to_string(),
            version: Some("1.5.0".to_string()),
            environment: "production".to_string(),
            status: "degraded".to_string(),
            health_score: 75.0,
            dependencies: vec![
                ServiceDependency {
                    target_service_id: "svc-2".to_string(),
                    call_count: 800,
                    latency_avg: 85.0,
                    latency_p95: 200.0,
                    latency_p99: 450.0,
                    error_rate: 0.05,
                },
            ],
            metrics: ServiceMetrics {
                requests_per_second: 900.0,
                avg_latency: 95.0,
                p95_latency: 220.0,
                p99_latency: 480.0,
                error_rate: 0.05,
                uptime: 99.5,
            },
        },
        Service {
            id: "svc-4".to_string(),
            name: "order-service".to_string(),
            version: Some("3.0.0".to_string()),
            environment: "production".to_string(),
            status: "healthy".to_string(),
            health_score: 92.0,
            dependencies: vec![
                ServiceDependency {
                    target_service_id: "svc-3".to_string(),
                    call_count: 500,
                    latency_avg: 120.0,
                    latency_p95: 300.0,
                    latency_p99: 600.0,
                    error_rate: 0.08,
                },
                ServiceDependency {
                    target_service_id: "svc-5".to_string(),
                    call_count: 1200,
                    latency_avg: 35.0,
                    latency_p95: 80.0,
                    latency_p99: 150.0,
                    error_rate: 0.01,
                },
            ],
            metrics: ServiceMetrics {
                requests_per_second: 1500.0,
                avg_latency: 65.0,
                p95_latency: 150.0,
                p99_latency: 320.0,
                error_rate: 0.04,
                uptime: 99.8,
            },
        },
        Service {
            id: "svc-5".to_string(),
            name: "inventory-service".to_string(),
            version: Some("1.2.0".to_string()),
            environment: "production".to_string(),
            status: "healthy".to_string(),
            health_score: 90.0,
            dependencies: vec![],
            metrics: ServiceMetrics {
                requests_per_second: 1400.0,
                avg_latency: 28.0,
                p95_latency: 65.0,
                p99_latency: 130.0,
                error_rate: 0.008,
                uptime: 99.92,
            },
        },
    ]
}
