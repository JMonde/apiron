-- ClickHouse initialization script for APIronAI

-- Events table for traces, logs, and metrics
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

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_trace_id ON events (trace_id) TYPE minmax;
CREATE INDEX IF NOT EXISTS idx_service_from ON events (service_from) TYPE set(100);
CREATE INDEX IF NOT EXISTS idx_service_to ON events (service_to) TYPE set(100);
CREATE INDEX IF NOT EXISTS idx_endpoint ON events (endpoint) TYPE set(100);
CREATE INDEX IF NOT EXISTS idx_timestamp ON events (timestamp) TYPE minmax;

-- Metrics table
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

-- Anomalies table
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

-- Schemas table
CREATE TABLE IF NOT EXISTS schemas (
    id UUID DEFAULT generateUUIDv4(),
    service_id String,
    endpoint String,
    method LowCardinality(String),
    fields String, -- JSON array of SchemaField
    version UInt32,
    created_at DateTime64(3) DEFAULT now64(3),
    updated_at DateTime64(3) DEFAULT now64(3),
    confidence Float32
) ENGINE = MergeTree()
ORDER BY (service_id, endpoint, method, version);

-- Mappings table
CREATE TABLE IF NOT EXISTS mappings (
    id UUID DEFAULT generateUUIDv4(),
    source_schema_id UUID,
    target_schema_id UUID,
    field_mappings String, -- JSON array of FieldMapping
    confidence Float32,
    created_at DateTime64(3) DEFAULT now64(3),
    created_by LowCardinality(String)
) ENGINE = MergeTree()
ORDER BY (created_at);

-- Services table
CREATE TABLE IF NOT EXISTS services (
    id String,
    name String,
    version Nullable(String),
    environment LowCardinality(String),
    status LowCardinality(String),
    health_score Float32,
    dependencies String, -- JSON array of ServiceDependency
    metrics String, -- JSON ServiceMetrics
    updated_at DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
ORDER BY (name);
