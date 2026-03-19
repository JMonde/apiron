mod handlers;
mod mock;
mod routes;
mod types;

use axum::{routing::get, Router};
use handlers::AppState;
use std::net::SocketAddr;
use std::sync::Arc;
use tokio::sync::RwLock;
use tower_http::{
    cors::{Any, CorsLayer},
    trace::TraceLayer,
};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    // Initialize tracing
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "api_gateway=debug,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    // Load environment variables
    dotenvy::dotenv().ok();

    // Check if mock mode is enabled
    let mock_enabled = std::env::var("MOCK_DB").unwrap_or_else(|_| "false".to_string()) == "true";
    
    // Create mock database and initialize with seed data
    let mock_db = Arc::new(RwLock::new(handlers::MockDatabase::default()));
    
    if mock_enabled {
        tracing::info!("Mock database mode enabled");
        // Initialize mock data
        let mut db = mock_db.write().await;
        db.services = mock::generate_mock_services();
        db.events = mock::generate_mock_events();
        db.anomalies = mock::generate_mock_anomalies();
        drop(db);
    }

    // Create app state
    let state = AppState { mock_db };

    // Create CORS layer
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    // Build router with state
    let app = Router::new()
        .merge(routes::create_router())
        .with_state(state)
        .layer(TraceLayer::new_for_http())
        .layer(cors);

    // Start server
    let addr = SocketAddr::from(([0, 0, 0, 0], 3000));
    tracing::info!("Starting API Gateway on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
