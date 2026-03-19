# API Documentation

Complete API reference for APIronAI services.

## Base URLs

| Service | URL | Description |
|---------|-----|-------------|
| API Gateway | http://localhost:3000 | Main API entry point |
| Ingestion Service | http://localhost:3001 | OTel traces/logs/metrics ingestion |
| Query Service | http://localhost:3002 | ClickHouse queries |
| AI Service | http://localhost:3003 | AI-powered insights |
| Schema Intelligence | http://localhost:3004 | Schema detection |
| Mapping Engine | http://localhost:3005 | Field mapping |
| Anomaly Detection | http://localhost:3006 | Anomaly alerts |

---

## API Gateway Endpoints

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-03-19T10:00:00.000Z"
}
```

### Get Services

```http
GET /api/v1/services
```

**Response:**
```json
{
  "data": [
    {
      "id": "svc-1",
      "name": "api-gateway",
      "version": "1.0.0",
      "environment": "production",
      "status": "healthy",
      "health_score": 98.0,
      "dependencies": [],
      "metrics": {
        "requests_per_second": 2500,
        "avg_latency": 52,
        "p95_latency": 130,
        "p99_latency": 270,
        "error_rate": 0.025,
        "uptime": 99.95
      }
    }
  ]
}
```

### Get Service by ID

```http
GET /api/v1/services/:id
```

### Get Service Dependencies

```http
GET /api/v1/services/:id/dependencies
```

### Get Events

```http
GET /api/v1/events?limit=100&offset=0&service_from=svc-1&method=GET
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| limit | number | Number of results (default: 100) |
| offset | number | Pagination offset |
| service_from | string | Filter by source service |
| service_to | string | Filter by target service |
| endpoint | string | Filter by endpoint |
| method | string | Filter by HTTP method |
| trace_id | string | Filter by trace ID |
| min_latency | number | Minimum latency filter |
| max_latency | number | Maximum latency filter |

**Response:**
```json
{
  "data": [
    {
      "id": "evt-001",
      "timestamp": "2026-03-19T10:00:00.000Z",
      "trace_id": "550e8400-e29b-41d4-a716-446655440001",
      "span_id": "550e8400-e29b-41d4-a716-446655440002",
      "service_from": "api-gateway",
      "service_to": "user-service",
      "endpoint": "/api/v1/users",
      "method": "GET",
      "latency_ms": 45,
      "status_code": 200,
      "payload": {},
      "tags": {},
      "resource_attrs": {}
    }
  ],
  "meta": {
    "total": 1000,
    "page": 1,
    "page_size": 100
  }
}
```

### Get Trace by ID

```http
GET /api/v1/traces/:trace_id
```

### Get Anomalies

```http
GET /api/v1/anomalies
```

**Response:**
```json
[
  {
    "id": "anomaly-001",
    "timestamp": "2026-03-19T10:00:00.000Z",
    "anomaly_type": "latency_spike",
    "service_id": "svc-3",
    "endpoint": "/api/v1/payments",
    "severity": "high",
    "description": "Payment service experiencing elevated latency",
    "metrics": {
      "current_value": 520,
      "baseline_value": 250,
      "deviation": 108,
      "affected_requests": 150
    },
    "detected_at": "2026-03-19T10:00:00.000Z",
    "acknowledged": false,
    "resolved": false
  }
]
```

### Get Service Graph

```http
GET /api/v1/graph/services
```

**Response:**
```json
{
  "data": {
    "nodes": [
      {
        "id": "svc-1",
        "type": "service",
        "label": "api-gateway",
        "status": "healthy",
        "metrics": {
          "requests_per_second": 2500,
          "latency": 52,
          "error_rate": 0.025
        }
      }
    ],
    "edges": [
      {
        "id": "svc-1-svc-2",
        "source": "svc-1",
        "target": "svc-2",
        "type": "calls",
        "metrics": {
          "call_count": 1500,
          "latency_avg": 45,
          "error_rate": 0.02
        }
      }
    ]
  }
}
```

---

## Ingestion Service Endpoints

### Ingest Traces

```http
POST /v1/traces
Content-Type: application/json

{
  "traces": [
    {
      "trace_id": "550e8400-e29b-41d4-a716-446655440001",
      "span_id": "550e8400-e29b-41d4-a716-446655440002",
      "service_from": "api-gateway",
      "service_to": "user-service",
      "endpoint": "/api/v1/users",
      "method": "GET",
      "latency_ms": 45,
      "status_code": 200,
      "timestamp": "2026-03-19T10:00:00.000Z",
      "payload": {},
      "tags": {},
      "resource_attrs": {}
    }
  ]
}
```

**Response:**
```json
{
  "status": "success",
  "ingested": 1
}
```

### Ingest Logs

```http
POST /v1/logs
Content-Type: application/json

{
  "logs": [
    {
      "timestamp": "2026-03-19T10:00:00.000Z",
      "service": "user-service",
      "level": "error",
      "message": "Database connection failed",
      "attributes": {}
    }
  ]
}
```

### Ingest Metrics

```http
POST /v1/metrics
Content-Type: application/json

{
  "metrics": [
    {
      "timestamp": "2026-03-19T10:00:00.000Z",
      "service": "user-service",
      "name": "cpu_usage",
      "value": 75.5,
      "tags": {},
      "type": "gauge"
    }
  ]
}
```

---

## Schema Intelligence Endpoints

### Detect Schema

