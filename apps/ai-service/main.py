from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import os
import uuid
from datetime import datetime

# Import mock module
from mock_db import MockDatabase, get_mock_db

app = FastAPI(title="APIronAI - AI Service", version="0.1.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class AdapterGenerationRequest(BaseModel):
    source_schema: Dict[str, Any]
    target_schema: Dict[str, Any]
    language: str = "typescript"
    include_tests: bool = True

class AdapterGenerationResponse(BaseModel):
    code: str
    language: str
    tests: Optional[str] = None
    explanation: str

class AnomalyExplanationRequest(BaseModel):
    anomaly_id: str
    anomaly_type: str
    service_id: str
    metrics: Dict[str, Any]

class AnomalyExplanationResponse(BaseModel):
    explanation: str
    root_cause: str
    recommended_actions: List[str]
    confidence: float

class InsightsRequest(BaseModel):
    service_ids: List[str]
    time_range: Dict[str, str]

class AIInsight(BaseModel):
    id: str
    type: str
    title: str
    description: str
    affected_services: List[str]
    confidence: float
    suggested_action: Optional[str] = None

class InsightsResponse(BaseModel):
    insights: List[AIInsight]

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Generate adapter code
@app.post("/v1/ai/generate-adapter", response_model=AdapterGenerationResponse)
async def generate_adapter(request: AdapterGenerationRequest):
    """Generate adapter code for schema transformation"""
    
    # Mock implementation - in production, this would use an LLM
    source_fields = request.source_schema.get("fields", [])
    target_fields = request.target_schema.get("fields", [])
    
    # Generate mock adapter code
    if request.language == "typescript":
        code = generate_typescript_adapter(source_fields, target_fields)
        tests = generate_typescript_tests() if request.include_tests else None
    elif request.language == "python":
        code = generate_python_adapter(source_fields, target_fields)
        tests = generate_python_tests() if request.include_tests else None
    else:
        code = f"// Adapter code for {request.language} not yet implemented"
        tests = None
    
    return AdapterGenerationResponse(
        code=code,
        language=request.language,
        tests=tests,
        explanation="Generated adapter maps fields from source schema to target schema with automatic type conversion."
    )

# Explain anomaly
@app.post("/v1/ai/explain-anomaly", response_model=AnomalyExplanationResponse)
async def explain_anomaly(request: AnomalyExplanationRequest):
    """Get AI explanation for detected anomaly"""
    
    # Mock implementation
    mock_db = get_mock_db()
    
    # Generate explanation based on anomaly type
    if request.anomaly_type == "latency_spike":
        return AnomalyExplanationResponse(
            explanation=f"Service {request.service_id} is experiencing elevated latency. Current p99 latency is {request.metrics.get('current_value', 0):.0f}ms, which is {request.metrics.get('deviation', 0):.0f}% above the baseline of {request.metrics.get('baseline_value', 0):.0f}ms.",
            root_cause="Possible causes include: database query slowdown, external API dependency latency, resource contention, or network issues.",
            recommended_actions=[
                "Check database query performance and add indexes if needed",
                "Review recent deployments for performance regressions",
                "Monitor external API dependencies",
                "Check CPU and memory utilization",
                "Review connection pool settings"
            ],
            confidence=0.85
        )
    elif request.anomaly_type == "error_spike":
        return AnomalyExplanationResponse(
            explanation=f"Service {request.service_id} is experiencing an elevated error rate. Current error rate is {request.metrics.get('current_value', 0):.1f}%, which is significantly above the baseline of {request.metrics.get('baseline_value', 0):.1f}%.",
            root_cause="Possible causes include: invalid input data, downstream service failures, configuration issues, or resource exhaustion.",
            recommended_actions=[
                "Review error logs for common patterns",
                "Check downstream service health",
                "Validate input data schemas",
                "Review recent configuration changes",
                "Check available resources (CPU, memory, disk)"
            ],
            confidence=0.82
        )
    else:
        return AnomalyExplanationResponse(
            explanation=f"Anomaly detected in service {request.service_id} of type {request.anomaly_type}.",
            root_cause="Analysis in progress. Please check service logs for more details.",
            recommended_actions=[
                "Review service metrics and logs",
                "Check service dependencies",
                "Monitor for additional anomalies"
            ],
            confidence=0.70
        )

# Get AI insights
@app.post("/v1/ai/insights", response_model=InsightsResponse)
async def get_insights(request: InsightsRequest):
    """Get AI-powered insights for services"""
    
    # Mock implementation
    insights = [
        AIInsight(
            id=str(uuid.uuid4()),
            type="optimization",
            title="Optimize database queries in user-service",
            description="Analysis shows that 40% of latency in user-service is due to unoptimized database queries. Adding indexes to frequently queried fields could reduce latency by up to 60%.",
            affected_services=["svc-2"],
            confidence=0.88,
            suggested_action="Add composite index on (user_id, created_at) fields"
        ),
        AIInsight(
            id=str(uuid.uuid4()),
            type="warning",
            title="Payment service approaching rate limit",
            description="Payment service is currently at 85% of its configured rate limit. Consider increasing limits or implementing request queuing.",
            affected_services=["svc-3"],
            confidence=0.92,
            suggested_action="Increase rate limit or implement request buffering"
        ),
        AIInsight(
            id=str(uuid.uuid4()),
            type="recommendation",
            title="Consider caching for inventory lookups",
            description="Inventory service shows high read-to-write ratio (95:5). Implementing Redis caching could reduce database load and improve response times.",
            affected_services=["svc-5"],
            confidence=0.85,
            suggested_action="Implement Redis cache with 5-minute TTL for inventory data"
        ),
    ]
    
    return InsightsResponse(insights=insights)

def generate_typescript_adapter(source_fields: List[Dict], target_fields: List[Dict]) -> str:
    """Generate TypeScript adapter code"""
    
    mappings = []
    for target_field in target_fields:
        target_name = target_field.get("name", "")
        target_type = target_field.get("type", "any")
        
        # Find matching source field
        source_match = next((f for f in source_fields if f.get("name") == target_name), None)
        
        if source_match:
            mappings.append(f"  {target_name}: source.{target_name}")
        else:
            mappings.append(f"  {target_name}: undefined // No matching source field")
    
    return f"""// Auto-generated adapter - {datetime.utcnow().isoformat()}
// Source schema → Target schema adapter

interface Source {{
  {chr(10).join([f"{f.get('name', '')}: {map_type(f.get('type', 'any'))};" for f in source_fields])}
}}

interface Target {{
  {chr(10).join([f"{f.get('name', '')}: {map_type(f.get('type', 'any'))};" for f in target_fields])}
}}

export function adapt(source: Source): Target {{
  return {{
{chr(10).join(mappings)}
  }};
}}

export function validate(target: Target): boolean {{
  // Add validation logic here
  return true;
}}
"""

def generate_python_adapter(source_fields: List[Dict], target_fields: List[Dict]) -> str:
    """Generate Python adapter code"""
    
    return f"""# Auto-generated adapter - {datetime.utcnow().isoformat()}
# Source schema → Target schema adapter

from dataclasses import dataclass
from typing import Optional, Any
from datetime import datetime

@dataclass
class Source:
    {chr(10).join([f"{f.get('name', '')}: Any" for f in source_fields])}

@dataclass
class Target:
    {chr(10).join([f"{f.get('name', '')}: Any" for f in target_fields])}

def adapt(source: Source) -> Target:
    \"\"\"Transform source schema to target schema\"\"\"
    return Target(
        {chr(10).join([f"{f.get('name', '')}=getattr(source, '{f.get('name', '')}', None)" for f in target_fields])}
    )

def validate(target: Target) -> bool:
    \"\"\"Validate target schema\"\"\"
    # Add validation logic here
    return True
"""

def generate_typescript_tests() -> str:
    return """
import { adapt, validate } from './adapter';

describe('Adapter', () => {
  it('should transform source to target', () => {
    const source = { /* test data */ };
    const result = adapt(source);
    expect(result).toBeDefined();
  });

  it('should validate target schema', () => {
    const target = { /* test data */ };
    expect(validate(target)).toBe(true);
  });
});
"""

def generate_python_tests() -> str:
    return """
import pytest
from adapter import adapt, validate, Source, Target

def test_adapt():
    source = Source()  # Add test data
    result = adapt(source)
    assert result is not None

def test_validate():
    target = Target()  # Add test data
    assert validate(target) is True
"""

def map_type(field_type: str) -> str:
    """Map schema type to TypeScript type"""
    type_map = {
        "string": "string",
        "number": "number",
        "integer": "number",
        "boolean": "boolean",
        "array": "any[]",
        "object": "Record<string, any>",
        "datetime": "string",
        "uuid": "string",
    }
    return type_map.get(field_type, "any")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3003)
