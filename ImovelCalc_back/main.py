import os
from pathlib import Path

import joblib
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from tensorflow.keras.models import load_model

from models.calculatorModel import CalculatorRequest

app = FastAPI(
    title="ImovelCalc API",
    description="Estimativa educacional de preços usando o dataset de Ames, Iowa.",
    version="1.0.0",
)

configured_origins = os.getenv("CORS_ALLOWED_ORIGINS")
allowed_origins = (
    [origin.strip() for origin in configured_origins.split(",") if origin.strip()]
    if configured_origins is not None
    else ["http://localhost:5173", "http://127.0.0.1:5173"]
)
if "*" in allowed_origins:
    raise ValueError("CORS_ALLOWED_ORIGINS must list explicit origins, not '*'.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

models_path = Path(__file__).resolve().parent / "models" / "ml_models"
model = load_model(models_path / "house_price_model.h5", compile=False)
scaler_X = joblib.load(models_path / "scaler_X.pkl")
scaler_y = joblib.load(models_path / "scaler_y.pkl")


@app.get("/", tags=["health"])
def home():
    return {"message": "ImovelCalc API running"}


@app.post("/calculateImovel", tags=["estimation"], response_model=float)
def calculate_imovel(data: CalculatorRequest) -> float:
    features = np.array([[
        data.LotArea,
        data.OverallQual,
        data.OverallCond,
        data.YearBuilt,
        data.GrLivArea,
    ]])

    features_scaled = scaler_X.transform(features)
    price_scaled = model.predict(features_scaled)
    price = round(float(scaler_y.inverse_transform(price_scaled)[0][0]), 2)
    return price
