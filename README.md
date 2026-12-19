# DataDash — Analytics Dashboard

An interactive analytics dashboard with charts, filters, and live SQL-backed queries. Demonstrates aggregation queries, filter composition, and a polished React data-viz UI.

> **Stack:** React 18 + Vite + Recharts · Flask 3 (Python 3.11) · PostgreSQL 15

## Live demo
- Frontend: https://datadash-tawny.vercel.app (demo mode: works in the browser with no server)
- API: `https://datadash-api.onrender.com`

## Start here (Windows, one click)

1. Install and open [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Double-click **`Start DataDash.bat`**. The first start takes a few minutes and fills the database
   with 5,000 sample orders.
3. Your browser opens http://localhost:5173.
4. When you are done, double-click **`Stop DataDash.bat`**. Your data is kept.

## Tests

Every push and pull request runs the API tests (against a real PostgreSQL) and the frontend build on
GitHub Actions. To run the API tests yourself (they reseed the database):

```bash
docker compose up -d db
cd backend && pip install -r requirements-dev.txt && python -m pytest
```

---

## 1. Requirements analysis

### Problem
Recruiters want to see SQL skill, not just CRUD. DataDash exposes a sample sales dataset (orders, products, customers) and serves aggregate metrics with date and category filters, rendered as interactive charts.

### Functional requirements
| ID | Requirement |
|----|-------------|
| FR-1 | Dashboard shows KPI cards: total revenue, total orders, avg order value, active customers |
| FR-2 | Line chart of daily revenue over a selectable date range |
| FR-3 | Bar chart of revenue by product category |
| FR-4 | Pie chart of revenue share by top 5 customers |
| FR-5 | Filter bar: date range + category dropdown applies to all charts |
| FR-6 | Drill-down: clicking a category filters the dashboard to that category |
| FR-7 | Seed script populates ~5,000 orders so charts feel real |

### Non-functional requirements
- All aggregates run as parameterized SQL with proper indexes (date, category).
- API responds in < 300ms for the seeded dataset on local Postgres.
- Charts are responsive and recolor in dark/light theme.

---

## 2. User stories

| ID | As a... | I want... | Acceptance criteria |
|----|---------|-----------|---------------------|
| US-1 | analyst | to see headline numbers at a glance | KPI cards render on load |
| US-2 | analyst | to change the date range | All four charts re-fetch and re-render |
| US-3 | analyst | to focus on one product category | Filter applies to KPIs and charts |
| US-4 | analyst | to drill into a category from the bar chart | Clicking a bar sets the category filter |
| US-5 | analyst | to see top customers | Pie chart displays top 5 by revenue |
| US-6 | analyst on mobile | the dashboard to remain readable | Layout collapses to single column < 768px |

---

## 3. Architecture

```
React + Recharts  ── REST/JSON ──►  Flask  ── psycopg ──►  PostgreSQL
   (Vercel)                       (Render)                (Render)
```

### Endpoints
| Method | Path | Query params | Returns |
|--------|------|--------------|---------|
| GET | /api/kpis | from, to, category? | { revenue, orders, aov, customers } |
| GET | /api/revenue/daily | from, to, category? | [{ date, revenue }] |
| GET | /api/revenue/by-category | from, to | [{ category, revenue }] |
| GET | /api/revenue/top-customers | from, to, category?, limit=5 | [{ customer, revenue }] |
| GET | /api/categories | — | [string] |

---

## 4. Project layout

```
datadash/
├── backend/
│   ├── app/
│   │   ├── __init__.py        # Flask factory
│   │   ├── db.py              # connection helper
│   │   ├── routes.py          # /api/*
│   │   └── queries.py         # SQL strings + helpers
│   ├── seed.py                # generates ~5000 sample orders
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/{App.jsx, components/{Filters,Kpis,RevenueLine,CategoryBar,TopCustomers}.jsx, api/client.js}
│   ├── package.json
│   └── vite.config.js
├── database/schema.sql
└── README.md
```

---

## 5. Local development

```bash
# 1. Database
createdb datadash
psql datadash -f database/schema.sql

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/datadash
python seed.py                            # one-time seed
flask --app app run --debug --port 5000   # http://localhost:5000

# 3. Frontend
cd ../frontend
npm install
echo "VITE_API_URL=http://localhost:5000" > .env.local
npm run dev                                # http://localhost:5173
```

---

## 6. Deployment
- Backend → Render (Python web service): build `pip install -r requirements.txt`, start `gunicorn 'app:create_app()' --bind 0.0.0.0:$PORT`.
- Frontend → Vercel (auto Vite detect).
- Run `python seed.py` once against the Render database.
