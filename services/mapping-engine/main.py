from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

# Import mock module
from mock_db import MockDatabase, get_mock_db

app = FastAPI(title="APIronAI - Mapping Engine", version="0.1.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class MappingSuggestRequest(BaseModel):
    source_schema_id: str
    target_schema_id: str

class FieldMapping(BaseModel):
    source_field: str
    target_field: str
    transformation: Dict[str, Any]
    confidence: float

class MappingSuggestResponse(BaseModel):
    mapping_id: str
    source_schema_id: str
    target_schema_id: str
    field_mappings: List[FieldMapping]
    overall_confidence: float

class MappingApplyRequest(BaseModel):
    mapping_id: str
    payload: Dict[str, Any]

class MappingApplyResponse(BaseModel):
    transformed: Dict[str, Any]
    mapping_applied: str

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Suggest field mappings
@app.post("/v1/mapping/suggest", response_model=MappingSuggestResponse)
async def suggest_mapping(request: MappingSuggestRequest):
    """Suggest field mappings between schemas"""
    
    mock_db = get_mock_db()
    source_schema = mock_db.get_schema(request.source_schema_id)
    target_schema = mock_db.get_schema(request.target_schema_id)
    
    if not source_schema:
        raise HTTPException(status_code=404, detail="Source schema not found")
    if not target_schema:
        raise HTTPException(status_code=404, detail="Target schema not found")
    
    # Generate mapping suggestions using simple heuristics
    field_mappings = []
    source_fields = {f["name"]: f for f in source_schema.get("fields", [])}
    target_fields = {f["name"]: f for f in target_schema.get("fields", [])}
    
    for target_name, target_field in target_fields.items():
        # Exact match
        if target_name in source_fields:
            field_mappings.append(FieldMapping(
                source_field=target_name,
                target_field=target_name,
                transformation={"type": "direct"},
                confidence=0.95
            ))
        # Fuzzy match (simplified - check for common patterns)
        else:
            # Check for user_id vs id pattern
            if target_name == "id" and "user_id" in source_fields:
                field_mappings.append(FieldMapping(
                    source_field="user_id",
                    target_field="id",
                    transformation={"type": "direct"},
                    confidence=0.85
                ))
            # Check for email pattern
            elif "email" in target_name.lower():
                matching = next((k for k in source_fields.keys() if "email" in k.lower()), None)
                if matching:
                    field_mappings.append(FieldMapping(
                        source_field=matching,
                        target_field=target_name,
                        transformation={"type": "direct"},
                        confidence=0.90
                    ))
    
    # Calculate overall confidence
    overall_confidence = sum(fm.confidence for fm in field_mappings) / len(field_mappings) if field_mappings else 0.0
    
    # Store mapping
    mapping_id = mock_db.add_mapping({
        "source_schema_id": request.source_schema_id,
        "target_schema_id": request.target_schema_id,
        "field_mappings": [fm.dict() for fm in field_mappings],
        "overall_confidence": overall_confidence
    })
    
    return MappingSuggestResponse(
        mapping_id=mapping_id,
        source_schema_id=request.source_schema_id,
        target_schema_id=request.target_schema_id,
        field_mappings=field_mappings,
        overall_confidence=overall_confidence
    )

# Apply mapping transformation
@app.post("/v1/mapping/apply", response_model=MappingApplyResponse)
async def apply_mapping(request: MappingApplyRequest):
    """Apply mapping transformation to payload"""
    
    mock_db = get_mock_db()
    mapping = mock_db.get_mapping(request.mapping_id)
    
    if not mapping:
        raise HTTPException(status_code=404, detail="Mapping not found")
    
    # Apply transformations
    transformed = {}
    for field_mapping in mapping.get("field_mappings", []):
        source_field = field_mapping["source_field"]
        target_field = field_mapping["target_field"]
        
        if source_field in request.payload:
            transformed[target_field] = request.payload[source_field]
    
    return MappingApplyResponse(
        transformed=transformed,
        mapping_applied=request.mapping_id
    )

# Get mapping history
@app.get("/v1/mapping/history")
async def get_mapping_history():
    """Get mapping history"""
    
    mock_db = get_mock_db()
    return {"mappings": mock_db.get_all_mappings()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3005)
