# Update Specifications: APIronAI - Native API Observability & Integration Intelligence Platform

## Overview

APIronAI is a distributed API observability and intelligence platform that treats "everything as an event" and "everything as a graph". The platform provides real-time API monitoring, automatic schema detection, intelligent mapping suggestions, anomaly detection, and AI-powered adapter generation.

Built on industry-standard technologies (OpenTelemetry, ClickHouse, Kafka, Flink, Neo4j), the system ingests traces/logs/metrics from SDKs, eBPF, and API Gateways, processes them through streaming pipelines, and provides actionable insights through an interactive frontend with real-time graph visualization.

**Key Differentiators:**
- Auto API mapping using AI/ML
- Real-time service dependency graph
- Streaming anomaly detection
- Auto-generated adapters for schema mismatches
- Time-travel debugging
- Mock-first development (MOCK_DB=true)

---

## New Features to Add

### 1. API Endpoints

#### Ingestion Service (Rust/Axum)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/traces` | Ingest OpenTelemetry traces |
| POST | `/v1/logs` | Ingest structured logs |
| POST | `/v1/metrics` | Ingest metrics data |
| GET | `/health` | Health check endpoint |

#### Query Service (Rust/Axum)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/v1/events` | Query events with filters |
| GET | `/v1/traces/:trace_id` | Get trace by ID |
| GET | `/v1/services` | List all services |
| GET | `/v1/services/:id/dependencies` | Get service dependencies |
| GET | `/v1/anomalies` | List detected anomalies |
| POST | `/v1/query` | Advanced query (ClickHouse SQL) |

#### Schema Intelligence Service (Python/FastAPI)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/schema/detect` | Auto-detect schema from payload |
| GET | `/v1/schema/:id` | Get schema by ID |
| GET | `/v1/schema/:id/versions` | Get schema version history |
| POST | `/v1/schema/validate` | Validate payload against schema |

#### Mapping Engine (Python/FastAPI)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/mapping/suggest` | Suggest field mappings between schemas |
| POST | `/v1/mapping/apply` | Apply mapping transformation |
| GET | `/v1/mapping/history` | Get mapping history |

#### AI Service (Python/FastAPI)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/ai/generate-adapter` | Generate adapter code for schema transformation |
| POST | `/v1/ai/explain-anomaly` | Get AI explanation for detected anomaly |
| POST | `/v1/ai/insights` | Get AI-powered insights for service |

#### Graph Service (Neo4j Wrapper)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/v1/graph/services` | Get service dependency graph |
| GET | `/v1/graph/schemas` | Get schema relationship graph |
| POST | `/v1/graph/query` | Execute Cypher query |

### 2. Database Schema

#### ClickHouse - Events Table
```sql
CREATE TABLE IF NOT EXISTS events (
    timestamp DateTime64(3) DEFAULT now64(3),
    trace_id String,
    span_id String,
    service_from String,
    service_to String,
    endpoint String,
    method LowCardinality(String),
    latency_ms UInt32,
    status_code UInt16,
    error_message Nullable(String),
    payload JSON,
    tags Map(String, String),
    resource_attrs Map(String, String)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (timestamp, service_from, service_to)
TTL timestamp + INTERVAL 30 DAY;

CREATE INDEX idx_trace_id ON events (trace_id) TYPE minmax;
CREATE INDEX idx_service_from ON events (service_from) TYPE set(100);
CREATE INDEX idx_service_to ON events (service_to) TYPE set(100);
```

#### ClickHouse - Metrics Table
```sql
CREATE TABLE IF NOT EXISTS metrics (
    timestamp DateTime64(3) DEFAULT now64(3),
    metric_name LowCardinality(String),
    service String,
    value Float64,
    tags Map(String, String),
    type LowCardinality(String)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (timestamp, metric_name, service);
```

#### ClickHouse - Anomalies Table
```sql
CREATE TABLE IF NOT EXISTS anomalies (
    id UUID DEFAULT generateUUIDv4(),
    timestamp DateTime64(3) DEFAULT now64(3),
    anomaly_type LowCardinality(String),
    service String,
    endpoint Nullable(String),
    severity LowCardinality(String),
    description String,
    metrics JSON,
    detected_at DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
ORDER BY (timestamp, service, anomaly_type);
```

