from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

# Import mock module
from mock_db import MockDatabase, get_mock_db

app = FastAPI(title="APIronAI - Schema Intelligence Service", version="0.1.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class SchemaDetectRequest(BaseModel):
    payload: Dict[str, Any]
    endpoint: str
    method: str
    service_id: str

class SchemaDetectResponse(BaseModel):
    schema_id: str
    fields: List[Dict[str, Any]]
    confidence: float
    version: int

class SchemaValidateRequest(BaseModel):
    payload: Dict[str, Any]
    schema_id: str

class SchemaValidateResponse(BaseModel):
    valid: bool
    errors: List[str]
    warnings: List[str]

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Auto-detect schema from payload
@app.post("/v1/schema/detect", response_model=SchemaDetectResponse)
async def detect_schema(request: SchemaDetectRequest):
    """Auto-detect schema from payload"""
    
    # Mock implementation - in production, this would use ML
    fields = detect_fields(request.payload)
    
    mock_db = get_mock_db()
    schema_id = mock_db.add_schema({
        "service_id": request.service_id,
        "endpoint": request.endpoint,
        "method": request.method,
        "fields": fields,
        "version": 1,
        "confidence": 0.85
    })
    
    return SchemaDetectResponse(
        schema_id=schema_id,
        fields=fields,
        confidence=0.85,
        version=1
    )

# Get schema by ID
@app.get("/v1/schema/{schema_id}")
async def get_schema(schema_id: str):
    """Get schema by ID"""
    
    mock_db = get_mock_db()
    schema = mock_db.get_schema(schema_id)
    
    if not schema:
        raise HTTPException(status_code=404, detail="Schema not found")
    
    return schema

# Get schema versions
@app.get("/v1/schema/{schema_id}/versions")
async def get_schema_versions(schema_id: str):
    """Get schema version history"""
    
    mock_db = get_mock_db()
    schema = mock_db.get_schema(schema_id)
    
    if not schema:
        raise HTTPException(status_code=404, detail="Schema not found")
    
    # Mock version history
    return {
        "schema_id": schema_id,
        "versions": [
            {
                "version": 1,
                "created_at": schema.get("created_at", datetime.utcnow().isoformat()),
                "fields_count": len(schema.get("fields", []))
            }
        ]
    }

# Validate payload against schema
@app.post("/v1/schema/validate", response_model=SchemaValidateResponse)
async def validate_schema(request: SchemaValidateRequest):
    """Validate payload against schema"""
    
    mock_db = get_mock_db()
    schema = mock_db.get_schema(request.schema_id)
    
    if not schema:
        raise HTTPException(status_code=404, detail="Schema not found")
    
    errors = []
    warnings = []
    
    # Validate required fields
    for field in schema.get("fields", []):
        field_name = field.get("name")
        if field.get("required") and field_name not in request.payload:
            errors.append(f"Missing required field: {field_name}")
        elif field_name in request.payload:
            # Type validation (simplified)
            expected_type = field.get("type", "any")
            actual_value = request.payload[field_name]
            
            if expected_type == "string" and not isinstance(actual_value, str):
                errors.append(f"Field {field_name} should be string")
            elif expected_type == "number" and not isinstance(actual_value, (int, float)):
                errors.append(f"Field {field_name} should be number")
            elif expected_type == "boolean" and not isinstance(actual_value, bool):
                errors.append(f"Field {field_name} should be boolean")
    
    return SchemaValidateResponse(
        valid=len(errors) == 0,
        errors=errors,
        warnings=warnings
    )

def detect_fields(payload: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Detect fields from payload"""
    fields = []
    
    for key, value in payload.items():
        field_type = infer_type(value)
        fields.append({
            "name": key,
            "type": field_type,
            "required": True,  # Assume required for detected fields
            "nullable": value is None,
            "example": value if not isinstance(value, (dict, list)) else None
        })
    
    return fields

def infer_type(value: Any) -> str:
    """Infer field type from value"""
    if value is None:
        return "null"
    elif isinstance(value, bool):
        return "boolean"
    elif isinstance(value, int):
        return "integer"
    elif isinstance(value, float):
        return "number"
    elif isinstance(value, str):
        # Check for datetime/uuid patterns
        if len(value) == 36 and value.count('-') == 4:
            return "uuid"
        elif 'T' in value or value.count('-') == 2:
            return "datetime"
        return "string"
    elif isinstance(value, list):
        return "array"
    elif isinstance(value, dict):
        return "object"
    return "any"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3004)
