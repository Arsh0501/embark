# Embark — Employee Onboarding System (Project Wiki)

> Import this file into Notion via **Import → Markdown & CSV** to get a ready-made wiki page. Headings become a navigable outline; the tables, code blocks, and checklists import natively.

Embark is a full-stack platform that manages an employee's onboarding journey — from creation, through a tracked multi-stage approval workflow with a revision loop, to a fully active employee. HR/admins run employees, documents, and approvals; employees complete their profile, upload required documents, and follow their progress.

- **Repository:** https://github.com/Arsh0501/embark
- **API docs (Swagger):** http://localhost:8080/swagger-ui/index.html
- **Frontend (dev):** http://localhost:5173 · **Backend:** http://localhost:8080

---

## 1. Product overview

| | |
|---|---|
| **What it is** | An employee onboarding portal with role-based access, a BPMN approval workflow, and document management. |
| **Who uses it** | Admin/HR (manage onboarding & approvals) and Employees (complete profile, upload docs, track progress). |
| **Core value** | Onboarding becomes a tracked, sequential, auditable process — nothing is skipped, every action is recorded, and rejected stages loop back for revision instead of dead-ending. |

---

## 2. Roles & permissions

| Role | Capabilities |
|---|---|
| `ADMIN` | Full access: employees, workflow, approvals, documents, settings, audit, analytics |
| `HR` | Onboarding, approvals, documents (most admin functions) |
| `MANAGER` | Approvals / workflow visibility |
| `EMPLOYEE` | Own profile, documents, tasks, notifications |

Public self-registration can only create `EMPLOYEE` accounts — privileged roles are provisioned by an admin or seeded at startup.

---

## 3. Architecture

```
React (Vite, Tailwind v4)  ──REST + JWT──▶  Spring Boot API + Flowable engine  ──JDBC──▶  PostgreSQL
        :5173 / :80                                   :8080                                  eos_db
```

- **Backend** embeds the **Flowable** BPMN engine; the onboarding process is defined in `processes/employee-onboarding.bpmn20.xml`.
- Flowable owns the live process state; the app mirrors key data into its own tables (`OnboardingProcess`, `WorkflowTask`, `Approval`) for the UI and audit trail.

### Tech stack
| Layer | Tech |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security 6 (JWT + OAuth2), Spring Data JPA |
| Workflow | Flowable 7 (embedded BPMN) |
| Database | PostgreSQL 16 |
| Frontend | React 19, Vite, React Router 7, Tailwind v4, Framer Motion, Recharts, Axios |
| Docs | SpringDoc OpenAPI 3.0.3 (Swagger UI) |

---

## 4. Setup

### Docker (one command)
```bash
docker compose up --build
# frontend → http://localhost · backend → http://localhost:8080
```

### Manual
```bash
# 1) PostgreSQL: create database eos_db
# 2) Backend
cd EOS_backend/EOS && ./mvnw spring-boot:run
# 3) Frontend
cd EOS_frontend/eos-frontend && npm install && npm run dev
```

### Default admin (seeded on first start)
```
admin@eos.com / Admin@123
```

---

## 5. Configuration (environment variables)

All secrets are env-overridable with local dev defaults. **Override every secret in production.**

