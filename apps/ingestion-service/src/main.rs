use axum::{
    extract::State,
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tokio::sync::RwLock;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

// Shared application state
#[derive(Clone)]
pub struct AppState {
    pub events: Arc<RwLock<Vec<Event>>>,
}

// Event types for ingestion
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
    pub tags: std::collections::HashMap<String, String>,
    pub resource_attrs: std::collections::HashMap<String, String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct IngestRequest {
    pub traces: Vec<Event>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct IngestResponse {
    pub status: String,
    pub ingested_count: u32,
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

// Ingest traces handler
async fn ingest_traces(
    State(state): State<AppState>,
    Json(payload): Json<IngestRequest>,
) -> Json<IngestResponse> {
    let count = payload.traces.len() as u32;

    // Store events in memory (mock mode)
    {
        let mut events = state.events.write().await;
        for trace in payload.traces {
            events.push(trace);
        }
    }

    Json(IngestResponse {
        status: "success".to_string(),
        ingested_count: count,
    })
}

// Ingest logs handler (simplified)
async fn ingest_logs(
    State(_state): State<AppState>,
    Json(_payload): Json<serde_json::Value>,
) -> Json<IngestResponse> {
    // Mock implementation
    Json(IngestResponse {
        status: "success".to_string(),
        ingested_count: 0,
    })
}

// Ingest metrics handler (simplified)
async fn ingest_metrics(
    State(_state): State<AppState>,
    Json(_payload): Json<serde_json::Value>,
) -> Json<IngestResponse> {
    // Mock implementation
    Json(IngestResponse {
        status: "success".to_string(),
        ingested_count: 0,
    })
}

#[tokio::main]
async fn main() {
    // Initialize tracing
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "ingestion_service=debug,tower_http=debug".into()),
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

    // Create shared state
    let events = Arc::new(RwLock::new(Vec::new()));
    let state = AppState { events };

    // Create CORS layer
    let cors = tower_http::cors::CorsLayer::new()
        .allow_origin(tower_http::cors::Any)
        .allow_methods(tower_http::cors::Any)
        .allow_headers(tower_http::cors::Any);

    // Build router
    let app = Router::new()
        .route("/health", get(health_check))
        .route("/v1/traces", post(ingest_traces))
        .route("/v1/logs", post(ingest_logs))
        .route("/v1/metrics", post(ingest_metrics))
        .with_state(state)
        .layer(tower_http::trace::TraceLayer::new_for_http())
        .layer(cors);

    // Get port from environment
    let port: u16 = std::env::var("INGESTION_PORT")
        .unwrap_or_else(|_| "3001".to_string())
        .parse()
        .unwrap_or(3001);

    let addr = std::net::SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("Starting Ingestion Service on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
