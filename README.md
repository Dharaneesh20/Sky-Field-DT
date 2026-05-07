# 🌾 SkyField AI — Smart Agriculture Platform

An intelligent farming assistant platform for Indian farmers, converting weather, soil, and crop data into actionable farming advice.

## 🏗️ Architecture

```
AG-SkyField AI/
├── frontend/          React + Vite + Tailwind + Framer Motion
├── server/            Node.js + Express + MongoDB
└── ml-service/        Python FastAPI + Scikit-learn
```

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally on port 27017

---

### 1. Backend (Node.js + Express)

```bash
cd server
# .env is already created with defaults
npm install
npm run dev
# Runs on http://localhost:5000
```

---

### 2. ML Service (Python FastAPI)

```bash
cd ml-service

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt

# Start the service (auto-trains models on first run)
cd api
uvicorn main:app --reload --port 8000
# Runs on http://localhost:8000
```

> **First run**: The ML service will automatically generate 10,000 synthetic crop records and 8,000 yield records, then train Random Forest models. This takes ~60 seconds.

---

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install    # already done if you followed steps
npm run dev
# Runs on http://localhost:5173
```

---

## 🌐 URLs

| Service   | URL                         |
|-----------|------------------------------|
| Frontend  | http://localhost:5173        |
| Backend   | http://localhost:5000/api    |
| ML Service| http://localhost:8000        |
| Health    | http://localhost:5000/api/health |
| ML Health | http://localhost:8000/health |
| ML Docs   | http://localhost:8000/docs   |

---

## 🔑 Environment Variables

Copy `.env.example` and fill in your values:

| Variable              | Description                          | Default |
|----------------------|--------------------------------------|---------|
| `PORT`               | Backend server port                  | 5000    |
| `MONGO_URI`          | MongoDB connection string            | `mongodb://localhost:27017/skyfield` |
| `JWT_SECRET`         | JWT signing secret (change this!)    | —       |
| `OPENWEATHER_API_KEY`| OpenWeatherMap API key (optional)    | mock data used if missing |
| `ML_SERVICE_URL`     | FastAPI ML service URL               | `http://localhost:8000` |
| `CLIENT_URL`         | Frontend URL for CORS                | `http://localhost:5173` |

---

## 🤖 ML Service API

| Endpoint         | Method | Description                     |
|-----------------|--------|---------------------------------|
| `/predict-crop`  | POST   | Crop recommendation             |
| `/predict-yield` | POST   | Yield prediction                |
| `/train-model`   | POST   | Retrain models                  |
| `/model-stats`   | GET    | Accuracy metrics                |
| `/docs`          | GET    | Interactive API documentation   |

### Crop Prediction Request
```json
{
  "soil_type": "Loamy",
  "temperature": 28.5,
  "humidity": 72,
  "rainfall": 120,
  "land_size": 2.5,
  "ph": 6.5
}
```

### Yield Prediction Request
```json
{
  "crop": "Rice",
  "soil_type": "Clay",
  "season": "Kharif",
  "temperature": 30,
  "humidity": 80,
  "rainfall": 160,
  "land_size": 3,
  "ph": 6.2
}
```

---

## 🗂️ Backend API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
PUT    /api/auth/profile

GET    /api/weather/:location
GET    /api/weather/forecast/:location

POST   /api/crop/recommend
GET    /api/crop/history

POST   /api/yield/predict
GET    /api/yield/history

GET    /api/market/prices
GET    /api/market/trends/:crop
GET    /api/market/predict/:crop

GET    /api/alerts
PUT    /api/alerts/:id/read
PUT    /api/alerts/read-all

POST   /api/chat/message
GET    /api/chat/history

POST   /api/reports/generate
GET    /api/reports
GET    /api/reports/:id
```

---

## 🌿 Features

- ✅ JWT Authentication with bcrypt password hashing
- ✅ Crop Recommendation (Random Forest Classifier, 10K synthetic records)
- ✅ Yield Prediction (Random Forest Regressor, 8K synthetic records)
- ✅ Weather Integration (OpenWeatherMap + MongoDB cache + realistic mock)
- ✅ Market Analysis (synthetic mandi data + 30-day price forecast)
- ✅ AI Chatbot (rule-based, Tamil + English, 8 topic categories)
- ✅ PDF Report Generation (html2canvas + jsPDF)
- ✅ Offline Dashboard Caching (localStorage)
- ✅ Dark / Light Mode
- ✅ Mobile Responsive UI
- ✅ Rate Limiting (200 req/15min)
- ✅ Request Logging

---

## 🧪 ML Model Details

| Model               | Algorithm             | Dataset   | Accuracy |
|--------------------|-----------------------|-----------|---------|
| Crop Recommendation | Random Forest Classifier | 10,000 records | ~92% |
| Yield Prediction    | Random Forest Regressor  | 8,000 records  | R² ~0.87 |

**Crops supported:** Rice, Wheat, Cotton, Sugarcane, Maize, Groundnut, Tomato, Onion  
**Soil types:** Clay, Sandy, Loamy, Black Soil, Red Soil

---

## 🛣️ Roadmap

- [ ] Real IMD weather API integration
- [ ] Agmarknet real mandi prices
- [ ] LLM-powered chatbot (GPT/Gemini integration ready)
- [ ] Mobile app (React Native)
- [ ] SMS alerts for farmers without smartphones
- [ ] Offline-first PWA

---

## 🤝 UN SDG Alignment

- **SDG 2** — Zero Hunger: Better yields through data-driven farming
- **SDG 8** — Decent Work: Farmer income growth through market intelligence  
- **SDG 13** — Climate Action: Weather-smart farming decisions
- **SDG 15** — Life on Land: Sustainable soil management

---

*Built with ❤️ for Indian Farmers · Tamil Nadu, India*
