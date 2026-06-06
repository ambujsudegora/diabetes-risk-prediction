import pytest
from fastapi.testclient import TestClient
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app import app

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_predict_validation_error():
    invalid_payload = {
        "pregnancies": 2,
        "glucose": 120,
        "bloodPressure": 80,
        "skinThickness": 20,
        "insulin": 85,
        "bmi": 5,
        "pedigree": 0.5,
        "age": -5
    }
    response = client.post("/predict", json=invalid_payload)
    assert response.status_code == 422
    
    errors = response.json()["detail"]
    assert any(err["loc"][-1] == "age" for err in errors)
    assert any(err["loc"][-1] == "bmi" for err in errors)

def test_predict_success_or_unavailable():
    valid_payload = {
        "pregnancies": 2.0,
        "glucose": 120.0,
        "bloodPressure": 80.0,
        "skinThickness": 20.0,
        "insulin": 85.0,
        "bmi": 24.5,
        "pedigree": 0.5,
        "age": 30.0
    }
    response = client.post("/predict", json=valid_payload)
    assert response.status_code in [200, 503]
    if response.status_code == 200:
        data = response.json()
        assert "risk_percentage" in data
        assert "risk_level" in data
        assert "individual_factors" in data
        assert "confidence" in data
        assert data["risk_level"] in ["Low Risk", "Medium Risk", "High Risk"]

def test_get_metrics_or_unavailable():
    response = client.get("/metrics")
    assert response.status_code in [200, 503]
    if response.status_code == 200:
        data = response.json()
        assert "metrics" in data
        assert "feature_importances" in data
        assert "Logistic Regression" in data["metrics"]
        assert "XGBoost (Tuned)" in data["metrics"]
