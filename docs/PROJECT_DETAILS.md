# AI-Based Micro-Investing Assistant — System & Technical Reference

## 1. Project Overview

The **AI-Based Micro-Investing Assistant** (**Aura AI**) is a full-stack financial diagnostics, goal-based SIP planning, and conversational advisory platform built for Indian retail savers and micro-investors. Starting from everyday monthly cash flow (income, fixed obligations, essential bills, lifestyle spending, and existing emergency buffer), the platform determines whether a user should focus on liquidity stabilization or systematically allocate surplus into diversified micro-investments (as low as ₹10–₹500/month).

The system combines:
1. **Unsupervised Machine Learning (K-Means Clustering)**: Trained on 20,000 samples from the *Indian Personal Finance and Spending Habits* dataset to segment behavioral cash-flow profiles (`Financially Stressed`, `Cautious Saver`, `Investment Ready`, silhouette score `0.5442`).
2. **Deterministic Financial Diagnostics & Guardrails**: A 5-tier health and runway engine (`Financially Stressed`, `Cash-Flow Tight`, `Stable Builder`, `High-Surplus Builder`, `Wealth Accelerator`), emergency-fund sizing rules, and SEBI-compliant policy guardrails that block speculative stock tips or guaranteed return promises.
3. **Resilient Multi-Model NVIDIA NIM Advisory Layer**: OpenAI-compatible NVIDIA NIM reasoning integration using a verified 5-model fallback pool (`nvidia/nemotron-3.5-lightning-30b-a3b` primary), circuit-breaker cooldowns, and deterministic template fallbacks when upstream APIs are unreachable.
4. **Canonical Financial State & Full-Stack Web UI**: Next.js 16 + React 19 dashboard, Recharts analytics, interactive Three.js landing page, goal progress tracking, SIP projections, PDF/CSV exports, and contextual AI chat.

---

## 2. Modular Repository Structure

