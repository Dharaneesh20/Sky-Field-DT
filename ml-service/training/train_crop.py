"""
SkyField AI — Crop Recommendation Model Training
Random Forest Classifier on synthetic crop dataset
"""
import os, sys, joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

DATASET_PATH = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'crop_dataset.csv')
MODEL_DIR    = os.path.join(os.path.dirname(__file__), '..', 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

def train_crop_model():
    # Auto-generate dataset if missing
    if not os.path.exists(DATASET_PATH):
        print("Dataset not found - generating...")
        import subprocess
        subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'datasets', 'generate_crop_data.py')])

    df = pd.read_csv(DATASET_PATH)
    print(f"Loaded {len(df)} records")

    # Encode soil type
    soil_encoder = LabelEncoder()
    df['soil_encoded'] = soil_encoder.fit_transform(df['soil_type'])

    # Encode target
    crop_encoder = LabelEncoder()
    df['crop_encoded'] = crop_encoder.fit_transform(df['crop'])

    features = ['soil_encoded', 'temperature', 'humidity', 'rainfall', 'ph', 'land_size']
    X = df[features]
    y = df['crop_encoded']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    model = RandomForestClassifier(n_estimators=150, max_depth=20, min_samples_split=5, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Crop Model Accuracy: {accuracy:.4f}")
    print(classification_report(y_test, y_pred, target_names=crop_encoder.classes_))

    # Feature importances
    importances = dict(zip(features, model.feature_importances_.tolist()))

    joblib.dump(model,         os.path.join(MODEL_DIR, 'crop_model.pkl'))
    joblib.dump(soil_encoder,  os.path.join(MODEL_DIR, 'soil_encoder.pkl'))
    joblib.dump(crop_encoder,  os.path.join(MODEL_DIR, 'crop_encoder.pkl'))
    joblib.dump({'accuracy': float(accuracy), 'features': features, 'importances': importances,
                 'n_classes': len(crop_encoder.classes_), 'classes': list(crop_encoder.classes_)},
                os.path.join(MODEL_DIR, 'crop_stats.pkl'))

    print("Crop model saved to models/")
    return accuracy

if __name__ == '__main__':
    train_crop_model()
