# Ops Classroom Board

A small production-style teaching application for software deployment, DevOps, and operations classes.

## 1) System Design

### Purpose
Ops Classroom Board lets instructors and students manage deployment-training projects and operational tasks.

### User roles
- **Admin**: creates projects, oversees all tasks, updates status.
- **Student**: logs in, views assigned/created tasks, updates progress.

### Main workflows
1. User logs in with email/password.
2. Admin creates projects and tasks.
3. Users view task boards and update task status (`todo`, `in_progress`, `done`).
4. API writes audit logs for key actions.

### Data entities
- `users`
- `projects`
- `tasks`
- `audit_logs`

### Relationships
- One user (admin) owns many projects.
- One project has many tasks.
- One user can create many tasks and be assigned many tasks.
- Audit logs reference the acting user and changed entity.

## 2) Architecture

- **Frontend**: React single-page app (Vite), served by Nginx in production.
- **Backend/API**: Node.js + Express REST API.
- **Database**: SQLite file (`backend/data/app.db`) for simple local persistence.
- **Authentication**: JWT token-based auth (login endpoint + Bearer token middleware).
- **Configuration**: environment variables with `.env` and `.env.example`.
- **Environment separation**:
  - **DEV**: local `npm run dev`, hot reload, local DB file.
  - **PROD**: Docker containers, secure `JWT_SECRET`, Nginx static frontend.

## 3) Technology Stack (Why)

- **React + Vite**: quick setup, readable code for students.
- **Express**: straightforward REST API patterns.
- **SQLite**: low operational overhead while still showing real persistence.
- **JWT Auth**: demonstrates stateless API security.
- **Docker + Compose**: introduces containerized deployment workflows.

## 4) Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   ├── scripts/seed.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── contexts/
│   │   └── pages/
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── .github/workflows/ci-cd.yml
```

## 5) Implemented Features

- DB schema initialization on startup.
- Auth endpoint: `POST /api/auth/login`.
- Projects endpoints:
  - `GET /api/projects`
  - `POST /api/projects` (admin only)
- Tasks endpoints:
  - `GET /api/tasks`
  - `POST /api/tasks`
  - `PATCH /api/tasks/:id/status`
- Frontend login and dashboard with project list, task creation, and task status updates.

## 6) Data Seeding

From `backend/`:

```bash
npm run seed
```

Seeded users:
- `admin@example.com / Admin123!`
- `student@example.com / Student123!`

## 7) Deployment Preparation

### Local development

1. Copy environment file:
   ```bash
   cp .env.example .env
   ```
2. Backend:
   ```bash
   cd backend
   npm ci
   npm run seed
   npm run dev
   ```
3. Frontend (new terminal):
   ```bash
   cd frontend
   npm ci
   npm run dev
   ```
4. Open `http://localhost:5173`.

### Docker deployment

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Backend health: `http://localhost:4000/health`

### CI/CD example

GitHub Actions workflow does:
1. Install dependencies.
2. Run backend syntax check + frontend build check.
3. Build Docker images.

## 8) Operations Features

- **Structured logging** for HTTP/API events.
- **Health check endpoint**: `GET /health`.
- **Metrics endpoint**: `GET /metrics` in Prometheus format.
- **Audit logs** table for business actions.

## 9) DEV vs PROD Notes

- Use lightweight local defaults in DEV.
- In PROD set strong `JWT_SECRET`, restrict `CORS_ORIGIN`, and persist `backend/data` volume.
- Frontend image should be built with production API URL through `VITE_API_BASE_URL` build arg.

