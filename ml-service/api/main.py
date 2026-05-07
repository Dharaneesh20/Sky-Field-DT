"""
SkyField AI — FastAPI ML Microservice
Serves crop recommendation and yield prediction endpoints
"""
import os, sys, joblib, traceback
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import numpy as np

MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')

# ── Global model state ────────────────────────────────────────────────────────
models = {}

def load_models():
    """Load all trained models; trigger training if missing."""
    # Ensure dataset generators are on path
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

    # Crop model
    crop_model_path = os.path.join(MODEL_DIR, 'crop_model.pkl')
    if not os.path.exists(crop_model_path):
        print("Training crop model...")
        from training.train_crop import train_crop_model
        train_crop_model()

    models['crop_model']   = joblib.load(os.path.join(MODEL_DIR, 'crop_model.pkl'))
    models['soil_encoder'] = joblib.load(os.path.join(MODEL_DIR, 'soil_encoder.pkl'))
    models['crop_encoder'] = joblib.load(os.path.join(MODEL_DIR, 'crop_encoder.pkl'))
    models['crop_stats']   = joblib.load(os.path.join(MODEL_DIR, 'crop_stats.pkl'))

    # Yield model
    yield_model_path = os.path.join(MODEL_DIR, 'yield_model.pkl')
    if not os.path.exists(yield_model_path):
        print("Training yield model...")
        from training.train_yield import train_yield_model
        train_yield_model()

    models['yield_model']          = joblib.load(os.path.join(MODEL_DIR, 'yield_model.pkl'))
    models['yield_soil_encoder']   = joblib.load(os.path.join(MODEL_DIR, 'yield_soil_encoder.pkl'))
    models['yield_crop_encoder']   = joblib.load(os.path.join(MODEL_DIR, 'yield_crop_encoder.pkl'))
    models['yield_season_encoder'] = joblib.load(os.path.join(MODEL_DIR, 'yield_season_encoder.pkl'))
    models['yield_stats']          = joblib.load(os.path.join(MODEL_DIR, 'yield_stats.pkl'))

    print("All models loaded")

@asynccontextmanager
async def lifespan(app: FastAPI):
    load_models()
    yield

app = FastAPI(title="SkyField AI ML Service", version="1.0.0", lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── Request / Response schemas ─────────────────────────────────────────────────
class CropInput(BaseModel):
    soil_type:   str   = Field(..., example="Loamy")
    temperature: float = Field(..., ge=5, le=50)
    humidity:    float = Field(..., ge=10, le=100)
    rainfall:    float = Field(..., ge=0, le=500)
    land_size:   float = Field(1.0, ge=0.1, le=100)
    ph:          float = Field(6.5, ge=4.0, le=9.0)

class YieldInput(BaseModel):
    crop:        str
    soil_type:   str   = Field("Loamy")
    season:      str   = Field("Kharif")
    temperature: float = Field(..., ge=5, le=50)
    humidity:    float = Field(..., ge=10, le=100)
    rainfall:    float = Field(..., ge=0, le=500)
    land_size:   float = Field(1.0, ge=0.1, le=100)
    ph:          float = Field(6.5, ge=4.0, le=9.0)

# ── Endpoints ──────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"service": "SkyField AI ML Service", "status": "running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "models_loaded": len(models) > 0}

@app.post("/predict-crop")
def predict_crop(data: CropInput):
    try:
        # Encode soil type (handle unseen labels gracefully)
        soil_enc = models['soil_encoder']
        if data.soil_type not in soil_enc.classes_:
            soil_enc_val = 0
        else:
            soil_enc_val = soil_enc.transform([data.soil_type])[0]

        X = np.array([[soil_enc_val, data.temperature, data.humidity, data.rainfall, data.ph, data.land_size]])
        
        proba = models['crop_model'].predict_proba(X)[0]
        crop_encoder = models['crop_encoder']
        top_n = 4

        # Get top-N predictions sorted by confidence
        top_indices = np.argsort(proba)[::-1][:top_n]
        predictions = [
            {
                "crop": crop_encoder.inverse_transform([i])[0],
                "confidence": round(float(proba[i]), 4),
            }
            for i in top_indices if proba[i] > 0.01
        ]

        return {
            "predictions": predictions,
            "model_accuracy": models['crop_stats']['accuracy'],
            "input_received": data.dict(),
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict-yield")
def predict_yield(data: YieldInput):
    try:
        crop_enc   = models['yield_crop_encoder']
        soil_enc   = models['yield_soil_encoder']
        season_enc = models['yield_season_encoder']

        def safe_encode(encoder, value):
            if value not in encoder.classes_:
                return 0
            return encoder.transform([value])[0]

        X = np.array([[
            safe_encode(crop_enc, data.crop),
            safe_encode(soil_enc, data.soil_type),
            safe_encode(season_enc, data.season),
            data.temperature, data.humidity, data.rainfall, data.land_size, data.ph,
        ]])

        yield_per_acre = float(models['yield_model'].predict(X)[0])
        yield_per_acre = round(max(0.05, yield_per_acre), 2)

        stats = models['yield_stats']
        confidence = round(min(0.99, max(0.60, stats.get('r2', 0.80))), 2)

        return {
            "crop": data.crop,
            "yield_per_acre": yield_per_acre,
            "total_production": round(yield_per_acre * data.land_size, 2),
            "unit": "tonnes/acre",
            "confidence": confidence,
            "model_r2": stats.get('r2'),
            "model_mae": stats.get('mae'),
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train-model")
def retrain_models():
    try:
        from training.train_crop import train_crop_model
        from training.train_yield import train_yield_model
        crop_acc  = train_crop_model()
        yield_r2  = train_yield_model()
        load_models()
        return {"success": True, "crop_accuracy": crop_acc, "yield_r2": yield_r2}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/model-stats")
def model_stats():
    if not models:
        raise HTTPException(status_code=503, detail="Models not loaded")
    return {
        "crop_model": {
            "accuracy": models['crop_stats']['accuracy'],
            "classes":  models['crop_stats']['classes'],
            "feature_importances": models['crop_stats']['importances'],
        },
        "yield_model": {
            "r2":  models['yield_stats']['r2'],
            "mae": models['yield_stats']['mae'],
            "feature_importances": models['yield_stats']['importances'],
        },
    }