```text
micro investing/
├── backend/                        # FastAPI API, ML pipeline, SQLite ORM, NIM service
│   ├── artifacts/                  # Serialized ML models & metadata (3-cluster KMeans)
│   │   ├── cluster_evaluation.json
│   │   ├── feature_order.json
│   │   ├── imputer.pkl
│   │   ├── kmeans_model.pkl
│   │   ├── metadata.json
│   │   ├── robust_scaler.pkl
│   │   └── segment_map.json
│   ├── config/                     # Runtime configuration & governance
│   │   ├── model_metadata.py       # Feature/model registry & audit logger
│   │   ├── nim.py                  # NIM model pool, cooldown & token config
│   │   └── settings.py             # Pydantic BaseSettings loading .env
│   ├── models/                     # Data contracts & persistence models
│   │   ├── db_models.py            # SQLAlchemy tables (User, FinancialProfile, Goal, etc.)
│   │   ├── goals.py                # Goal templates & validation models
│   │   ├── ml_pipeline.py          # ClusteringPipeline wrapper for inference
│   │   └── schemas.py              # Pydantic request/response schemas
│   ├── routes/                     # Modular FastAPI routers
│   │   ├── analytics.py            # /analytics/portfolio-growth, risk-metrics, market-context
│   │   ├── api.py                  # /analyze-user, /chat, /demo-profiles
│   │   ├── auth.py                 # JWT auth, register, login, onboard, biometric
│   │   ├── goals.py                # Full CRUD + /goals/{id}/progress + templates
│   │   ├── portfolio.py            # Portfolio overview & asset mix
│   │   ├── profile.py              # /users/me, /users/analysis, /users/onboard*
│   │   ├── reports.py              # PDF/CSV summary & tax report export/download
│   │   ├── sips.py                 # SIP calculator & recurring plan routes
│   │   ├── system.py               # /health and system metadata
│   │   └── transactions.py         # Transaction tracking endpoints
│   ├── scripts/                    # Offline training & artifact initialization
│   │   ├── export_artifacts.py
│   │   ├── init_templates.py
│   │   └── train_model.py          # Reproducible 3-cluster training pipeline
│   ├── services/                   # Domain business logic
│   │   ├── analytics_service.py    # Segment-indexed projections & risk metrics
│   │   ├── goals_service.py        # Goal creation, SIP math & surplus capacity checks
│   │   ├── ml_service.py           # Feature engineering & segment inference
│   │   ├── nim_fallback_service.py # Multi-model NIM reasoning client + circuit breaker
│   │   ├── nim_service.py          # Prompt framing & response normalization
│   │   └── recommendation_service.py # End-to-end diagnostic + allocation synthesizer
│   ├── tests/                      # 85 automated unit & integration pytest tests
│   ├── utils/                      # Financial diagnosis, SIP, liquidity & SEBI guardrails
│   ├── database.py                 # SQLite engine & initial template seeding
│   ├── main.py                     # FastAPI app, CORS, middleware & SlowAPI limiter
│   ├── rate_limit.py               # SlowAPI rate-limiting configuration
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # Environment variable template (no secrets)
│   └── .env                        # Local secrets (gitignored)
├── frontend/                       # Next.js 16.2.4 + React 19.2.4 + Tailwind CSS v4
│   ├── app/
│   │   ├── (app)/                  # Authenticated application shell routes
│   │   │   ├── analysis/page.tsx   # Portfolio analysis, risk metrics, Recharts & AI reasoning
│   │   │   ├── chat/page.tsx       # Aura AI conversational advisor
│   │   │   ├── dashboard/page.tsx  # Wealth pulse, donut breakdown, SIP calc & goals table
│   │   │   ├── goals/page.tsx      # Goal cards, allocation summary & progress logger
│   │   │   ├── profile/page.tsx    # Investor profile & KYC details editor
│   │   │   └── settings/page.tsx   # Notification, security, theme & language preferences
│   │   ├── (auth)/                 # Authentication & onboarding routes
│   │   │   ├── login/page.tsx      # Email/password login + "Join now" inline sign-up
│   │   │   └── onboarding/page.tsx # 3-step cash-flow onboarding + Indian earner presets
│   │   ├── globals.css             # Tailwind v4 theme tokens & shimmer keyframes
│   │   ├── layout.tsx
│   │   └── page.tsx                # Interactive Three.js landing page
│   ├── components/                 # Domain-grouped React components (analytics, chat, dashboard, goals, onboarding, layout, auth, common)
│   ├── hooks/                      # React Query & custom state hooks
│   ├── lib/api/                    # Typed Axios API modules + CanonicalFinancialState builder
│   └── next.config.ts              # Supports local SSR server & static GitHub Pages export
├── ml/
│   └── ml_part.ipynb               # Exploratory notebook & clustering experiments
├── docs/
│   ├── PROJECT_DETAILS.md          # This technical reference
│   └── academic/                   # Academic reports and presentation decks
├── scripts/
│   └── start-dev.ps1               # Windows PowerShell dual-server local launcher
├── .github/workflows/
│   ├── ci.yml                      # Pytest + TypeScript + ESLint + Next.js build CI
│   └── pages.yml                   # Static Next.js export deployment to GitHub Pages (from main)
└── render.yaml                     # Render Python web service deployment blueprint
```

---

## 3. Core Architecture & Data Flow

```text
Next.js 16 Frontend (Port 3000)
   │  CanonicalFinancialState (FinancialStateProvider)
   │  Axios Bearer JWT Client -> NEXT_PUBLIC_API_URL
   ▼
FastAPI Backend (Port 8001)
   ├── Security Middleware: RequestLogging + ExceptionHandler + CORS + SlowAPI
   ├── Deterministic Pipeline:
   │     InputValidator ─▶ FeatureEngineering (ratios) ─▶ SimpleImputer + RobustScaler ─▶ KMeans (k=3)
   │                                                                                         │
   │     FinancialDiagnosis (5-tier state + 6-month runway) ─▶ GoalAllocation + SIP ────────┤
   │                                                                                         ▼
   └── Persistence & Advisory:
         ├── SQLAlchemy + SQLite (users, financial_profiles, goals, goal_progress, goal_templates)
         └── NIMFallbackService (5 verified reasoning models + 5m cooldown) + PolicyGuardrails
```