#### Neo4j - Graph Schema
```cypher
// Service nodes
CREATE CONSTRAINT service_id IF NOT EXISTS FOR (s:Service) REQUIRE s.id IS UNIQUE;

// Schema nodes
CREATE CONSTRAINT schema_id IF NOT EXISTS FOR (s:Schema) REQUIRE s.id IS UNIQUE;

// Relationships
// (Service)-[:CALLS {latency_avg, call_count}]->(Service)
// (Service)-[:USES_SCHEMA]->(Schema)
// (Schema)-[:MAPPED_TO {confidence, mapping}]->(Schema)
// (Schema)-[:VERSION_OF]->(Schema)
```

#### Qdrant - Schema Embeddings
```python
# Collection configuration
{
    "vector_size": 768,
    "distance": "Cosine",
    "hnsw_config": {
        "m": 16,
        "ef_construct": 100
    }
}

# Point payload structure
{
    "schema_id": "uuid",
    "endpoint": "/users",
    "service": "user-service",
    "fields": ["user_id", "email", "name"],
    "embedding": [0.1, 0.2, ...]
}
```

#### Redis - Cache Keys
```
cache:trace:{trace_id}           # TTL: 1h
cache:service:{service_id}       # TTL: 5m
cache:schema:{schema_id}         # TTL: 1h
cache:mapping:{source}:{target}  # TTL: 24h
rate_limit:{ip}                  # TTL: 1m
```

### 3. UI Components

#### Core Layout Components
| Component | Path | Description |
|-----------|------|-------------|
| `Layout.tsx` | `/components/layout/` | Main app layout with sidebar |
| `Sidebar.tsx` | `/components/layout/` | Navigation sidebar |
| `Header.tsx` | `/components/layout/` | Top header with search |
| `ServiceSelector.tsx` | `/components/common/` | Service dropdown selector |
| `TimeRangePicker.tsx` | `/components/common/` | Time range selection |

#### Dashboard Components
| Component | Path | Description |
|-----------|------|-------------|
| `Dashboard.tsx` | `/app/dashboard/` | Main dashboard page |
| `MetricsOverview.tsx` | `/components/dashboard/` | Key metrics cards |
| `ServiceHealthMap.tsx` | `/components/dashboard/` | Service health heatmap |
| `AnomalyAlerts.tsx` | `/components/dashboard/` | Recent anomaly alerts |
| `TrafficChart.tsx` | `/components/dashboard/` | Traffic over time chart |

#### Graph Visualization Components
| Component | Path | Description |
|-----------|------|-------------|
| `ServiceGraph.tsx` | `/components/graph/` | Three.js service graph |
| `GraphNode.tsx` | `/components/graph/` | Individual graph node |
| `GraphEdge.tsx` | `/components/graph/` | Connection edge |
| `GraphControls.tsx` | `/components/graph/` | Zoom/pan controls |
| `NodeDetailPanel.tsx` | `/components/graph/` | Selected node details |

#### Trace Explorer Components
| Component | Path | Description |
|-----------|------|-------------|
| `TraceExplorer.tsx` | `/app/traces/` | Trace list page |
| `TraceList.tsx` | `/components/traces/` | Trace table |
| `TraceDetail.tsx` | `/components/traces/` | Single trace waterfall view |
| `TraceSpan.tsx` | `/components/traces/` | Individual span component |
| `TraceFilters.tsx` | `/components/traces/` | Filter controls |

#### Schema Intelligence Components
| Component | Path | Description |
|-----------|------|-------------|
| `SchemaExplorer.tsx` | `/app/schemas/` | Schema management page |
| `SchemaList.tsx` | `/components/schema/` | Schema table |
| `SchemaDetail.tsx` | `/components/schema/` | Schema detail view |
| `SchemaDiff.tsx` | `/components/schema/` | Schema version comparison |
| `SchemaValidator.tsx` | `/components/schema/` | Payload validator |

