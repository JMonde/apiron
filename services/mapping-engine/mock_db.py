"""
Mock database for Mapping Engine
"""
from typing import Dict, List, Any
from datetime import datetime
import uuid

class MockDatabase:
    """In-memory mock database for development"""
    
    def __init__(self):
        self.schemas: List[Dict[str, Any]] = []
        self.mappings: List[Dict[str, Any]] = []
        
    def add_schema(self, schema: Dict[str, Any]) -> str:
        schema_id = str(uuid.uuid4())
        schema["id"] = schema_id
        schema["created_at"] = datetime.utcnow().isoformat()
        self.schemas.append(schema)
        return schema_id
    
    def get_schema(self, schema_id: str) -> Dict[str, Any]:
        return next((s for s in self.schemas if s["id"] == schema_id), None)
    
    def add_mapping(self, mapping: Dict[str, Any]) -> str:
        mapping_id = str(uuid.uuid4())
        mapping["id"] = mapping_id
        mapping["created_at"] = datetime.utcnow().isoformat()
        self.mappings.append(mapping)
        return mapping_id
    
    def get_mapping(self, mapping_id: str) -> Dict[str, Any]:
        return next((m for m in self.mappings if m["id"] == mapping_id), None)
    
    def get_all_mappings(self) -> List[Dict[str, Any]]:
        return self.mappings

# Global mock database instance
_mock_db: MockDatabase = None

def get_mock_db() -> MockDatabase:
    global _mock_db
    if _mock_db is None:
        _mock_db = MockDatabase()
        _initialize_seed_data(_mock_db)
    return _mock_db

def _initialize_seed_data(db: MockDatabase):
    """Initialize mock database with seed data"""
    # Seed schemas for mapping demo
    db.add_schema({
        "service_id": "svc-2",
        "endpoint": "/api/v1/users",
        "method": "GET",
        "fields": [
            {"name": "user_id", "type": "string", "required": True},
            {"name": "email", "type": "string", "required": True},
            {"name": "name", "type": "string", "required": False},
            {"name": "created_at", "type": "datetime", "required": True},
        ],
        "version": 1,
        "confidence": 0.95
    })
    
    db.add_schema({
        "service_id": "svc-3",
        "endpoint": "/api/v1/payments",
        "method": "POST",
        "fields": [
            {"name": "id", "type": "string", "required": True},
            {"name": "email", "type": "string", "required": True},
            {"name": "amount", "type": "number", "required": True},
            {"name": "timestamp", "type": "datetime", "required": True},
        ],
        "version": 1,
        "confidence": 0.92
    })
