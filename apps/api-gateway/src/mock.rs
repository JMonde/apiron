use crate::types::*;
use chrono::Utc;
use uuid::Uuid;

// Initialize mock data for development
pub async fn initialize_mock_data() {
    // This function is called from main.rs when MOCK_DB=true
    // The actual data initialization happens in the AppState creation
    tracing::info!("Initializing mock database with seed data");
}

// Generate mock services
pub fn generate_mock_services() -> Vec<Service> {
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
            schemas: vec![],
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
            schemas: vec![],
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
            schemas: vec![],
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
            schemas: vec![],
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
            schemas: vec![],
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

// Generate mock events
pub fn generate_mock_events() -> Vec<Event> {
    let mut events = Vec::new();
    let now = Utc::now();
    
    for i in 0..100 {
        let timestamp = now - chrono::Duration::seconds(i * 60);
        
        events.push(Event {
            id: Uuid::new_v4().to_string(),
            timestamp: timestamp.to_rfc3339(),
            trace_id: Uuid::new_v4().to_string(),
            span_id: Uuid::new_v4().to_string(),
            service_from: format!("svc-{}", (i % 5) + 1),
            service_to: format!("svc-{}", ((i + 2) % 5) + 1),
            endpoint: match i % 4 {
                0 => "/api/v1/users".to_string(),
                1 => "/api/v1/orders".to_string(),
                2 => "/api/v1/payments".to_string(),
                _ => "/api/v1/inventory".to_string(),
            },
            method: match i % 3 {
                0 => "GET".to_string(),
                1 => "POST".to_string(),
                _ => "PUT".to_string(),
            },
            latency_ms: 20 + (i % 200) as u32,
            status_code: if i % 20 == 0 { 500 } else { 200 },
            error_message: if i % 20 == 0 {
                Some("Internal server error".to_string())
            } else {
                None
            },
            payload: serde_json::json!({
                "request_id": Uuid::new_v4().to_string(),
                "user_id": format!("user-{}", i % 50),
            }),
            tags: HashMap::from([
                ("environment".to_string(), "production".to_string()),
                ("version".to_string(), "1.0.0".to_string()),
            ]),
            resource_attrs: HashMap::from([
                ("service.name".to_string(), format!("service-{}", i % 5)).to_string(),
                ("service.version".to_string(), "1.0.0".to_string()),
            ]),
        });
    }
    
    events
}

// Generate mock anomalies
pub fn generate_mock_anomalies() -> Vec<Anomaly> {
    vec![
        Anomaly {
            id: Uuid::new_v4().to_string(),
            timestamp: Utc::now().to_rfc3339(),
            anomaly_type: "latency_spike".to_string(),
            service_id: "svc-3".to_string(),
            endpoint: Some("/api/v1/payments".to_string()),
            severity: "high".to_string(),
            description: "Payment service experiencing elevated latency (p99 > 500ms)".to_string(),
            metrics: AnomalyMetrics {
                current_value: 520.0,
                baseline_value: 250.0,
                deviation: 108.0,
                affected_requests: 150,
            },
            detected_at: Utc::now().to_rfc3339(),
            acknowledged: false,
            resolved: false,
        },
        Anomaly {
            id: Uuid::new_v4().to_string(),
            timestamp: Utc::now().to_rfc3339(),
            anomaly_type: "error_spike".to_string(),
            service_id: "svc-4".to_string(),
            endpoint: Some("/api/v1/orders".to_string()),
            severity: "medium".to_string(),
            description: "Order service error rate increased to 8%".to_string(),
            metrics: AnomalyMetrics {
                current_value: 8.0,
                baseline_value: 2.0,
                deviation: 300.0,
                affected_requests: 85,
            },
            detected_at: Utc::now().to_rfc3339(),
            acknowledged: true,
            resolved: false,
        },
    ]
}