### Hybrid Decision Flow
1. **Onboarding & Canonical Snapshot**: User completes `/onboarding` (either manual cash flow or one of three positive-surplus Indian presets: `Student` ₹15,000/mo, `Working Professional` ₹50,000/mo, `Good Earner` ₹1,50,000/mo). Backend stores the profile in SQLite (`financial_profiles`) and flags `is_onboarded = True`.
2. **Feature Engineering & ML Segmentation**: `utils/feature_engineering.py` computes `Savings_Ratio`, `Expense_Ratio`, essential/discretionary/fixed-obligation ratios, and dependency burden. The `ClusteringPipeline` imputes and robustly scales `["Savings_Ratio", "Expense_Ratio"]` to assign one of 3 trained K-Means clusters (`Financially Stressed`, `Cautious Saver`, `Investment Ready`).
3. **Health Diagnosis & Liquidity Gate**: `utils/financial_diagnosis.py` (`FinancialState`: `Financially Stressed`, `Cash-Flow Tight`, `Stable Builder`, `High-Surplus Builder`, `Wealth Accelerator`) and `utils/liquidity_rules.py` evaluate emergency runway and debt load, capping speculative allocation when liquidity is under 3–6 months of essential expenses.
4. **Conversational Advisory (`POST /api/v1/chat`)**: Pulls the authenticated user's real DB profile, financial snapshot, and goals, runs SEBI/policy guardrails (`utils/policy_guardrails.py`), queries NVIDIA NIM (`max_tokens >= 2048` with `chat_template_kwargs: {"enable_thinking": False}` on `nvidia/*` models and strict `msg.get("content")` extraction), and falls back across healthy models or structured deterministic advice if all external endpoints degrade.

---

## 4. Machine Learning Model & Empirical Evaluation

### 4.1 Model Architecture & Preprocessing Pipeline
- **Task**: Unsupervised behavioral investor segmentation + hybrid rule-based override engine (`backend/models/ml_pipeline.py`, `backend/scripts/train_model.py`).
- **Algorithm**: `sklearn.cluster.KMeans(n_clusters=3, random_state=42, n_init=10, max_iter=300)` — converged in `5` iterations.
- **Training Dataset**: *Indian Personal Finance and Spending Habits* (`shriyashjagtap/indian-personal-finance-and-spending-habits`, **`n_samples = 20,000`**).
- **Engineered Input Features (`backend/artifacts/feature_order.json`)**:
  1. `Savings_Ratio = (Income - Total_Expenses) / (Income + 1e-9)` (clipped to `[-1.0, 1.5]`)
  2. `Expense_Ratio = Total_Expenses / (Income + 1e-9)` (clipped to `[0.0, 1.5]`)
- **Preprocessing**:
  - `SimpleImputer(strategy="median")` — learned medians: `Savings_Ratio = 0.2649`, `Expense_Ratio = 0.7351`.
  - `RobustScaler()` — learned centers `[0.2649, 0.7351]` and IQR scales `[0.1380, 0.1380]` (robust to extreme high-income/spending outliers). Fitted on `X.values` so inference avoids feature-name mismatch warnings.

### 4.2 Cluster Evaluation Metrics (`backend/artifacts/cluster_evaluation.json` & `metadata.json`)

Multi-$k$ empirical sweep across $k = 2 \dots 6$ on the 20,000 scaled samples:

| $k$ (Clusters) | Silhouette Score | Inertia (WCSS) | Notes |
|---|---|---|---|
| `k = 2` | `0.5940` | `6320.23` | Empirical max-silhouette split on 2 collinear ratios |
| **`k = 3` (Production)** | **`0.5442`** | **`3389.31`** | **Selected for 3 actionable investor personas; 46.4% inertia drop vs $k=2$** |
| `k = 4` | `0.5438` | `1941.18` | Marginal silhouette drop (`-0.0004`) |
| `k = 5` | `0.5248` | `1336.23` | Over-fragmented middle tier |
| `k = 6` | `0.5240` | `948.08` | Diminishing returns |

- **Stability Analysis (`ClusterEvaluator.analyze_stability`, 10 random seeds)**: Mean silhouette = `0.5940`, standard deviation = `5.43e-6` (evaluated at `optimal_k = 2` across 10 seeds, confirming near-zero seed variance).
- **Diagnostic Split (at `optimal_k = 2`)**: `Cluster 0` (`n = 11,141`, higher savings) vs `Cluster 1` (`n = 8,859`, financially strained).

