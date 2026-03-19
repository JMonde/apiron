# Architecture Documentation

This document describes the architecture of APIronAI, a distributed API observability and intelligence platform.

## System Overview

APIronAI follows a microservices architecture with event-driven communication. The system is designed for high throughput, low latency, and horizontal scalability.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            Client Applications                           │
│                    (Web UI, CLI, SDKs, External APIs)                    │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API Gateway (Rust)                             │
│                    • Request Routing                                     │
│                    • Authentication/Authorization                        │
│                    • Rate Limiting                                       │
│                    • Response Caching                                    │
└─────────┬─────────────────────────────────────────────────┬─────────────┘
          │                                                 │
          │ Sync                                            │ Async
          │                                                 │
          ▼                                                 ▼
┌──────────────────────┐                      ┌──────────────────────────┐
│   Query Service      │                      │   Ingestion Service      │
│   (Rust/Axum)        │                      │   (Rust/Axum)            │
│   • ClickHouse       │                      │   • OTel Protocol        │
│   • Neo4j Queries    │                      │   • Kafka Producer       │
│   • Graph Queries    │                      │   • Batch Processing     │
└─────────┬────────────┘                      └───────────┬──────────────┘
          │                                               │
          │                                               │
          ▼                                               ▼
┌──────────────────────┐                      ┌──────────────────────────┐
│   ClickHouse         │◀─────────────────────┤   Kafka Cluster          │
│   • Events Storage   │   Streaming          │   • Event Buffering      │
│   • Metrics Storage  │                      │   • Durability           │
│   • Anomalies        │                      └───────────┬──────────────┘
└─────────┬────────────┘                                  │
          │                                               │
          │                                               ▼
          │                              ┌──────────────────────────┐
          │                              │   Flink Streaming Jobs   │
          │                              │   • Anomaly Detection    │
          │                              │   • Aggregations         │
          │                              │   • Pattern Matching     │
          │                              └───────────┬──────────────┘
          │                                          │
          ▼                                          ▼
┌──────────────────────┐                  ┌──────────────────────────┐
│   Neo4j              │                  │   ClickHouse             │
│   • Service Graph    │                  │   • Anomaly Storage      │
│   • Dependencies     │                  │                          │
│   • Schema Relations │                  │                          │
└──────────────────────┘                  └──────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        Intelligence Services                             │
├─────────────────────┬─────────────────────┬─────────────────────────────┤
│  Schema Intelligence│   Mapping Engine    │      AI Service             │
│  (Python/FastAPI)   │  (Python/FastAPI)   │   (Python/FastAPI)          │
│  • Auto-detection   │  • Field Mapping    │   • Adapter Generation      │
│  • Version Tracking │  • Transformations  │   • Anomaly Explanation     │
│  • Validation       │  • Suggestions      │   • Insights                │
└─────────┬───────────┘  └─────────┬────────┘       ┬─────────────────────┘
          │                       │                  │
          ▼                       ▼                  ▼
