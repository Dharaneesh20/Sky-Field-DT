"""
SkyField AI — Synthetic Yield Dataset Generator
Generates 8,000 realistic yield records for Indian farming
"""
import numpy as np
import pandas as pd
import os

np.random.seed(123)
N = 8000

# Realistic yield ranges (tonnes/acre) for Indian conditions
YIELD_PROFILES = {
    'Rice':      {'yield_range': (1.2, 3.8), 'temp_opt': (28, 32), 'rain_opt': (150, 200), 'humidity_opt': (75, 90)},
    'Wheat':     {'yield_range': (1.0, 3.0), 'temp_opt': (15, 22), 'rain_opt': (50, 100),  'humidity_opt': (55, 70)},
    'Cotton':    {'yield_range': (0.25, 0.9), 'temp_opt': (28, 35), 'rain_opt': (80, 140),  'humidity_opt': (50, 70)},
    'Sugarcane': {'yield_range': (18, 45),   'temp_opt': (30, 36), 'rain_opt': (130, 180),  'humidity_opt': (70, 85)},
    'Maize':     {'yield_range': (1.2, 3.2), 'temp_opt': (24, 30), 'rain_opt': (70, 110),   'humidity_opt': (60, 75)},
    'Groundnut': {'yield_range': (0.7, 1.9), 'temp_opt': (28, 33), 'rain_opt': (60, 110),   'humidity_opt': (55, 70)},
    'Tomato':    {'yield_range': (7, 22),    'temp_opt': (22, 28), 'rain_opt': (60, 100),    'humidity_opt': (65, 80)},
    'Onion':     {'yield_range': (5, 18),    'temp_opt': (20, 26), 'rain_opt': (40, 80),     'humidity_opt': (60, 75)},
}

SOIL_FACTOR = {'Clay': 1.0, 'Sandy': 0.88, 'Loamy': 1.12, 'Black Soil': 1.08, 'Red Soil': 0.92}
SEASON_FACTOR = {'Kharif': 1.0, 'Rabi': 0.95, 'Zaid': 0.85, 'Year-round': 1.05}

records = []
crops = list(YIELD_PROFILES.keys())
samples_per_crop = N // len(crops)

for crop, profile in YIELD_PROFILES.items():
    for _ in range(samples_per_crop):
        soil     = np.random.choice(list(SOIL_FACTOR.keys()))
        season   = np.random.choice(list(SEASON_FACTOR.keys()))
        temp     = np.random.uniform(10, 42)
        humidity = np.random.uniform(30, 95)
        rainfall = np.random.uniform(20, 280)
        land     = np.random.uniform(0.5, 15.0)
        ph       = np.random.uniform(5.0, 8.5)

        # Compute yield based on optimal conditions
        base_yield = np.random.uniform(*profile['yield_range'])
        
        # Temperature factor
        t_opt_min, t_opt_max = profile['temp_opt']
        if t_opt_min <= temp <= t_opt_max:
            t_factor = 1.0
        else:
            t_factor = max(0.6, 1.0 - 0.03 * min(abs(temp - t_opt_min), abs(temp - t_opt_max)))

        # Rainfall factor
        r_opt_min, r_opt_max = profile['rain_opt']
        if r_opt_min <= rainfall <= r_opt_max:
            r_factor = 1.0
        else:
            r_factor = max(0.65, 1.0 - 0.015 * min(abs(rainfall - r_opt_min), abs(rainfall - r_opt_max)))

        # Humidity factor
        h_opt_min, h_opt_max = profile['humidity_opt']
        h_factor = 1.0 if h_opt_min <= humidity <= h_opt_max else 0.9

        final_yield = base_yield * t_factor * r_factor * h_factor * SOIL_FACTOR[soil] * SEASON_FACTOR[season]
        final_yield = max(profile['yield_range'][0] * 0.5, final_yield + np.random.normal(0, 0.05 * base_yield))

        records.append({
            'crop': crop, 'soil_type': soil, 'season': season,
            'temperature': round(temp, 1), 'humidity': round(humidity, 1),
            'rainfall': round(rainfall, 1), 'land_size': round(land, 1),
            'ph': round(ph, 1), 'yield_per_acre': round(max(0.1, final_yield), 2),
        })

df = pd.DataFrame(records).sample(frac=1, random_state=42).reset_index(drop=True)
output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yield_dataset.csv')
df.to_csv(output_path, index=False)
print(f"✅ Yield dataset generated: {len(df)} records → {output_path}")
print(df.groupby('crop')['yield_per_acre'].describe())
