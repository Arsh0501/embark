# Embark — Employee Onboarding System

Embark is a full-stack employee onboarding platform that takes a new hire from creation through a tracked, multi-stage approval workflow to a fully active employee. HR/admins manage employees, documents, and approvals; employees complete their profile, upload required documents, and track their onboarding progress.

> Built with Spring Boot 4 + Flowable (BPMN) on the backend and React 19 + Vite + Tailwind v4 on the frontend.

---

## Table of Contents
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
  - [Run with Docker](#run-with-docker-recommended)
  - [Run manually](#run-manually)
- [Configuration](#configuration)
- [Default login](#default-login)
- [The onboarding workflow](#the-onboarding-workflow)
- [Roles & permissions](#roles--permissions)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Notes & limitations](#notes--limitations)

---

## Features

**Admin / HR**
- Employee management (create, search, update, delete, org chart, CSV import/export)
- BPMN-driven onboarding **approval workflow** with a **revision loop** (send a stage back for changes instead of terminating)
- Approval queue with SLA tracking (on-track / at-risk / overdue)
- Document review & verification, categories and templates
- Departments, e-signature requests, audit log, email templates
- Analytics dashboard (stats, charts, recent activity/approvals) with fixed-height scrollable panels
- Role-scoped notifications

**Employee**
- Guided profile completion
- **Required-documents checklist** (upload / edit / re-upload, status per document)
- Onboarding progress + pending tasks (including documents still to upload)
- Resubmit a revision-flagged stage for re-review
- Notifications for every status change

**Cross-cutting**
- JWT auth + OAuth2 (Google / GitHub) social login
- Light / dark themes with a Pantone-based design-token system
- Responsive layout (desktop + mobile), seeded default admin, global error handling, rate limiting

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security 6 (JWT + OAuth2), Spring Data JPA |
| Workflow | Flowable 7 (embedded BPMN engine) |
| Database | PostgreSQL 16 |
| Frontend | React 19, Vite, React Router 7, Tailwind CSS v4, Framer Motion, Recharts, Axios |
| Build / Run | Maven, npm, Docker Compose |

---

## Architecture

```
┌──────────────┐      REST / JWT       ┌─────────────────────┐      JDBC      ┌──────────────┐
│  React (Vite)│ ───────────────────▶  │   Spring Boot API    │ ───────────▶  │ PostgreSQL   │
│  Tailwind v4 │ ◀───────────────────  │  + Flowable engine   │ ◀───────────  │   (eos_db)   │
└──────────────┘                       └─────────────────────┘                └──────────────┘
       :5173 (dev) / :80 (docker)              :8080
```

The Spring Boot service embeds the Flowable BPMN engine; the onboarding process is defined in
`EOS_backend/EOS/src/main/resources/processes/employee-onboarding.bpmn20.xml`.

---

## Getting started

### Prerequisites
- **Docker** (for the one-command path), **or**
- **Java 21**, **Maven**, **Node.js 18+**, and a local **PostgreSQL 16**.

### Run with Docker (recommended)

```bash
docker compose up --build
```

- Frontend → http://localhost
- Backend  → http://localhost:8080
- Postgres → localhost:5432 (db `eos_db`)

### Run manually

**1. Database** — start PostgreSQL and create a database named `eos_db` (default user `postgres`, password `admin`, or override via env — see [Configuration](#configuration)).

**2. Backend**
```bash
cd EOS_backend/EOS
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
# API on http://localhost:8080
```

**3. Frontend**
```bash
cd EOS_frontend/eos-frontend
npm install
npm run dev
# App on http://localhost:5173
```

---

## Configuration

All secrets are environment-overridable; sensible **local dev defaults** are baked in so it runs out of the box. **Override every secret in production.** See `EOS_backend/EOS/.env.example` and `EOS_frontend/eos-frontend/.env.example`.

| Variable | Purpose | Dev default |
|---|---|---|
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL connection | `…/eos_db` / `postgres` / `admin` |
| `JWT_SECRET` / `JWT_EXPIRATION` | Token signing key / TTL ms | sample / `86400000` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded default admin | `Admin User` / `admin@eos.com` / `Admin@123` |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` | SMTP (Mailtrap by default) | mailtrap / `587` / – |
| `GOOGLE_*` / `GITHUB_*` `CLIENT_ID/SECRET` | OAuth2 social login | – |
| `VITE_API_ORIGIN` (frontend) | Backend origin the SPA calls | `http://localhost:8080` |

---

## Default login

A default admin is **seeded automatically on first startup** (if it doesn't already exist):

```
Email:    admin@eos.com
Password: Admin@123
```

Change it via `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Employees are created by an admin (which generates a temporary password) — public self-registration can only create `EMPLOYEE` accounts, never privileged roles.

---

## The onboarding workflow

When an employee is created, a Flowable process instance starts and moves through three review stages:

```
Start → HR Review → Document Verification → Manager Approval → Completed
```

Each stage is a user task picked up by HR/admin. For each stage the reviewer can:

- **Approve** → the process advances to the next stage (and completes after the last).
- **Request Revision** → the stage is sent back to the employee as `NEEDS_REVISION` with a required note. **The process is not terminated** — it stays parked at that stage. The employee fixes their documents/profile and clicks **Resubmit for Review**, which returns the task to the reviewer's queue. This **revision loop** can repeat until the stage is approved.

Every transition notifies the relevant side (employee ↔ admin/HR) and is recorded in the approval history.

---

## Roles & permissions

| Role | Capabilities |
|---|---|
| `ADMIN` | Full access: employees, workflow, approvals, documents, settings, audit |
| `HR` | Onboarding, approvals, documents (most admin functions) |
| `MANAGER` | Approvals / workflow visibility |
| `EMPLOYEE` | Own profile, documents, tasks, notifications |

Endpoints are guarded with method-level `@PreAuthorize`; the SPA routes are role-gated with a `ProtectedRoute`.

---

## API overview

Base path: `/api`. Auth via `Authorization: Bearer <jwt>`.

| Area | Examples |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register` |
| Employees | `GET/POST /employees`, `GET /employees/profile`, `PUT /employees/profile` |
| Workflow | `POST /workflow/start/{id}`, `GET /workflow/active`, `POST /workflow/complete`, `POST /workflow/resubmit`, `GET /workflow/my-status` |
| Documents | `GET /documents`, `POST /documents/my/upload`, `PUT /documents/{id}/verify` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PUT /notifications/{id}/read` |
| Dashboard | `GET /dashboard/stats`, `/analytics`, `/recent-activities` |

Interactive API docs (Swagger UI) are available at `http://localhost:8080/swagger-ui.html` when the backend is running.

---

## Project structure

```
EOS/
├── docker-compose.yml
├── EOS_backend/EOS/            # Spring Boot + Flowable
│   ├── src/main/java/com/wissen/employee/onboarding/portal/eos/
│   │   ├── auth/  config/  controller/  service/  entity/  repository/
│   │   ├── workflow/  listener/  exception/  security/
│   └── src/main/resources/
│       ├── application.yml
│       └── processes/employee-onboarding.bpmn20.xml
└── EOS_frontend/eos-frontend/  # React + Vite + Tailwind v4
    └── src/
        ├── pages/{admin,employee,auth}/
        ├── components/  layouts/  context/  services/  constants/
        └── index.css   # design tokens (light/dark, Pantone palette)
```

---

## Notes & limitations

- The dev defaults in `application.yml` are for local use only — set real secrets via env vars in production.
- Email uses Mailtrap by default; with no SMTP credentials, sending is skipped (generated employee passwords are logged to the backend console).
- E-signature is currently a mock integration (no live DocuSign).
- `ddl-auto: update` is used for convenience; use migrations (e.g., Flyway) for production schema management.
