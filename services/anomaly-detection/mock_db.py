"""
Mock database for Anomaly Detection Service
"""
from typing import Dict, List, Any
from datetime import datetime
import uuid

class MockDatabase:
    """In-memory mock database for development"""
    
    def __init__(self):
        self.anomalies: List[Dict[str, Any]] = []
        
    def add_anomaly(self, anomaly: Dict[str, Any]) -> str:
        if "id" not in anomaly:
            anomaly["id"] = str(uuid.uuid4())
        if "detected_at" not in anomaly:
            anomaly["detected_at"] = datetime.utcnow().isoformat()
        if "acknowledged" not in anomaly:
            anomaly["acknowledged"] = False
        if "resolved" not in anomaly:
            anomaly["resolved"] = False
        self.anomalies.append(anomaly)
        return anomaly["id"]
    
    def get_anomaly(self, anomaly_id: str) -> Dict[str, Any]:
        return next((a for a in self.anomalies if a["id"] == anomaly_id), None)
    
    def get_all_anomalies(self) -> List[Dict[str, Any]]:
        return sorted(self.anomalies, key=lambda x: x["detected_at"], reverse=True)
    
    def update_anomaly(self, anomaly_id: str, data: Dict[str, Any]):
        for i, anomaly in enumerate(self.anomalies):
            if anomaly["id"] == anomaly_id:
                self.anomalies[i] = data
                break
    
    def delete_anomaly(self, anomaly_id: str):
        self.anomalies = [a for a in self.anomalies if a["id"] != anomaly_id]

# Global mock database instance
_mock_db: MockDatabase = None

def get_mock_db() -> MockDatabase:
    global _mock_db
    if _mock_db is None:
        _mock_db = MockDatabase()
        _initialize_seed_data(_mock_db)
    return _mock_db

def _initialize_seed_data(db: MockDatabase):
    """Initialize mock database with seed anomalies"""
    
    now = datetime.utcnow()
    
    db.add_anomaly({
        "id": str(uuid.uuid4()),
        "timestamp": (now - datetime.timedelta(hours=2)).isoformat(),
        "anomaly_type": "latency_spike",
        "service_id": "svc-3",
        "endpoint": "/api/v1/payments",
        "severity": "high",
        "description": "Payment service experiencing elevated latency (p99 > 500ms)",
        "metrics": {
            "current_value": 520.0,
            "baseline_value": 250.0,
            "deviation": 108.0,
            "affected_requests": 150
        },
        "detected_at": (now - datetime.timedelta(hours=2)).isoformat(),
        "acknowledged": False,
        "resolved": False
    })
    
    db.add_anomaly({
        "id": str(uuid.uuid4()),
        "timestamp": (now - datetime.timedelta(hours=5)).isoformat(),
        "anomaly_type": "error_spike",
        "service_id": "svc-4",
        "endpoint": "/api/v1/orders",
        "severity": "medium",
        "description": "Order service error rate increased to 8%",
        "metrics": {
            "current_value": 8.0,
            "baseline_value": 2.0,
            "deviation": 300.0,
            "affected_requests": 85
        },
        "detected_at": (now - datetime.timedelta(hours=5)).isoformat(),
        "acknowledged": True,
        "resolved": False
    })
    
    db.add_anomaly({
        "id": str(uuid.uuid4()),
        "timestamp": (now - datetime.timedelta(days=1)).isoformat(),
        "anomaly_type": "traffic_anomaly",
        "service_id": "svc-2",
        "endpoint": "/api/v1/users",
        "severity": "low",
        "description": "Unusual traffic pattern detected - 40% increase in requests",
        "metrics": {
            "current_value": 2500.0,
            "baseline_value": 1800.0,
            "deviation": 38.9,
            "affected_requests": 700
        },
        "detected_at": (now - datetime.timedelta(days=1)).isoformat(),
        "acknowledged": True,
        "resolved": True
    })
