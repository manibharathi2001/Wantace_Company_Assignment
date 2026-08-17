# Northline Roofing Cost Estimator

A configuration-driven roofing cost estimator for **Northline Roofing & Exteriors** (Columbus, OH). Homeowners get a ballpark replacement range via a multi-step public form; the business owner manages pricing and questions from a protected admin panel.

## Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **Auth:** JWT (owner panel)

## Prerequisites

- Node.js 18+
- MongoDB running locally (default URI: `mongodb://127.0.0.1:27017/northline_roofing`)

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

The API runs at **http://localhost:3001**.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs at **http://localhost:5173** (proxies `/api` to the backend).

## Default owner credentials

| Field    | Value                  |
|----------|------------------------|
| Email    | `owner@northline.local` |
| Password | `Northline2026!`       |

Change these in `backend/.env` before seeding in production.

## API endpoints

| Method | Path               | Auth   | Description                    |
|--------|--------------------|--------|--------------------------------|
| GET    | `/api/config`      | Public | Active estimator configuration |
| POST   | `/api/leads`       | Public | Submit lead + get estimate     |
| POST   | `/api/auth/login`  | Public | Owner login                    |
| GET    | `/api/admin/config`| JWT    | Full configuration             |
| PUT    | `/api/admin/config`| JWT    | Update config (new version)    |
| GET    | `/api/admin/leads` | JWT    | List captured leads            |

## Running tests

```bash
cd backend
npm test
```

## Project structure

```
Wantace/
├── backend/          Express API, models, calculation service
├── frontend/         React public estimator + owner panel
├── README.md
├── DECISIONS.md
└── AI_LOG.md
```

## Notes

- All pricing, questions, labels, and options are loaded from the API at runtime — the frontend never hardcodes estimator config.
- Estimates are calculated **only on the server**.
- Config changes create a new version; each lead stores the version used.
