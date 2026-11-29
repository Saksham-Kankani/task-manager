# Task Manager

A full-stack task manager built with **React**, **Node.js + Express** and **PostgreSQL**, following a **3-tier architecture**.

**Live demo:** [https://task-manager-web-mv48.onrender.com](https://task-manager-web-mv48.onrender.com)

> Hosted on Render's free plan: the first request after a period of inactivity can take about a minute while the API wakes up.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Saksham-Kankani/task-manager)

## Architecture

```
┌─────────────────────────────┐
│  Tier 1: Presentation       │  frontend/  (React + Vite)
│  Login, Register, Dashboard │
└──────────────┬──────────────┘
               │ HTTP / JSON  (JWT in Authorization header)
┌──────────────▼──────────────┐
│  Tier 2: Application        │  backend/  (Node.js + Express)
│  API Gateway (app.js)       │  helmet, CORS, rate limit, logging, JSON parsing
│   → Routes → Validators     │
│   → Controllers → Services  │  business logic
│   → Repositories            │  SQL queries only
└──────────────┬──────────────┘
               │ pg (parameterized queries)
┌──────────────▼──────────────┐
│  Tier 3: Data               │  PostgreSQL
│  users, tasks tables        │  primary keys, FK, UNIQUE, CHECK constraints
└─────────────────────────────┘
```

## Folder structure

```
task-manager/
├── backend/
│   ├── database/
│   │   ├── schema.sql            # tables, constraints, indexes
│   │   └── init.js               # creates tables (npm run db:init)
│   ├── src/
│   │   ├── config/               # env loading, DB pool, CORS options
│   │   ├── middleware/           # auth (JWT), validation, error handler
│   │   ├── validators/           # express-validator rules
│   │   ├── routes/               # URL → controller mapping
│   │   ├── controllers/          # request / response handling
│   │   ├── services/             # business logic
│   │   ├── repositories/         # database queries
│   │   ├── utils/                # AppError
│   │   └── app.js                # API gateway
│   ├── server.js                 # entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── services/             # axios instance + API calls (authApi, taskApi)
    │   ├── routes/               # AppRoutes + ProtectedRoute / PublicRoute guards
    │   ├── context/              # AuthContext (logged-in user)
    │   ├── components/           # Navbar, TaskForm, TaskItem, TaskFilters
    │   ├── pages/                # Login, Register, Dashboard
    │   ├── utils/                # client-side validators
    │   ├── App.jsx               # providers + router
    │   └── index.css
    └── .env.example
```

## Getting started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Create the database

```bash
createdb task_manager
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # then edit DB_PASSWORD and JWT_SECRET
npm install
npm run db:init           # creates the tables
npm run dev               # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

> The backend creates the tables automatically when it starts, so `npm run db:init` is optional.

## Deployment

The app deploys to [Render](https://render.com) with one click, using the blueprint in [`render.yaml`](render.yaml). It creates all 3 tiers:

| Tier | Render service | Notes |
|---|---|---|
| Presentation | `task-manager-web` (static site) | React build, all routes rewritten to `index.html` |
| Application | `task-manager-api` (Node web service) | `JWT_SECRET` generated automatically, health check at `/api/health` |
| Data | `task-manager-db` (PostgreSQL) | Tables created on first start |

Steps:
1. Click the **Deploy to Render** button above and sign in with GitHub.
2. Render asks for two values. Services are normally named `https://<service-name>.onrender.com`:
   - `CLIENT_URL` → `https://task-manager-web.onrender.com`
   - `VITE_API_URL` → `https://task-manager-api.onrender.com/api`
3. Click **Apply**. Render builds the database, API and frontend (about 5 minutes).
4. Compare the real URLs shown on each service's page with what you entered. If Render added a suffix
   (e.g. `task-manager-api-x1y2.onrender.com`), fix the values:
   - **task-manager-api → Environment** → `CLIENT_URL` = the frontend's exact URL → Save
   - **task-manager-web → Environment** → `VITE_API_URL` = the API's exact URL + `/api` → **Save, rebuild, and deploy**
     (the frontend reads this value at build time, so it must be rebuilt)
5. Check `https://<api-url>/api/health` shows `"API is running"`, then open the frontend URL.

Free plan limits:
- The API sleeps after 15 minutes without traffic, so the first request after that takes about a minute.
- A free Render PostgreSQL database expires after 30 days unless you upgrade it.

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `NODE_ENV` | `development` / `production` |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL connection |
| `DATABASE_URL` | Optional: one connection string instead of the `DB_*` values (used on Render) |
| `DB_SSL` | Optional: `true` if the database requires SSL (e.g. Neon, Supabase) |
| `JWT_SECRET` | Secret used to sign tokens (use a long random string) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `CLIENT_URL` | Frontend URL(s) allowed by CORS. Comma-separate several, e.g. `http://localhost:5173,https://myapp.com` |

### CORS

Configured in `backend/src/config/cors.js`:
- Only origins listed in `CLIENT_URL` are allowed; other browser origins get `403`.
- Allowed methods: `GET, POST, PUT, DELETE, OPTIONS`; allowed headers: `Content-Type, Authorization`.
- `credentials: false` because the JWT is sent in the `Authorization` header, not a cookie.
- Preflight responses are cached for 10 minutes.
- Requests without an `Origin` header (curl, Postman) are allowed, since CORS only applies to browsers.

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL, e.g. `http://localhost:5000/api` |

## API reference

All task routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register `{ name, email, password }` |
| POST | `/api/auth/login` | Login `{ email, password }` → `{ user, token }` |
| POST | `/api/auth/logout` | Logout (client discards the token) |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List my tasks. Query: `search`, `status`, `priority`, `sortBy`, `order` |
| POST | `/api/tasks` | Create `{ title, description?, status?, priority?, due_date? }` |
| GET | `/api/tasks/:id` | Get one of my tasks |
| PUT | `/api/tasks/:id` | Update any of the task fields |
| DELETE | `/api/tasks/:id` | Delete one of my tasks |
| GET | `/api/health` | Health check |

- `status`: `pending` · `in_progress` · `completed`
- `priority`: `low` · `medium` · `high`
- `sortBy`: `created_at` · `due_date` · `priority` · `title` · `status`; `order`: `asc` · `desc`

**Error response format**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "title", "message": "Title is required" }]
}
```

## How the requirements are covered

| Requirement | Implementation |
|---|---|
| Login / logout | bcrypt password hashing, JWT tokens, `AuthContext` on the frontend |
| Create, update, delete tasks | `/api/tasks` CRUD + Dashboard UI (inline edit, checkbox to complete) |
| Search & filter | `ILIKE` search on title/description, status/priority filters, sorting |
| Users access only their own tasks | every SQL query includes `WHERE user_id = $n`; other users' tasks return 404 |
| Input validation & error handling | express-validator on the server, form validation on the client, DB CHECK constraints, central error handler |
| Security | helmet, CORS, rate limiting (stricter on auth routes), parameterized queries, whitelisted sort columns |