#### Mapping Engine Components
| Component | Path | Description |
|-----------|------|-------------|
| `MappingStudio.tsx` | `/app/mapping/` | Visual mapping editor |
| `MappingSuggestions.tsx` | `/components/mapping/` | AI-suggested mappings |
| `MappingEditor.tsx` | `/components/mapping/` | Manual mapping editor |
| `MappingPreview.tsx` | `/components/mapping/` | Transformation preview |

#### AI Assistant Components
| Component | Path | Description |
|-----------|------|-------------|
| `AIAssistant.tsx` | `/components/ai/` | AI chat interface |
| `AdapterGenerator.tsx` | `/components/ai/` | Adapter code generator |
| `InsightCard.tsx` | `/components/ai/` | AI insight display |
| `AnomalyExplanation.tsx` | `/components/ai/` | Anomaly AI explanation |

#### Settings & Configuration
| Component | Path | Description |
|-----------|------|-------------|
| `Settings.tsx` | `/app/settings/` | Settings page |
| `MockConfig.tsx` | `/components/settings/` | Mock DB configuration |
| `DataSourceConfig.tsx` | `/components/settings/` | Data source setup |

### 4. TypeScript Types

```typescript
// Core Event Types
interface Event {
  id: string;
  timestamp: Date;
  traceId: string;
  spanId: string;
  serviceFrom: string;
  serviceTo: string;
  endpoint: string;
  method: HttpMethod;
  latencyMs: number;
  statusCode: number;
  errorMessage?: string;
  payload: Record<string, unknown>;
  tags: Map<string, string>;
  resourceAttrs: Map<string, string>;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

// Service Types
interface Service {
  id: string;
  name: string;
  version?: string;
  environment: Environment;
  status: ServiceStatus;
  healthScore: number;
  dependencies: ServiceDependency[];
  schemas: Schema[];
  metrics: ServiceMetrics;
}

type Environment = 'production' | 'staging' | 'development';
type ServiceStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

interface ServiceDependency {
  targetServiceId: string;
  callCount: number;
  latencyAvg: number;
  latencyP95: number;
  latencyP99: number;
  errorRate: number;
}

interface ServiceMetrics {
  requestsPerSecond: number;
  avgLatency: number;
  p95Latency: number;
  p99Latency: number;
  errorRate: number;
  uptime: number;
}

// Schema Types
interface Schema {
  id: string;
  serviceId: string;
  endpoint: string;
  method: HttpMethod;
  fields: SchemaField[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
  confidence: number;
}

interface SchemaField {
  name: string;
  type: FieldType;
  required: boolean;
  nullable: boolean;
  description?: string;
  example?: unknown;
  nested?: SchemaField[];
}

type FieldType = 'string' | 'number' | 'boolean' | 'array' | 'object' | 'datetime' | 'uuid';

// Mapping Types
interface Mapping {
  id: string;
  sourceSchemaId: string;
  targetSchemaId: string;
  fieldMappings: FieldMapping[];
  confidence: number;
  createdAt: Date;
  createdBy: 'ai' | 'manual';
}

interface FieldMapping {
  sourceField: string;
  targetField: string;
  transformation?: Transformation;
  confidence: number;
}

type Transformation = 
  | { type: 'direct' }
  | { type: 'concat'; fields: string[] }
  | { type: 'split'; delimiter: string }
  | { type: 'format'; format: string }
  | { type: 'custom'; code: string };

// Anomaly Types
interface Anomaly {
  id: string;
  timestamp: Date;
  anomalyType: AnomalyType;
  serviceId: string;
  endpoint?: string;
  severity: Severity;
  description: string;
  metrics: AnomalyMetrics;
  detectedAt: Date;
  acknowledged: boolean;
  resolved: boolean;
}

type AnomalyType = 'latency_spike' | 'error_spike' | 'traffic_anomaly' | 'schema_mismatch' | 'dependency_failure';
type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

interface AnomalyMetrics {
  currentValue: number;
  baselineValue: number;
  deviation: number;
  affectedRequests: number;
}

// AI Types
interface AdapterGenerationRequest {
  sourceSchema: Schema;
  targetSchema: Schema;
  language: 'typescript' | 'python' | 'go' | 'rust';
  includeTests: boolean;
}

interface AdapterGenerationResponse {
  code: string;
  language: string;
  tests?: string;
  explanation: string;
}

interface AIInsight {
  id: string;
  type: 'recommendation' | 'warning' | 'optimization';
  title: string;
  description: string;
  affectedServices: string[];
  confidence: number;
  suggestedAction?: string;
}

// Graph Types
interface GraphNode {
  id: string;
  type: 'service' | 'schema' | 'endpoint';
  label: string;
  status: ServiceStatus;
  metrics: NodeMetrics;
  position?: { x: number; y: number; z: number };
}

interface NodeMetrics {
  requestsPerSecond?: number;
  latency?: number;
  errorRate?: number;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'calls' | 'uses_schema' | 'mapped_to';
  metrics: EdgeMetrics;
}

interface EdgeMetrics {
  callCount: number;
  latencyAvg: number;
  errorRate: number;
}

// Query Types
interface EventQuery {
  timeRange: TimeRange;
  services?: string[];
  endpoints?: string[];
  methods?: HttpMethod[];
  statusCodes?: number[];
  minLatency?: number;
  maxLatency?: number;
  traceId?: string;
  limit: number;
  offset: number;
}

interface TimeRange {
  start: Date;
  end: Date;
}

// Mock DB Types
interface MockConfig {
  enabled: boolean;
  seedData: SeedData;
  mockUser?: MockUser;
}

interface SeedData {
  services: Service[];
  events: Event[];
  schemas: Schema[];
  anomalies: Anomaly[];
}

interface MockUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer';
}

// API Response Types
interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    pageSize: number;
  };
  error?: ApiError;
}

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}
```