| Variable | Purpose |
|---|---|
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL connection |
| `JWT_SECRET` / `JWT_EXPIRATION` | Token signing key / TTL (ms) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded default admin |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` / `MAIL_FROM` | SMTP (Mailtrap default) |
| `GOOGLE_*` / `GITHUB_*` `CLIENT_ID/SECRET` | OAuth2 social login |
| `VITE_API_ORIGIN` (frontend) | Backend origin the SPA calls |

---

## 6. The onboarding workflow

When an employee is created, a Flowable process starts and moves through three review stages:

```
Start → HR Review → Document Verification → Manager Approval → Completed
```

Each stage is a user task picked up by HR/admin. Per stage the reviewer can:

- **Approve** → advance to the next stage (process completes after the last).
- **Request Revision** → the stage is sent back to the employee as `NEEDS_REVISION` with a required note. **The process is not terminated** — it stays parked at that stage.

### The revision loop
1. Reviewer clicks **Request Revision** + note.
2. Task → `NEEDS_REVISION`; the employee is notified ("Changes requested: …").
3. Employee fixes their docs/profile and clicks **Resubmit for Review** → task returns to `IN_PROGRESS`.
4. Reviewer re-reviews → Approve (advance) or Request Revision again. Repeats until approved.

Every transition notifies the relevant side and is recorded in the approval history.

---

## 7. Required documents

Employees must submit a standard checklist (ID Proof, Address Proof, PAN/Tax ID, Educational Certificate, Bank Details). Each item shows status: **Not uploaded → Uploaded → Verified / Rejected**. Missing or rejected items surface as pending tasks on the dashboard. Admins verify each document; the result reflects back to the employee.

---

## 8. Notifications

Per-user and role-scoped — each side sees only what's relevant:
- **Employee actions → admins/HR** (e.g. document uploaded, profile completed, resubmitted).
- **Admin actions → the employee** (e.g. document verified/rejected, task approved, revision requested, onboarding complete).

---

## 9. Key data model

| Entity | Purpose |
|---|---|
| `User` | Auth account (email, password, role, firstLogin) |
| `Employee` | Employee master data (links to a User) |
| `Department` | Org structure |
| `OnboardingProcess` | A running onboarding instance (status, Flowable instance id) |
| `WorkflowTask` | A stage's task (`IN_PROGRESS` / `NEEDS_REVISION` / `COMPLETED`) |
| `Approval` | Decision record (approved / revision requested, by whom, comment) |
| `Document` / `DocumentCategory` / `DocumentTemplate` | Document management |
| `Notification` | Per-user notifications |
| `AuditLog` | System action trail |

---

## 10. API reference

Full interactive reference: **Swagger UI** at `/swagger-ui/index.html` (click **Authorize**, paste a token from `POST /api/auth/login`). Machine-readable spec: `/v3/api-docs`.

| Area | Examples |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/register` |
| Employees | `GET/POST /api/employees`, `GET/PUT /api/employees/profile` |
| Workflow | `POST /api/workflow/start/{id}`, `GET /api/workflow/active`, `POST /api/workflow/complete`, `POST /api/workflow/resubmit` |
| Documents | `GET /api/documents`, `POST /api/documents/my/upload`, `PUT /api/documents/{id}/verify` |
| Notifications | `GET /api/notifications`, `GET /api/notifications/unread-count` |
| Dashboard | `GET /api/dashboard/stats`, `/analytics`, `/recent-activities` |

---

## 11. Frontend design system

- **Palette:** deep-blue brand on a warm off-white, textured canvas (Pantone-inspired), with full **light/dark** themes driven by semantic CSS tokens in `src/index.css` (`bg-surface`, `text-ink`, `bg-brand`, …). Never hard-code colors — use tokens.
- **Type:** Manrope (UI) + Merriweather (display headings).
- **Motion:** Framer Motion entrance + hover-lift tiles; dashboard panels are fixed-height with internal scroll.

---

## 12. Runbook / common issues

| Symptom | Cause / fix |
|---|---|
| `Port 8080 already in use` | A previous backend is still running. Kill it, then restart. |
| Frontend shows stale errors after edits | Vite HMR wedged — restart the dev server and hard-refresh (Ctrl+Shift+R). |
| `/v3/api-docs` 500 | SpringDoc/Boot version mismatch — must use SpringDoc 3.0.3 for Spring Boot 4. |
| Login "invalid" with no users | No admin seeded yet / fresh DB — the default admin is created on startup. |
| Workflow never starts | The BPMN task listener must be referenced as a Spring bean (`delegateExpression`), not `class`. |

---

## 13. Roadmap / known limitations

- [ ] Replace `ddl-auto: update` with Flyway migrations for production
- [ ] Real DocuSign integration (currently mocked)
- [ ] Set employee status to ACTIVE automatically when onboarding completes
- [ ] Admin-configurable required-documents list
- [ ] Employee "delete my document" so re-upload truly replaces
- [ ] Persist notification/email preferences server-side