### 4.3 Production 3-Cluster Centroids & Segment Mapping (`segment_map.json`)

| Cluster ID | Segment Name | Raw Centroid (`Savings_Ratio`, `Expense_Ratio`) | Recommended Plan | Investment Appetite & Multiplier |
|---|---|---|---|---|
| `1` | `Financially Stressed` | `10.74%` savings / `89.26%` expenses | Debt Management & Stabilization | Zero (`0.0` multiplier; build emergency fund) |
| `2` | `Cautious Saver` | `22.82%` savings / `77.18%` expenses | Conservative SIP (Index / Liquid Funds) | Low-to-Medium (`0.2` multiplier) |
| `0` | `Investment Ready` | `34.56%` savings / `65.44%` expenses | Moderate-to-Aggressive SIP | High (`0.4` multiplier) |

### 4.4 Hybrid Rule Overrides & 5-Tier Financial Diagnosis
- **Rule Overrides (`MicroInvestmentAssistant._apply_rule_overrides`)**:
  - `Wealth Accelerator`: `income >= ₹5,00,000` and `savings_ratio >= 80%` (cap multiplier `0.85`).
  - `Aggressive Growth`: `income >= ₹5,00,000` and `savings_ratio >= 50%` (cap multiplier `0.70`).
  - `Balanced Builder`: `income >= ₹2,50,000` and `savings_ratio >= 40%` (cap multiplier `0.55`).
- **5-Tier Health Diagnosis (`utils/financial_diagnosis.py`)**: Assigns `Financially Stressed`, `Cash-Flow Tight`, `Stable Builder`, `High-Surplus Builder`, or `Wealth Accelerator` along with a 0–100 financial health score and emergency-runway alerts.

---

## 5. NVIDIA NIM Multi-Model Advisory Pool

Configured in `backend/config/nim.py` and `backend/services/nim_fallback_service.py`:

