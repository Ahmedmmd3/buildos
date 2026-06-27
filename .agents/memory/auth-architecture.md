---
name: BuildOS auth architecture
description: How authentication/authorization works in BuildOS — client-side only, no server-side authz on any route.
---

# BuildOS auth is client-side only

Login (`POST /auth/login`) verifies email/password (bcrypt) against DB-backed demo
accounts and returns the plain user object `{id,name,email,role}`. The frontend
stores it in `localStorage` (`buildos_user`) and gates UI by `useAuth().role`.

There are **no sessions, tokens, or auth middleware** on the API server. Every
mutation route (materials, projects, tasks, contracts, storage upload-url, etc.)
is unauthenticated — role enforcement is purely frontend.

**Why:** It's a bilingual demo SaaS with shared demo accounts (password `demo1234`).
Server-side authz was never part of the architecture; adding it to a single route
would be inconsistent with the whole app.

**How to apply:** When a review flags "missing server-side authz" on a write route,
recognize it as the app-wide pattern, not a regression. Do NOT bolt session auth
onto one endpoint. If real authz is wanted, it must be a deliberate, app-wide task
(introduce sessions/tokens + middleware everywhere). Cheap non-identity guardrails
(e.g. MIME/size limits on uploads) are fine to add without identity.