---

## Requirements

### Mock Implementation (CRITICAL)

- **MOCK_DB=true**: All features must work with mock database
  - Mock ClickHouse with in-memory event storage
  - Mock Neo4j with in-memory graph
  - Mock Qdrant with in-memory vector search
  - Mock Redis with in-memory cache
  - Mock Kafka with in-memory message queue

- **Mock Auth**: Must use mock user profile from localStorage
  - No external auth providers required
  - User profile stored in localStorage
  - Role-based access control (admin/viewer)

- **Mock Data**: Seed script should create realistic sample data
  - 10+ services with dependencies
  - 1000+ events with realistic patterns
  - 20+ schemas with version history
  - 5+ anomalies (latency spikes, errors, schema mismatches)
  - Pre-computed mappings with confidence scores

- **No Production Changes**: Do not modify production configurations
  - All mock data isolated to development environment
  - Environment variables control mock vs. real backends
  - Docker Compose for local development stack

### Testing Requirements

- **API Tests**: Test all new endpoints with mock DB
  - Ingestion endpoints (traces, logs, metrics)
  - Query endpoints (events, traces, services)
  - Schema intelligence endpoints
  - Mapping engine endpoints
  - AI service endpoints

- **Component Tests**: Test all new/modified components
  - Dashboard components
  - Graph visualization components
  - Trace explorer components
  - Schema/mapping components
  - AI assistant components

- **Integration Tests**: Test full user flows
  - End-to-end ingestion → query → visualization
  - Schema detection → mapping suggestion → adapter generation
  - Anomaly detection → alert → explanation

- **Coverage**: Minimum 70% for new functionality
  - Backend services (Rust, Python)
  - Frontend components (React, TypeScript)
  - Integration tests

---

## Acceptance Criteria

### Backend/API

- [ ] All endpoints implemented and documented
- [ ] Proper authentication/authorization (mock auth supported)
- [ ] All endpoints tested with mock DB
- [ ] API tests pass (minimum 70% coverage)
- [ ] OpenTelemetry integration working
- [ ] Kafka streaming functional (mock and real)
- [ ] ClickHouse queries optimized (<100ms for standard queries)
- [ ] Neo4j graph queries working
- [ ] Qdrant vector search functional

### Frontend

