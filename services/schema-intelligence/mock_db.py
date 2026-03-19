"""
Mock database for Schema Intelligence Service
"""
from typing import Dict, List, Any
from datetime import datetime
import uuid

class MockDatabase:
    """In-memory mock database for development"""
    
    def __init__(self):
        self.schemas: List[Dict[str, Any]] = []
        
    def add_schema(self, schema: Dict[str, Any]) -> str:
        schema_id = str(uuid.uuid4())
        schema["id"] = schema_id
        schema["created_at"] = datetime.utcnow().isoformat()
        self.schemas.append(schema)
        return schema_id
    
    def get_schema(self, schema_id: str) -> Dict[str, Any]:
        return next((s for s in self.schemas if s["id"] == schema_id), None)
    
    def get_all_schemas(self) -> List[Dict[str, Any]]:
        return self.schemas

# Global mock database instance
_mock_db: MockDatabase = None

def get_mock_db() -> MockDatabase:
    global _mock_db
    if _mock_db is None:
        _mock_db = MockDatabase()
    return _mock_db
