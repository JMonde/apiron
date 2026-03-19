// Neo4j initialization script for APIronAI

// Create constraints for unique IDs
CREATE CONSTRAINT service_id IF NOT EXISTS FOR (s:Service) REQUIRE s.id IS UNIQUE;
CREATE CONSTRAINT schema_id IF NOT EXISTS FOR (s:Schema) REQUIRE s.id IS UNIQUE;
CREATE CONSTRAINT endpoint_id IF NOT EXISTS FOR (e:Endpoint) REQUIRE e.id IS UNIQUE;

// Create indexes for faster lookups
CREATE INDEX service_name IF NOT EXISTS FOR (s:Service) ON (s.name);
CREATE INDEX schema_endpoint IF NOT EXISTS FOR (s:Schema) ON (s.endpoint);
CREATE INDEX anomaly_service IF NOT EXISTS FOR (a:Anomaly) ON (a.service);

// Sample data (optional - can be run separately)
// MATCH (n) DETACH DELETE n;

// Create sample services
// CREATE (s1:Service {id: 'svc-1', name: 'api-gateway', version: '1.0.0', environment: 'production', status: 'healthy', healthScore: 98})
// CREATE (s2:Service {id: 'svc-2', name: 'user-service', version: '2.1.0', environment: 'production', status: 'healthy', healthScore: 95})
// CREATE (s3:Service {id: 'svc-3', name: 'payment-service', version: '1.5.0', environment: 'production', status: 'degraded', healthScore: 75})
// CREATE (s4:Service {id: 'svc-4', name: 'order-service', version: '3.0.0', environment: 'production', status: 'healthy', healthScore: 92})
// CREATE (s5:Service {id: 'svc-5', name: 'inventory-service', version: '1.2.0', environment: 'production', status: 'healthy', healthScore: 90});

// Create sample relationships
// MATCH (s1:Service {id: 'svc-1'}), (s2:Service {id: 'svc-2'})
// CREATE (s1)-[:CALLS {latencyAvg: 45, callCount: 1500, latencyP95: 120, latencyP99: 250, errorRate: 0.02}]->(s2);

// MATCH (s3:Service {id: 'svc-3'}), (s2:Service {id: 'svc-2'})
// CREATE (s3)-[:CALLS {latencyAvg: 85, callCount: 800, latencyP95: 200, latencyP99: 450, errorRate: 0.05}]->(s2);

// MATCH (s4:Service {id: 'svc-4'}), (s3:Service {id: 'svc-3'})
// CREATE (s4)-[:CALLS {latencyAvg: 120, callCount: 500, latencyP95: 300, latencyP99: 600, errorRate: 0.08}]->(s3);

// MATCH (s4:Service {id: 'svc-4'}), (s5:Service {id: 'svc-5'})
// CREATE (s4)-[:CALLS {latencyAvg: 35, callCount: 1200, latencyP95: 80, latencyP99: 150, errorRate: 0.01}]->(s5);
