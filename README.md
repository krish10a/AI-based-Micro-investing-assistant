# Micro-Investing Assistant

AI-powered micro-investing, goal-based financial planning, and portfolio analytics platform built with **FastAPI**, **scikit-learn**, **NVIDIA NIM**, and **Next.js 16**.

## Project Structure

```text
micro investing/
├── backend/              # FastAPI API, ML pipeline, RAG & NIM services, SQLite DB
│   ├── artifacts/        # Trained ML artifacts (KMeans, scaler, imputer, feature order)
│   ├── config/           # Settings, NIM configuration, model metadata & audit logging
│   ├── models/           # SQLAlchemy ORM models, Pydantic schemas, ML pipeline
│   ├── routes/           # Modular API endpoints (auth, goals, analytics, portfolio, etc.)
│   ├── scripts/          # Model training, artifact export, DB template initialization
│   ├── services/         # Business logic, RAG, NIM, goals & analytics services
│   ├── tests/            # Pytest suite
│   └── utils/            # Financial diagnosis, SIP calculator, liquidity & policy rules
├── frontend/             # Next.js 16 + React 19 + Tailwind CSS v4 + Recharts + Three.js
│   ├── app/              # App Router pages ((app), (auth), root landing)
│   ├── components/       # Modular UI components grouped by domain
│   ├── hooks/            # Custom React hooks for API & state
│   ├── lib/              # Axios API client, domain endpoints, validation helpers
│   └── public/           # Static assets and i18n locale files
├── ml/                   # ML experimentation & training notebook
├── docs/                 # Architecture, implementation plans, contracts & academic files
└── scripts/              # Developer utility scripts (e.g., local dev launcher)
```

## Running Locally

### Quick Start (Windows PowerShell)
```powershell
.\scripts\start-dev.ps1
```

### Manual Setup

#### 1. Backend (Port `8001`)
```powershell
cd backend
pip install -r requirements.txt
# Configure backend/.env (copy from .env.example if needed)
python -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```
- API Docs: `http://localhost:8001/docs`
- Health Check: `http://localhost:8001/health`

#### 2. Frontend (Port `3000`)
```powershell
cd frontend
npm install
# Ensure frontend/.env.local has: NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
npm run dev
```
- Web App: `http://localhost:3000`