- [ ] UI components integrated with backend
- [ ] Works with mock auth (MOCK_DB=true)
- [ ] Proper error handling and loading states
- [ ] Real-time updates via WebSocket/SSE
- [ ] Service graph visualization (Three.js)
- [ ] Trace waterfall visualization
- [ ] Schema explorer functional
- [ ] Mapping studio functional
- [ ] AI assistant chat interface
- [ ] Responsive design

### Code Quality

- [ ] TypeScript strict mode enabled
- [ ] No console errors in production
- [ ] Test coverage > 70% for new code
- [ ] ESLint/Prettier configured
- [ ] Rust clippy warnings resolved
- [ ] Python type hints and mypy passing
- [ ] Docker Compose for local development
- [ ] Helm charts for Kubernetes deployment
- [ ] Terraform for infrastructure

### Performance

- [ ] Ingestion throughput: >100K events/sec (mock), >1M events/sec (production)
- [ ] Query latency: <100ms for standard queries
- [ ] Graph rendering: 60 FPS with 100+ nodes
- [ ] Time-travel debugging: <1s seek time

---

## Verification Steps

### 1. Local Development Setup
```bash
# Clone repository
cd apiron

# Start mock stack
docker-compose up -d

# Seed mock data
npm run seed:mock

# Start development servers
npm run dev
```

### 2. Verify Mock DB Mode
```bash
# Set environment
export MOCK_DB=true

# Verify mock endpoints respond
curl http://localhost:3000/api/v1/services

# Verify mock data exists
curl http://localhost:3000/api/v1/events?limit=10
```

### 3. Verify Ingestion Pipeline
```bash
# Send test trace
curl -X POST http://localhost:3001/v1/traces \
  -H "Content-Type: application/json" \
  -d @examples/test-trace.json

# Verify trace appears in query
curl http://localhost:3000/api/v1/traces/:trace_id
```

### 4. Verify Graph Visualization
- Navigate to `/graph`
- Verify service nodes render
- Verify edges show dependencies
- Verify node click shows details
- Verify zoom/pan works

### 5. Verify Schema Intelligence
- Navigate to `/schemas`
- Verify schema list populates
- Click schema to view details
- Verify version history shows

### 6. Verify Mapping Engine
- Navigate to `/mapping`
- Select source and target schemas
- Verify AI suggestions appear
- Apply mapping and verify preview

### 7. Verify AI Assistant
- Navigate to `/ai`
- Request adapter generation
- Verify code output
- Request anomaly explanation
- Verify insight quality

### 8. Verify Anomaly Detection
- Navigate to `/anomalies`
- Verify anomaly list populates
- Click anomaly to view details
- Verify AI explanation works

### 9. Run Test Suite
```bash
# Backend tests
cargo test --manifest-path apps/api-gateway/Cargo.toml
pytest services/ai-service/tests

# Frontend tests
npm run test

# Integration tests
npm run test:integration
```

### 10. Load Testing
```bash
# Run k6 load test
k6 run tests/load/ingestion-test.js

# Verify metrics
# - Throughput > 100K events/sec (mock)
# - Latency p99 < 100ms
```

---

## Important Notes

- **DO NOT** modify production configurations without explicit environment variable control
- **DO NOT** break existing functionality - maintain backward compatibility
- **DO** ensure all features work with MOCK_DB=true
- **DO** implement mocks if not present in the codebase
- **DO** implement tests if not present
- **DO** document all API endpoints in OpenAPI/Swagger format
- **DO** include realistic sample data in seed scripts
- **DO** optimize ClickHouse queries for time-series data
- **DO** use OpenTelemetry semantic conventions
- **DO** follow Rust and Python best practices

---

## Project Structure

