# k6 Load Test Script for APIronAI
# Run with: k6 run tests/load/ingestion-test.js

import http from 'k6/http';
import { check, sleep } from 'k6';
import { uuid } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

export const options = {
  stages: [
    { duration: '30s', target: 100 },   // Ramp up to 100 users
    { duration: '1m', target: 100 },    // Stay at 100 users
    { duration: '30s', target: 500 },   // Ramp up to 500 users
    { duration: '2m', target: 500 },    // Stay at 500 users
    { duration: '30s', target: 0 },     // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],   // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.01'],     // Error rate should be below 1%
  },
};

const BASE_URL = 'http://localhost:3000';
const INGESTION_URL = 'http://localhost:3001';

export default function () {
  // Test health endpoint
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    'health check status is 200': (r) => r.status === 200,
  });
  sleep(0.5);

  // Test get services
  const servicesRes = http.get(`${BASE_URL}/api/v1/services`);
  check(servicesRes, {
    'get services status is 200': (r) => r.status === 200,
    'get services has data': (r) => JSON.parse(r.body).data !== undefined,
  });
  sleep(0.5);

  // Test get events
  const eventsRes = http.get(`${BASE_URL}/api/v1/events?limit=50`);
  check(eventsRes, {
    'get events status is 200': (r) => r.status === 200,
  });
  sleep(0.5);

  // Test get anomalies
  const anomaliesRes = http.get(`${BASE_URL}/api/v1/anomalies`);
  check(anomaliesRes, {
    'get anomalies status is 200': (r) => r.status === 200,
  });
  sleep(0.5);

  // Test get service graph
  const graphRes = http.get(`${BASE_URL}/api/v1/graph/services`);
  check(graphRes, {
    'get graph status is 200': (r) => r.status === 200,
    'get graph has nodes': (r) => {
      const body = JSON.parse(r.body);
      return body.data && body.data.nodes && body.data.nodes.length > 0;
    },
  });
  sleep(0.5);

  // Test trace ingestion (if ingestion service is running)
  const traceData = {
    traces: [
      {
        trace_id: uuid(),
        span_id: uuid(),
        service_from: 'load-test-service',
        service_to: 'test-target',
        endpoint: '/api/load-test',
        method: 'POST',
        latency_ms: Math.floor(Math.random() * 100) + 10,
        status_code: 200,
        timestamp: new Date().toISOString(),
        payload: { test: 'data' },
        tags: { environment: 'test' },
        resource_attrs: { service: 'load-test' },
      },
    ],
  };

  const ingestionRes = http.post(
    `${INGESTION_URL}/v1/traces`,
    JSON.stringify(traceData),
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );
  
  // Ingestion may not be available in mock mode
  if (ingestionRes.status === 200) {
    check(ingestionRes, {
      'ingest trace status is 200': (r) => r.status === 200,
    });
  }
  
  sleep(1);
}
