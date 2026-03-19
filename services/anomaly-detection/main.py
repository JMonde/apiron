from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

# Import mock module
from mock_db import MockDatabase, get_mock_db

app = FastAPI(title="APIronAI - Anomaly Detection Service", version="0.1.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class AnomalyAlert(BaseModel):
    id: str
    timestamp: str
    anomaly_type: str
    service_id: str
    endpoint: Optional[str]
    severity: str
    description: str
    metrics: Dict[str, Any]
    detected_at: str
    acknowledged: bool
    resolved: bool

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Get all anomalies
@app.get("/v1/anomalies", response_model=List[AnomalyAlert])
async def get_anomalies(
    service_id: Optional[str] = None,
    severity: Optional[str] = None,
    acknowledged: Optional[bool] = None,
    limit: int = 100
):
    """Get detected anomalies with optional filters"""
    
    mock_db = get_mock_db()
    anomalies = mock_db.get_all_anomalies()
    
    # Apply filters
    if service_id:
        anomalies = [a for a in anomalies if a["service_id"] == service_id]
    if severity:
        anomalies = [a for a in anomalies if a["severity"] == severity]
    if acknowledged is not None:
        anomalies = [a for a in anomalies if a["acknowledged"] == acknowledged]
    
    # Limit results
    anomalies = anomalies[:limit]
    
    return [AnomalyAlert(**a) for a in anomalies]

# Get anomaly by ID
@app.get("/v1/anomalies/{anomaly_id}")
async def get_anomaly(anomaly_id: str):
    """Get anomaly by ID"""
    
    mock_db = get_mock_db()
    anomaly = mock_db.get_anomaly(anomaly_id)
    
    if not anomaly:
        raise HTTPException(status_code=404, detail="Anomaly not found")
    
    return anomaly

# Acknowledge anomaly
@app.post("/v1/anomalies/{anomaly_id}/acknowledge")
async def acknowledge_anomaly(anomaly_id: str):
    """Acknowledge an anomaly"""
    
    mock_db = get_mock_db()
    anomaly = mock_db.get_anomaly(anomaly_id)
    
    if not anomaly:
        raise HTTPException(status_code=404, detail="Anomaly not found")
    
    anomaly["acknowledged"] = True
    mock_db.update_anomaly(anomaly_id, anomaly)
    
    return {"status": "success", "message": "Anomaly acknowledged"}

# Resolve anomaly
@app.post("/v1/anomalies/{anomaly_id}/resolve")
async def resolve_anomaly(anomaly_id: str):
    """Resolve an anomaly"""
    
    mock_db = get_mock_db()
    anomaly = mock_db.get_anomaly(anomaly_id)
    
    if not anomaly:
        raise HTTPException(status_code=404, detail="Anomaly not found")
    
    anomaly["resolved"] = True
    anomaly["acknowledged"] = True
    mock_db.update_anomaly(anomaly_id, anomaly)
    
    return {"status": "success", "message": "Anomaly resolved"}

# Simulate anomaly detection (for testing)
@app.post("/v1/anomalies/detect")
async def detect_anomaly(
    service_id: str,
    metric_name: str,
    current_value: float,
    baseline_value: float
):
    """Simulate anomaly detection for testing"""
    
    # Calculate deviation
    deviation = abs(current_value - baseline_value) / baseline_value * 100 if baseline_value > 0 else 0
    
    # Determine severity based on deviation
    if deviation > 100:
        severity = "critical"
    elif deviation > 50:
        severity = "high"
    elif deviation > 25:
        severity = "medium"
    else:
        severity = "low"
    
    # Create anomaly
    anomaly = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat(),
        "anomaly_type": "metric_deviation",
        "service_id": service_id,
        "endpoint": None,
        "severity": severity,
        "description": f"{metric_name} deviated by {deviation:.1f}% from baseline",
        "metrics": {
            "current_value": current_value,
            "baseline_value": baseline_value,
            "deviation": deviation,
            "affected_requests": 0
        },
        "detected_at": datetime.utcnow().isoformat(),
        "acknowledged": False,
        "resolved": False
    }
    
    mock_db = get_mock_db()
    mock_db.add_anomaly(anomaly)
    
    return anomaly

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3006)
