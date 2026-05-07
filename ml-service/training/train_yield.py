"""
SkyField AI — Yield Prediction Model Training
Random Forest Regressor on synthetic yield dataset
"""
import os, sys, joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

DATASET_PATH = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'yield_dataset.csv')
MODEL_DIR    = os.path.join(os.path.dirname(__file__), '..', 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

def train_yield_model():
    if not os.path.exists(DATASET_PATH):
        print("Dataset not found - generating...")
        import subprocess
        subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'datasets', 'generate_yield_data.py')])

    df = pd.read_csv(DATASET_PATH)
    print(f"Loaded {len(df)} records")

    soil_enc   = LabelEncoder()
    crop_enc   = LabelEncoder()
    season_enc = LabelEncoder()

    df['soil_encoded']   = soil_enc.fit_transform(df['soil_type'])
    df['crop_encoded']   = crop_enc.fit_transform(df['crop'])
    df['season_encoded'] = season_enc.fit_transform(df['season'])

    features = ['crop_encoded', 'soil_encoded', 'season_encoded', 'temperature', 'humidity', 'rainfall', 'land_size', 'ph']
    X = df[features]
    y = df['yield_per_acre']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(n_estimators=150, max_depth=20, min_samples_split=5, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2  = r2_score(y_test, y_pred)
    print(f"Yield Model - MAE: {mae:.3f}, R2: {r2:.4f}")

    joblib.dump(model,       os.path.join(MODEL_DIR, 'yield_model.pkl'))
    joblib.dump(soil_enc,    os.path.join(MODEL_DIR, 'yield_soil_encoder.pkl'))
    joblib.dump(crop_enc,    os.path.join(MODEL_DIR, 'yield_crop_encoder.pkl'))
    joblib.dump(season_enc,  os.path.join(MODEL_DIR, 'yield_season_encoder.pkl'))
    joblib.dump({'mae': float(mae), 'r2': float(r2), 'features': features,
                 'importances': dict(zip(features, model.feature_importances_.tolist()))},
                os.path.join(MODEL_DIR, 'yield_stats.pkl'))

    print("Yield model saved to models/")
    return r2

if __name__ == '__main__':
    train_yield_model()
