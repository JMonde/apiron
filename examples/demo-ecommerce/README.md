# Demo E-commerce Scenario

This directory contains a complete demo scenario showcasing APIronAI's capabilities for detecting and resolving API integration issues in an e-commerce platform.

## Scenario Overview

### The Problem

Our demo e-commerce platform consists of several microservices:

- **API Gateway** - Entry point for all requests
- **User Service** - Manages user accounts and authentication
- **Payment Service** - Handles payment processing
- **Order Service** - Manages orders and order history
- **Inventory Service** - Tracks product inventory

### The Issue

The Payment Service is experiencing elevated latency during checkout, causing cart abandonment. The root cause is a schema mismatch between the Payment Service and User Service.

**Schema Mismatch Details:**
- Payment Service expects: `{ id: string, email: string, amount: number }`
- User Service provides: `{ user_id: string, email: string, name: string }`

The field name difference (`id` vs `user_id`) causes the Payment Service to fail when looking up user information, resulting in timeout errors.

## Running the Demo

### 1. Start the Infrastructure

```bash
cd apiron
docker-compose up -d
```

### 2. Enable Mock Mode

```bash
export MOCK_DB=true
```

### 3. Seed Mock Data

```bash
cd apps/frontend
npm install
npm run seed:mock  # This will be implemented to seed the demo scenario
```

### 4. Start the Application

```bash
# Start API Gateway
cd apps/api-gateway
cargo run

# Start Frontend (in another terminal)
cd apps/frontend
npm run dev
```

### 5. Access the Platform

Open http://localhost:3007 in your browser.

## Demo Walkthrough

### Step 1: Dashboard Overview

**Navigate to:** `/dashboard`

**What you'll see:**
- Total services: 5
- Healthy services: 4
- Degraded services: 1 (Payment Service)
- Open anomalies: 2

**Key observation:** The Payment Service shows as "degraded" with elevated latency.

### Step 2: Service Graph Visualization

**Navigate to:** `/graph`

**What you'll see:**
- Interactive 3D visualization of service dependencies
- Payment Service node colored yellow (degraded status)
- Edge from Payment Service → User Service showing high latency

**Action:** Click on the Payment Service node to view details:
- Current latency: 520ms (p99)
- Baseline latency: 250ms
- Error rate: 5%

### Step 3: Anomaly Investigation

**Navigate to:** `/anomalies`

**What you'll see:**
- High severity anomaly: "Payment service experiencing elevated latency"
- Medium severity anomaly: "Order service error rate increased"

**Action:** Click on the latency anomaly to view details:
- Current value: 520ms
- Baseline value: 250ms
- Deviation: 108%
- Affected requests: 150

### Step 4: Schema Intelligence

**Navigate to:** `/schemas`

**What you'll see:**
- List of auto-detected schemas
- Payment Service schema (POST /payments)
- User Service schema (GET /users)

**Action:** Compare the two schemas:
- Payment Service expects field: `id`
- User Service provides field: `user_id`

**Root cause identified:** Schema mismatch!

### Step 5: Generate Field Mapping

**Navigate to:** `/mapping`

**Steps:**
1. Select source schema: "User Service - GET /users"
2. Select target schema: "Payment Service - POST /payments"
3. Click "Generate Mapping Suggestions"

**What you'll see:**
- AI-suggested mapping: `user_id` → `id`
- Confidence: 85%
- Transformation type: direct

**Action:** Review and apply the mapping.

### Step 6: Generate Adapter Code

**Navigate to:** `/ai`

**Steps:**
1. Select action: "Generate Adapter"
2. Click "Run"

**What you'll see:**
- Auto-generated TypeScript adapter code
- Transformation logic for field mapping
- Test cases for the adapter

**Sample output:**
```typescript
interface Source {
  user_id: string;
  email: string;
  name?: string;
}

interface Target {
  id: string;
  email: string;
  amount: number;
}

export function adapt(source: Source): Target {
  return {
    id: source.user_id,
    email: source.email,
    amount: 0 // Default value
  };
}
```

### Step 7: Verify Resolution

**Navigate to:** `/anomalies`

**Action:** Click "Resolve" on the payment service anomaly.

**Navigate to:** `/dashboard`

**What you'll see:**
- Payment Service now shows as "healthy"
- Open anomalies decreased
- Average latency improved

## Expected Outcomes

After completing this demo, you should understand:

1. **Real-time Monitoring**: How APIronAI detects anomalies as they happen
2. **Root Cause Analysis**: Using the service graph to identify affected dependencies
3. **Schema Intelligence**: How automatic schema detection works
4. **AI-Powered Mapping**: How the platform suggests field mappings
5. **Code Generation**: How adapters are automatically generated
6. **End-to-End Resolution**: Complete workflow from detection to resolution

## Troubleshooting

### Mock Data Not Loading

Ensure `MOCK_DB=true` is set before starting the services.

### Graph Not Rendering

Check that your browser supports WebGL. Try disabling browser extensions.

### API Errors

Verify all services are running:
```bash
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
```

## Next Steps

After completing this demo:

1. Try the load testing scripts in `tests/load/`
2. Explore the chaos engineering tests in `tests/chaos/`
3. Review the architecture documentation in `docs/architecture.md`
4. Set up a production deployment using the Helm charts in `infrastructure/helm/`

---

**Demo Duration:** ~15 minutes

**Difficulty:** Beginner-friendly

**Prerequisites:** Basic understanding of microservices and APIs