| Priority | Model ID | Notes |
|---|---|---|
| Primary (`NIM_MODEL`) | `nvidia/nemotron-3.5-lightning-30b-a3b` | Low-latency reasoning model; default for chat & explanations |
| Fallback 1 | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` | Compact reasoning fallback |
| Fallback 2 | `nvidia/nemotron-3.5-super-vl-120b-a12b` | High-capacity multimodal reasoning fallback |
| Fallback 3 | `nvidia/nemotron-3-ultra-550b-a55b` | Flagship deep reasoning model |
| Fallback 4 | `stepfun-ai/step-5-preview` | Cross-provider diverse reasoning fallback |

- **Resilience Rules**: Permanent client errors (`401`, `403`, `404`, `410`) immediately place a model in cooldown (`300s`); transient timeouts/429s trigger rapid failover to the next healthy model, and if no live API key or healthy upstream is available, deterministic financial templates take over seamlessly.
- **Security**: `NVIDIA_NIM_API_KEY` is read strictly from environment variables (`backend/.env` locally) and never committed to git or bundled into the frontend.

---

## 6. Database Schema (SQLite + SQLAlchemy)

Persisted in `backend/micro_invest.db` (excluded from git tracking via `.gitignore`):

| Table | Purpose |
|---|---|
| `users` | Auth credentials (`bcrypt` hash), identity metadata, `kyc_verified`, `is_onboarded`, `is_active` |
| `financial_profiles` | Monthly income, expenses, savings rate, ML segment, risk tolerance, full JSON cash-flow snapshot |
| `goals` | Financial goal targets, `current_amount`, suggested SIP, `timeline_months`, `target_date`, `priority`, `category`, `status`, `achieved` |
| `goal_progress` | Immutable per-contribution audit trail (`amount_added`, `previous_amount`, `new_amount`, completion %) linked to `goals` |
| `goal_templates` | Pre-seeded default templates initialized automatically via `init_db()` |

---

## 7. API Endpoints Reference

Base URL (local): `http://localhost:8001` (routers mounted under `/api/v1` except `/health`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service liveness & environment check |
| `POST` | `/api/v1/auth/register` | Create user account & issue JWT bearer token |
| `POST` | `/api/v1/auth/login` | Authenticate email/password & return JWT + user summary |
| `GET` | `/api/v1/auth/me` | Return authenticated user identity & onboarding status |
| `POST` | `/api/v1/auth/logout` | Session sign-out confirmation |
| `GET` | `/api/v1/users/me` | Fetch investor profile + KYC details |
| `PUT` | `/api/v1/users/me` | Update profile fields & risk tolerance |
| `POST` | `/api/v1/users/onboard` | Complete full identity + financial onboarding & run analysis |
| `POST` | `/api/v1/users/onboard-financial` | Financial-only onboarding / preset update |
| `GET` | `/api/v1/users/onboarding/status` | Check whether onboarding snapshot exists |
| `GET` | `/api/v1/users/analysis` | Retrieve computed snapshot, ML segment, score, alerts & reasoning |
| `POST` | `/api/v1/analyze-user` | Direct stateless financial analysis & SIP recommendation |
| `POST` | `/api/v1/chat` | Context-aware AI advisor chat (with SEBI guardrails + DB goals/profile) |
| `GET` | `/api/v1/demo-profiles` | Positive-surplus Indian demo presets (`student`, `working`, `good_earner`) |
| `GET` / `POST` | `/api/v1/goals` | List sorted/paginated goals or create a goal (validated against surplus capacity) |
| `GET` / `PUT` / `DELETE` | `/api/v1/goals/{id}` | Retrieve, update, or delete user-owned goal |
| `POST` | `/api/v1/goals/{id}/progress` | Log monetary progress contribution toward a goal |
| `GET` | `/api/v1/analytics/portfolio-growth` | Segment-calibrated time-series wealth projection |
| `GET` | `/api/v1/analytics/risk-metrics` | Sharpe, Sortino, Max Drawdown, Alpha, Beta, StdDev, VaR 95% |
| `GET` | `/api/v1/analytics/market-context` | Nifty 50, Sensex, India VIX & sector performance snapshot |
| `GET` | `/api/v1/analytics/asset-allocation` | Recommended equity/debt/liquid split by user segment |
| `POST` / `GET` | `/api/v1/reports/export` & `/download/{id}` | Generate and download `.pdf` or `.csv` financial/tax reports |

---

## 8. Security & Regulatory Guardrails

- **SEBI-Safe Advisory Guardrails (`backend/utils/policy_guardrails.py`)**: Intercepts and rejects guaranteed-return claims, speculative single-stock tips, and unsafe leverage advice before surfacing chat outputs.
- **Auth & Authorization**: JWT signing (`python-jose`) with `bcrypt` password hashing, strict ownership verification on user/goal endpoints (preventing IDOR), and SlowAPI rate limiting.
- **Secret Hygiene**: `.env` and `*.db` are gitignored; `.env.example` contains placeholder values only.

---

## 9. Testing, CI/CD & Deployment

### Automated Test Suite
- **Backend (`cd backend; python -m pytest -v`)**: **85 tests** spanning ML clustering, feature engineering, input validation, liquidity rules, goal capacity math, goal routes, and FastAPI endpoint/chat tests using isolated in-memory SQLite fixtures.
- **Frontend (`cd frontend`)**:
  - `npx tsc --noEmit`: Strict TypeScript verification
  - `npm run lint`: ESLint 9 checks across `app/`, `components/`, `hooks/`, `lib/`
  - `npm run build`: Next.js 16 production build across all 12 routes

### Continuous Integration & Deployment
- **GitHub Actions CI (`.github/workflows/ci.yml`)**: Automatically executes backend `pytest` and frontend `tsc`, `lint`, and `build` on pushes and PRs to `main` and `testing`.
- **GitHub Pages (`.github/workflows/pages.yml`)**: Automatically builds a static Next.js export (`GITHUB_PAGES=true`) and deploys the public UI from the `main` branch. Configure `vars.NEXT_PUBLIC_API_URL` in GitHub Repository Variables to point the hosted frontend to your live backend URL.
- **Backend Hosting (`render.yaml`)**: Blueprint configured for Render Python Web Services (`uvicorn main:app --host 0.0.0.0 --port $PORT`, health check `/health`).
