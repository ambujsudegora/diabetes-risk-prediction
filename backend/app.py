import os
import json
import logging
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Diabetes Risk Prediction API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DiabetesInput(BaseModel):
    pregnancies: float = Field(..., ge=0, le=20)
    glucose: float = Field(..., ge=0, le=500)
    bloodPressure: float = Field(..., ge=0, le=300)
    skinThickness: float = Field(..., ge=0, le=120)
    insulin: float = Field(..., ge=0, le=1000)
    bmi: float = Field(..., ge=10, le=80)
    pedigree: float = Field(..., ge=0.0, le=3.0)
    age: float = Field(..., ge=1, le=120)

MODEL_PATH = "diabetes_model.pkl"
SCALER_PATH = "scaler.pkl"
IMPUTER_PATH = "imputer.pkl"
COHORT_STATS_PATH = "cohort_stats.json"

@app.get("/")
def home():
    return {
        "status": "online",
        "message": "FastAPI Diabetes Prediction Server is running."
    }

@app.post("/predict")
def predict(data: DiabetesInput):
    if not (os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH) and os.path.exists(IMPUTER_PATH) and os.path.exists(COHORT_STATS_PATH)):
        logger.error("Model files or stats files are missing.")
        raise HTTPException(
            status_code=503, 
            detail="Model weights not found. Run train_model.py first."
        )
        
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        imputer = joblib.load(IMPUTER_PATH)
        with open(COHORT_STATS_PATH) as f:
            cohort_stats = json.load(f)
            
        raw_features = [
            data.pregnancies,
            data.glucose,
            data.bloodPressure,
            data.skinThickness,
            data.insulin,
            data.bmi,
            data.pedigree,
            data.age
        ]
        
        processed_features = []
        for idx, val in enumerate(raw_features):
            if idx in [1, 2, 3, 4, 5] and val == 0:
                processed_features.append(np.nan)
            else:
                processed_features.append(val)
                
        features_arr = np.array([processed_features])
        features_imputed = imputer.transform(features_arr)
        features_scaled = scaler.transform(features_imputed)
        
        probability = float(model.predict_proba(features_scaled)[0][1])
        risk_percentage = round(probability * 100, 2)
        
        if risk_percentage < 30:
            risk_level = "Low Risk"
        elif risk_percentage < 60:
            risk_level = "Medium Risk"
        else:
            risk_level = "High Risk"
            
        keys = ["pregnancies", "glucose", "bloodPressure", "skinThickness", "insulin", "bmi", "pedigree", "age"]
        imputed_values = features_imputed[0]
        
        individual_factors = {}
        for idx, key in enumerate(keys):
            val = float(imputed_values[idx])
            healthy_median = cohort_stats["0"][key]
            diabetic_median = cohort_stats["1"][key]
            
            diff_healthy_pct = ((val - healthy_median) / healthy_median * 100) if healthy_median > 0 else 0
            
            if val > diabetic_median:
                status = "High"
            elif val <= healthy_median:
                status = "Normal"
            else:
                status = "Elevated"
                
            individual_factors[key] = {
                "value": round(val, 2),
                "healthy_median": round(healthy_median, 2),
                "diabetic_median": round(diabetic_median, 2),
                "diff_healthy_percentage": round(diff_healthy_pct, 1),
                "status": status
            }
            
        return {
            "risk_percentage": risk_percentage,
            "risk_level": risk_level,
            "confidence": round(100.0 - abs(50.0 - risk_percentage) * 2, 2),
            "individual_factors": individual_factors
        }
        
    except Exception as e:
        logger.exception("Inference failed")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/metrics")
def get_metrics():
    metrics_path = "model_metrics.json"
    importances_path = "feature_importances.json"
    
    if not (os.path.exists(metrics_path) and os.path.exists(importances_path)):
        raise HTTPException(
            status_code=503,
            detail="Model metrics not found."
        )
        
    try:
        with open(metrics_path) as f:
            metrics = json.load(f)
        with open(importances_path) as f:
            importances = json.load(f)
        return {
            "metrics": metrics,
            "feature_importances": importances
        }
    except Exception as e:
        logger.exception("Metrics retrieval failed")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
