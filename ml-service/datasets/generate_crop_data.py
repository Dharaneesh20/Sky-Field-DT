"""
SkyField AI — Synthetic Crop Dataset Generator
Generates 10,000 realistic records for Indian farming conditions
"""
import numpy as np
import pandas as pd
import os

np.random.seed(42)
N = 10000

# Soil types with numeric encoding
SOIL_TYPES = ['Clay', 'Sandy', 'Loamy', 'Black Soil', 'Red Soil']

# Realistic crop parameters for Indian conditions
CROP_PROFILES = {
    'Rice':      {'temp': (22, 35), 'humidity': (70, 95), 'rainfall': (100, 250), 'ph': (5.5, 7.0), 'soils': ['Clay', 'Loamy']},
    'Wheat':     {'temp': (12, 25), 'humidity': (50, 75), 'rainfall': (30, 100),  'ph': (6.0, 7.5), 'soils': ['Loamy', 'Clay', 'Sandy']},
    'Cotton':    {'temp': (25, 38), 'humidity': (40, 70), 'rainfall': (60, 150),  'ph': (6.0, 8.0), 'soils': ['Black Soil', 'Loamy']},
    'Sugarcane': {'temp': (27, 38), 'humidity': (60, 90), 'rainfall': (100, 200), 'ph': (6.5, 7.5), 'soils': ['Loamy', 'Clay', 'Black Soil']},
    'Maize':     {'temp': (20, 32), 'humidity': (50, 80), 'rainfall': (60, 120),  'ph': (5.5, 7.0), 'soils': ['Sandy', 'Loamy', 'Red Soil']},
    'Groundnut': {'temp': (25, 35), 'humidity': (45, 70), 'rainfall': (50, 125),  'ph': (5.5, 7.0), 'soils': ['Sandy', 'Red Soil', 'Loamy']},
    'Tomato':    {'temp': (20, 30), 'humidity': (60, 80), 'rainfall': (40, 120),  'ph': (5.5, 7.0), 'soils': ['Loamy', 'Sandy', 'Red Soil']},
    'Onion':     {'temp': (13, 28), 'humidity': (50, 75), 'rainfall': (30, 100),  'ph': (6.0, 7.5), 'soils': ['Loamy', 'Sandy', 'Red Soil']},
}

records = []
crops = list(CROP_PROFILES.keys())
samples_per_crop = N // len(crops)

for crop, profile in CROP_PROFILES.items():
    for _ in range(samples_per_crop):
        # Use preferred soil 70% of time, random 30%
        if np.random.random() < 0.7:
            soil = np.random.choice(profile['soils'])
        else:
            soil = np.random.choice(SOIL_TYPES)

        temp_noise = np.random.normal(0, 2)
        hum_noise  = np.random.normal(0, 5)
        rain_noise = np.random.normal(0, 15)

        temp     = np.clip(np.random.uniform(*profile['temp']) + temp_noise, 10, 45)
        humidity = np.clip(np.random.uniform(*profile['humidity']) + hum_noise, 20, 100)
        rainfall = np.clip(np.random.uniform(*profile['rainfall']) + rain_noise, 20, 300)
        ph       = np.clip(np.random.uniform(*profile['ph']), 4.5, 8.5)
        land     = np.random.uniform(0.5, 10.0)

        records.append({
            'soil_type': soil,
            'temperature': round(temp, 1),
            'humidity': round(humidity, 1),
            'rainfall': round(rainfall, 1),
            'ph': round(ph, 1),
            'land_size': round(land, 1),
            'crop': crop,
        })

df = pd.DataFrame(records).sample(frac=1, random_state=42).reset_index(drop=True)

os.makedirs(os.path.dirname(os.path.abspath(__file__)), exist_ok=True)
output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crop_dataset.csv')
df.to_csv(output_path, index=False)
print(f"✅ Crop dataset generated: {len(df)} records → {output_path}")
print(df['crop'].value_counts())