```http
POST /v1/schema/detect
Content-Type: application/json

{
  "payload": {
    "user_id": "123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "endpoint": "/api/v1/users",
  "method": "POST",
  "service_id": "svc-2"
}
```

**Response:**
```json
{
  "schema_id": "schema-001",
  "fields": [
    {
      "name": "user_id",
      "type": "string",
      "required": true,
      "nullable": false
    },
    {
      "name": "email",
      "type": "string",
      "required": true,
      "nullable": false
    },
    {
      "name": "name",
      "type": "string",
      "required": false,
      "nullable": true
    }
  ],
  "confidence": 0.95,
  "version": 1
}
```

### Get Schema

```http
GET /v1/schema/:id
```

### Get Schema Versions

```http
GET /v1/schema/:id/versions
```

### Validate Schema

```http
POST /v1/schema/validate
Content-Type: application/json

{
  "payload": {
    "user_id": "123",
    "email": "user@example.com"
  },
  "schema_id": "schema-001"
}
```

**Response:**
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

---

## Mapping Engine Endpoints

### Suggest Mapping

```http
POST /v1/mapping/suggest
Content-Type: application/json

{
  "source_schema_id": "schema-001",
  "target_schema_id": "schema-002"
}
```

**Response:**
```json
{
  "mapping_id": "mapping-001",
  "source_schema_id": "schema-001",
  "target_schema_id": "schema-002",
  "field_mappings": [
    {
      "source_field": "user_id",
      "target_field": "id",
      "transformation": {
        "type": "direct"
      },
      "confidence": 0.85
    }
  ],
  "overall_confidence": 0.85
}
```

### Apply Mapping

```http
POST /v1/mapping/apply
Content-Type: application/json

{
  "mapping_id": "mapping-001",
  "payload": {
    "user_id": "123",
    "email": "user@example.com"
  }
}
```

**Response:**
```json
{
  "transformed": {
    "id": "123",
    "email": "user@example.com"
  },
  "mapping_applied": "mapping-001"
}
```

### Get Mapping History

```http
GET /v1/mapping/history
```

---

## AI Service Endpoints

### Generate Adapter

```http
POST /v1/ai/generate-adapter
Content-Type: application/json

{
  "source_schema": {
    "fields": [
      {"name": "user_id", "type": "string"}
    ]
  },
  "target_schema": {
    "fields": [
      {"name": "id", "type": "string"}
    ]
  },
  "language": "typescript",
  "include_tests": true
}
```

**Response:**
```json
{
  "code": "export function adapt(source: Source): Target {\n  return {\n    id: source.user_id\n  };\n}",
  "language": "typescript",
  "tests": "import { adapt } from './adapter';\n\ntest('adapt', () => {\n  expect(adapt({ user_id: '123' })).toEqual({ id: '123' });\n});",
  "explanation": "Generated adapter maps user_id to id with direct transformation"
}
```

### Explain Anomaly

```http
POST /v1/ai/explain-anomaly
Content-Type: application/json

{
  "anomaly_id": "anomaly-001",
  "anomaly_type": "latency_spike",
  "service_id": "svc-3",
  "metrics": {
    "current_value": 520,
    "baseline_value": 250,
    "deviation": 108
  }
}
```

**Response:**
```json
{
  "explanation": "Service svc-3 is experiencing elevated latency. Current p99 latency is 520ms, which is 108% above the baseline of 250ms.",
  "root_cause": "Possible causes include: database query slowdown, external API dependency latency, resource contention, or network issues.",
  "recommended_actions": [
    "Check database query performance and add indexes if needed",
    "Review recent deployments for performance regressions",
    "Monitor external API dependencies",
    "Check CPU and memory utilization"
  ],
  "confidence": 0.85
}
```

### Get Insights

```http
POST /v1/ai/insights
Content-Type: application/json

{
  "service_ids": ["svc-1", "svc-2", "svc-3"],
  "time_range": {
    "start": "2026-03-18T00:00:00.000Z",
    "end": "2026-03-19T23:59:59.000Z"
  }
}
```

**Response:**
```json
{
  "insights": [
    {
      "id": "insight-001",
      "type": "optimization",
      "title": "Optimize database queries in user-service",
      "description": "Analysis shows that 40% of latency is due to unoptimized database queries.",
      "affected_services": ["svc-2"],
      "confidence": 0.88,
      "suggested_action": "Add composite index on (user_id, created_at) fields"
    }
  ]
}
```

---

## Anomaly Detection Endpoints

### Get Anomalies

```http
GET /v1/anomalies?service_id=svc-3&severity=high&acknowledged=false&limit=100
```

### Get Anomaly by ID

```http
GET /v1/anomalies/:anomaly_id
```

### Acknowledge Anomaly

```http
POST /v1/anomalies/:anomaly_id/acknowledge
```

### Resolve Anomaly

```http
POST /v1/anomalies/:anomaly_id/resolve
```

### Detect Anomaly (Test Endpoint)

```http
POST /v1/anomalies/detect?service_id=svc-1&metric_name=latency&current_value=500&baseline_value=200
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request

```json
{
  "code": "INVALID_REQUEST",
  "message": "Invalid request parameters",
  "details": {
    "field": ["is required", "must be a string"]
  }
}
```

### 404 Not Found

```json
{
  "code": "NOT_FOUND",
  "message": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "code": "INTERNAL_ERROR",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

API requests are rate limited to:
- 1000 requests per minute for authenticated users
- 100 requests per minute for unauthenticated users

Rate limit headers are included in all responses:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1647684000
```

---

*Generated: 2026-03-19*
*Version: 1.0*
