# APIronAI

**Native API Observability & Integration Intelligence Platform**

APIronAI is a distributed API observability and intelligence platform that treats "everything as an event" and "everything as a graph". The platform provides real-time API monitoring, automatic schema detection, intelligent mapping suggestions, anomaly detection, and AI-powered adapter generation.

## 🚀 Key Features

- **Real-time Observability**: Ingest traces, logs, and metrics from OpenTelemetry SDKs, eBPF, and API Gateways
- **Service Dependency Graph**: Interactive Three.js visualization of service relationships
- **Schema Intelligence**: Automatic schema detection and version tracking
- **Mapping Engine**: AI-powered field mapping suggestions between schemas
- **Adapter Generation**: Auto-generate transformation code for schema mismatches
- **Anomaly Detection**: Streaming anomaly detection with AI explanations
- **Time-Travel Debugging**: Replay historical events for root cause analysis
- **Mock-First Development**: Full functionality with `MOCK_DB=true` for local development

## 📊 Performance Metrics

| Metric | Target | Description |
|--------|--------|-------------|
| Ingest Throughput | >1M msgs/sec | Kafka ingestion capacity |
| Pipeline Latency | <50ms | End-to-end processing time |
| Query Performance | <100ms | ClickHouse query p99 |
| Mapping Accuracy | >90% | AI mapping suggestion accuracy |
| Anomaly Detection | <1s | Time to detect anomalies |
| Graph Rendering | 60 FPS | Three.js visualization |

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   SDKs/eBPF/    │────▶│  Ingestion       │────▶│  Kafka          │
│   API Gateways  │     │  Service (Rust)  │     │  Streaming      │
└─────────────────┘     └──────────────────┘     └────────┬────────┘
                                                          │
        ┌─────────────────────────────────────────────────┤
        │                        │                        │
        ▼                        ▼                        ▼
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  ClickHouse     │     │  Query Service   │     │  Anomaly        │
│  (Events)       │◀────│  (Rust)          │     │  Detection      │
└─────────────────┘     └──────────────────┘     └─────────────────┘
        │                        │
        │                        ▼
        │              ┌──────────────────┐
        │              │  API Gateway     │
        │              │  (Rust/Axum)     │
        │              └──────────────────┘
        │                        │
        ▼                        ▼
┌─────────────────┐     ┌──────────────────┐
│  Neo4j          │     │  Frontend        │
│  (Graph)        │     │  (Next.js)       │
└─────────────────┘     └──────────────────┘
        ▲
        │
┌─────────────────┐     ┌──────────────────┐
│  Qdrant         │     │  AI Service      │
│  (Vectors)      │◀────│  (FastAPI)       │
└─────────────────┘     └──────────────────┘
```

## 🛠️ Technology Stack

### Backend
- **Rust (Axum)**: High-performance API services
- **Python (FastAPI)**: AI/ML services
- **ClickHouse**: Time-series event storage
- **Neo4j**: Graph database for dependencies
- **Qdrant**: Vector database for schema embeddings
- **Redis**: Caching and rate limiting
- **Kafka**: Event streaming

### Frontend
- **Next.js 14**: React framework
- **TypeScript**: Type-safe development
- **Three.js**: 3D graph visualization
- **Tailwind CSS**: Styling
- **React Query**: Data fetching

### Infrastructure
- **Docker Compose**: Local development
- **Kubernetes**: Production deployment
- **Helm**: Package management
- **Terraform**: Infrastructure as code

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- Rust 1.70+ (for local development)
- Python 3.10+ (for local development)

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/apiron.git
cd apiron
```

### 2. Start the Infrastructure Stack

```bash
# Start all services (ClickHouse, Neo4j, Qdrant, Redis, Kafka)
docker-compose up -d
```

### 3. Enable Mock Mode (Recommended for Development)

```bash
# Set environment variable
export MOCK_DB=true

# Seed mock data
npm run seed:mock
```

### 4. Start Development Servers

```bash
# Install frontend dependencies
cd apps/frontend
npm install
npm run dev

# Start backend services (in separate terminals)
cd apps/api-gateway
cargo run

cd apps/ai-service
pip install -r requirements.txt
uvicorn main:app --reload
```

### 5. Access the Platform

- **Frontend**: http://localhost:3007
- **API Gateway**: http://localhost:3000
- **Kafka UI**: http://localhost:8080
- **ClickHouse**: http://localhost:8123
- **Neo4j Browser**: http://localhost:7474

## 📚 Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api.md)
- [Roadmap](docs/roadmap.md)

## 🎯 Demo Scenario

See our [demo e-commerce scenario](examples/demo-ecommerce/) for a complete walkthrough of detecting and resolving API integration issues.

### Scenario Overview

1. **Detection**: Anomaly detection identifies latency spike in payment processing
2. **Visualization**: Service graph shows affected dependencies
3. **Root Cause**: Schema intelligence identifies `user_id` vs `id` mismatch
4. **Solution**: Mapping engine suggests field mapping
5. **Fix**: AI generates adapter code
6. **Verification**: Time-travel debugging shows before/after

## 🧪 Testing

```bash
# Run backend tests
cargo test --manifest-path apps/api-gateway/Cargo.toml
pytest services/ai-service/tests

# Run frontend tests
cd apps/frontend
npm run test

# Run integration tests
npm run test:integration

# Run load tests
k6 run tests/load/ingestion-test.js
```

## 📦 Project Structure

```
apiron/
├── apps/                    # Application services
│   ├── api-gateway/        # Rust (Axum) - Main API
│   ├── ingestion-service/  # Rust - OTel ingestion
│   ├── query-service/      # Rust - ClickHouse queries
│   ├── ai-service/         # Python (FastAPI) - AI/ML
│   └── frontend/           # Next.js 14 - UI
├── services/                # Backend services
│   ├── schema-intelligence/ # Python - Schema detection
│   ├── anomaly-detection/  # Python - Streaming detection
│   ├── mapping-engine/     # Python - Field mapping
│   └── adapter-generator/  # Python - Code generation
├── infrastructure/          # Deployment configs
│   ├── k8s/                # Kubernetes manifests
│   ├── terraform/          # Terraform configs
│   └── helm/               # Helm charts
├── streaming/               # Kafka & Flink
│   ├── kafka-topics/       # Topic definitions
│   ├── flink-jobs/         # Streaming jobs
│   └── schemas/            # Avro/Protobuf schemas
├── sdk/                     # Client SDKs
│   ├── js/                 # JavaScript SDK
│   ├── python/             # Python SDK
│   └── go/                 # Go SDK
├── examples/                # Demo scenarios
│   ├── broken-api-system/  # Broken API demo
│   └── demo-ecommerce/     # E-commerce demo
├── tests/                   # Test suites
│   ├── load/               # k6 load tests
│   ├── integration/        # Integration tests
│   └── chaos/              # Chaos engineering
└── docs/                    # Documentation
```

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MOCK_DB` | `false` | Enable mock database mode |
| `DATABASE_URL` | - | ClickHouse connection string |
| `NEO4J_URI` | - | Neo4j connection string |
| `REDIS_URL` | - | Redis connection string |
| `QDRANT_URL` | - | Qdrant connection string |
| `KAFKA_BROKERS` | - | Kafka broker addresses |

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines for more details.

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ using Rust, Python, and TypeScript**