┌──────────────────────┐ ┌─────────────────┐ ┌──────────────────────────┐
│   Qdrant             │ │   Redis         │ │   Qdrant                 │
│   • Embeddings       │ │   • Caching     │ │   • Vector Search        │
│   • Similarity       │ │   • Rate Limit  │ │   • ML Models            │
└──────────────────────┘ └─────────────────┘ └──────────────────────────┘
```

## Core Components

### 1. API Gateway (Rust/Axum)

The main entry point for all client requests.

**Responsibilities:**
- Request routing to appropriate backend services
- Authentication and authorization (JWT, API keys)
- Rate limiting and throttling
- Response caching (Redis)
- Request/Response logging
- CORS handling

**Key Technologies:**
- Rust for performance and safety
- Axum web framework
- Tower middleware stack

### 2. Ingestion Service (Rust/Axum)

High-throughput service for ingesting OpenTelemetry data.

**Responsibilities:**
- Accept OTLP (OpenTelemetry Protocol) data
- Batch and buffer events
- Publish to Kafka topics
- Handle backpressure
- Validate incoming data

**Key Technologies:**
- Rust for performance
- Kafka producer (rdkafka)
- Protocol Buffers for serialization

### 3. Query Service (Rust/Axum)

Handles all read queries from the frontend.

**Responsibilities:**
- Execute ClickHouse SQL queries
- Query Neo4j for graph data
- Aggregate results
- Cache frequently accessed data
- Handle pagination

**Key Technologies:**
- ClickHouse Rust client
- Neo4j Rust client (neo4rs)
- Redis for caching

### 4. AI Service (Python/FastAPI)

Provides AI-powered insights and code generation.

**Responsibilities:**
- Generate adapter code using LLMs
- Explain anomalies using AI
- Provide optimization insights
- Vector similarity search for schemas

**Key Technologies:**
- FastAPI for async API
- Transformers library
- Qdrant for vector storage

### 5. Schema Intelligence Service (Python)

Automatically detects and tracks API schemas.

**Responsibilities:**
- Analyze payloads to detect schemas
- Track schema versions
- Detect schema drift
- Validate payloads against schemas
- Generate schema embeddings for similarity search

**Key Technologies:**
- JSON Schema inference
- Qdrant for embeddings
- Scikit-learn for clustering

### 6. Mapping Engine (Python)

Suggests and applies field mappings between schemas.

**Responsibilities:**
- Suggest field mappings using heuristics
- Calculate mapping confidence
- Apply transformations
- Track mapping history

**Key Technologies:**
- String similarity algorithms
- Rule-based mapping
- Transformation DSL

### 7. Anomaly Detection Service (Python)

Real-time streaming anomaly detection.

**Responsibilities:**
- Monitor metrics streams
- Detect latency spikes
- Detect error rate anomalies
- Detect traffic anomalies
- Generate alerts

**Key Technologies:**
- Apache Flink for streaming
- Statistical anomaly detection
- Kafka Streams

## Data Stores

### ClickHouse

**Purpose:** Time-series event storage

**Tables:**
- `events` - All trace/log/metric events
- `metrics` - Aggregated metrics
- `anomalies` - Detected anomalies
- `schemas` - Detected schemas
- `mappings` - Field mappings
- `services` - Service metadata

**Why ClickHouse:**
- Columnar storage for analytics
- Excellent compression
- Fast aggregations
- TTL support for data retention

### Neo4j

**Purpose:** Graph database for service dependencies

**Nodes:**
- `Service` - Microservices
- `Schema` - API schemas
- `Endpoint` - API endpoints

**Relationships:**
- `(:Service)-[:CALLS]->(:Service)` - Service dependencies
- `(:Service)-[:USES_SCHEMA]->(:Schema)` - Schema usage
- `(:Schema)-[:MAPPED_TO]->(:Schema)` - Schema mappings

**Why Neo4j:**
- Native graph storage
- Cypher query language
- Excellent for relationship queries

### Qdrant

**Purpose:** Vector database for schema embeddings

**Collections:**
- `schema_embeddings` - Schema field vectors
- `anomaly_patterns` - Anomaly pattern vectors

**Why Qdrant:**
- Fast similarity search
- HNSW indexing
- Payload filtering

### Redis

**Purpose:** Caching and rate limiting

**Use Cases:**
- Cache frequently queried data
- Rate limiting counters
- Session storage
- Distributed locks

**Why Redis:**
- In-memory performance
- Rich data structures
- Pub/sub capabilities

### Kafka

**Purpose:** Event streaming backbone

**Topics:**
- `otel.traces` - OpenTelemetry traces
- `otel.logs` - OpenTelemetry logs
- `otel.metrics` - OpenTelemetry metrics
- `anomalies.detected` - Anomaly alerts
- `schemas.detected` - Schema updates

**Why Kafka:**
- High throughput
- Durability
- Replay capability
- Stream processing

## Data Flow

### Ingestion Flow

1. Client SDK sends OTLP data to Ingestion Service
2. Ingestion Service validates and batches data
3. Data is published to appropriate Kafka topic
4. Flink jobs consume from Kafka
5. Flink performs stream processing
6. Processed data written to ClickHouse
7. Anomaly detection runs on streaming data
8. Detected anomalies published to alerts topic

### Query Flow

1. Frontend sends query to API Gateway
2. API Gateway routes to Query Service
3. Query Service checks Redis cache
4. If cache miss, query ClickHouse/Neo4j
5. Results aggregated and formatted
6. Response cached in Redis
7. Results returned to frontend

### Schema Detection Flow

1. New payload received by Ingestion Service
2. Payload forwarded to Schema Intelligence
3. Schema inferred from payload structure
4. Schema compared with existing schemas
5. If new schema, stored in ClickHouse
6. Schema embedding generated and stored in Qdrant
7. Mapping Engine suggests mappings to similar schemas

## Deployment Architecture

### Development (Docker Compose)

All services run as Docker containers with mock data.

### Production (Kubernetes)

```
┌─────────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Ingress   │  │   Ingress   │  │   Ingress   │         │
│  │  Controller │  │  Controller │  │  Controller │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
│         │                │                │                 │
│  ┌──────▼────────────────▼────────────────▼──────┐         │
│  │           API Gateway (Deployment)            │         │
│  │              HPA: 3-10 replicas               │         │
│  └──────┬────────────────┬────────────────┬──────┘         │
│         │                │                │                 │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐         │
│  │   Query     │  │  Ingestion  │  │     AI      │         │
│  │  Service    │  │   Service   │  │   Service   │         │
│  │  HPA: 2-5   │  │  HPA: 5-20  │  │  HPA: 2-5   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              StatefulSets                            │   │
│  ├─────────────┬─────────────┬─────────────┬──────────┤   │
│  │ ClickHouse  │    Neo4j    │   Qdrant    │  Redis   │   │
│  │  3 nodes    │   1 node    │   3 nodes   │ 3 nodes  │   │
│  └─────────────┴─────────────┴─────────────┴──────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Kafka Cluster                           │   │
│  ├─────────────┬─────────────┬─────────────┐           │   │
│  │   Broker 1  │   Broker 2  │   Broker 3  │           │   │
│  └─────────────┴─────────────┴─────────────┘           │   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Flink Cluster                           │   │
│  ├─────────────┬─────────────┐                         │   │
│  │ JobManager  │ TaskManagers│                         │   │
│  └─────────────┴─────────────┘                         │   │
└─────────────────────────────────────────────────────────────┘
```

## Security

### Authentication
- JWT tokens for user authentication
- API keys for service-to-service communication
- OAuth2 for third-party integrations

### Authorization
- Role-based access control (RBAC)
- Resource-level permissions
- Audit logging

### Data Security
- TLS for all network communication
- Encryption at rest for sensitive data
- Secrets management via Kubernetes Secrets

## Monitoring

### Infrastructure Monitoring
- Prometheus for metrics collection
- Grafana for visualization
- Alertmanager for alerts

### Application Monitoring
- OpenTelemetry for distributed tracing
- Structured logging with JSON format
- Error tracking with Sentry

### Self-Monitoring
APIronAI monitors its own health:
- Service health checks
- Database connection pools
- Kafka lag monitoring
- Query performance metrics

## Scalability

### Horizontal Scaling
- All services are stateless and can be scaled horizontally
- Kafka partitions allow parallel processing
- ClickHouse distributed tables for sharding

### Vertical Scaling
- ClickHouse benefits from more RAM for caching
- Neo4j benefits from more RAM for graph caching
- Redis benefits from more RAM for data storage

### Performance Targets
- Ingestion: >1M events/second
- Query latency: <100ms p99
- Graph rendering: 60 FPS with 100+ nodes
- Anomaly detection: <1 second from event to alert

---

*Generated: 2026-03-19*
*Version: 1.0*