```
apiron/
├── apps/
│   ├── api-gateway/          # Rust (Axum) - Main API
│   ├── ingestion-service/    # Rust - OTel ingestion
│   ├── query-service/        # Rust - ClickHouse queries
│   ├── ai-service/           # Python (FastAPI) - AI/ML
│   └── frontend/             # Next.js 14 - UI
├── services/
│   ├── schema-intelligence/  # Python - Schema detection
│   ├── anomaly-detection/    # Python - Streaming anomaly detection
│   ├── mapping-engine/       # Python - Field mapping
│   └── adapter-generator/    # Python - Code generation
├── infrastructure/
│   ├── k8s/                  # Kubernetes manifests
│   ├── terraform/            # Terraform configs
│   └── helm/                 # Helm charts
├── streaming/
│   ├── kafka-topics/         # Kafka topic definitions
│   ├── flink-jobs/           # Flink streaming jobs
│   └── schemas/              # Avro/Protobuf schemas
├── sdk/
│   ├── js/                   # JavaScript SDK
│   ├── python/               # Python SDK
│   └── go/                   # Go SDK
├── examples/
│   ├── broken-api-system/    # Demo broken API scenario
│   └── demo-ecommerce/       # E-commerce demo
├── tests/
│   ├── load/                 # k6 load tests
│   ├── integration/          # Integration tests
│   └── chaos/                # Chaos engineering tests
├── docs/
│   ├── architecture.md       # Architecture documentation
│   ├── api.md                # API documentation
│   └── roadmap.md            # Product roadmap
└── README.md                 # Main documentation
```

---

## Demo Scenario (Key for Recruiters)

### E-commerce API Failure Scenario

**Setup:**
- Payment service calling User service
- Schema mismatch: `user_id` vs `id`
- Latency spike in payment processing

**Platform Demonstrates:**
1. **Detection**: Anomaly detection identifies latency spike
2. **Visualization**: Service graph shows affected dependencies
3. **Root Cause**: Schema intelligence identifies mismatch
4. **Solution**: Mapping engine suggests field mapping
5. **Fix**: AI generates adapter code
6. **Verification**: Time-travel debugging shows before/after

**Include in `/examples/demo-ecommerce/`:**
- Docker Compose with all services
- Pre-seeded data with the failure scenario
- Step-by-step walkthrough script
- Expected outputs and screenshots

---

## Metrics to Display (in README)

| Metric | Target | Description |
|--------|--------|-------------|
| Ingest Throughput | >1M msgs/sec | Kafka ingestion capacity |
| Pipeline Latency | <50ms | End-to-end processing time |
| Query Performance | <100ms | ClickHouse query p99 |
| Mapping Accuracy | >90% | AI mapping suggestion accuracy |
| Anomaly Detection | <1s | Time to detect anomalies |
| Graph Rendering | 60 FPS | Three.js visualization |

---

## Questions for User

No critical questions blocking implementation. The requirements are comprehensive and allow for reasonable technical decisions during implementation.

---

## Additional Recommendations (Optional Enhancements)

Consider adding these differentiators:

1. **CLI Tool** (`apiron-cli`)
   - `kubectl`-style interface
   - Commands: `get services`, `describe trace`, `query events`
   - Installable via Homebrew, npm, pip

2. **VSCode Extension**
   - Inline trace visualization
   - Schema validation
   - Quick adapter generation

3. **Postman Integration**
   - Import collections
   - Auto-generate monitors
   - Sync with APIronAI schemas

4. **Slack/Discord Bot**
   - Anomaly alerts
   - Query results
   - Service health summaries

5. **Grafana Plugin**
   - Custom data source
   - Pre-built dashboards
   - ClickHouse queries

---

## Timeline Estimate

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| Phase 1: Core Infrastructure | 2 weeks | Project setup, Docker Compose, Mock DB |
| Phase 2: Ingestion Pipeline | 2 weeks | OTel ingestion, Kafka, ClickHouse |
| Phase 3: Query Service | 1 week | API endpoints, ClickHouse integration |
| Phase 4: Frontend Core | 2 weeks | Dashboard, basic components |
| Phase 5: Graph Visualization | 2 weeks | Three.js service graph |
| Phase 6: Schema Intelligence | 2 weeks | Schema detection, validation |
| Phase 7: Mapping Engine | 2 weeks | AI suggestions, mapping editor |
| Phase 8: AI Services | 2 weeks | Adapter generation, insights |
| Phase 9: Anomaly Detection | 2 weeks | Streaming detection, alerts |
| Phase 10: Testing & Polish | 2 weeks | Tests, documentation, demo |

**Total: ~19 weeks** (can be parallelized with multiple developers)

---

*Generated: 2026-03-19*
*Project: APIronAI*
*Version: 1.0*
