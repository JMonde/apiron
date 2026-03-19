use axum::Router;
use crate::handlers::*;

pub fn create_router() -> Router {
    Router::new()
        // Health check
        .route("/health", get(health_check))

        // Services
        .route("/api/v1/services", get(get_services))
        .route("/api/v1/services/:id", get(get_service))
        .route("/api/v1/services/:id/dependencies", get(get_service_dependencies))

        // Events
        .route("/api/v1/events", get(get_events))
        .route("/api/v1/traces/:trace_id", get(get_trace))

        // Anomalies
        .route("/api/v1/anomalies", get(get_anomalies))

        // Graph
        .route("/api/v1/graph/services", get(get_service_graph))
}
