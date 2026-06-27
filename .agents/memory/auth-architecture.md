---
name: BuildOS auth architecture
description: How authentication/authorization works in BuildOS — httpOnly signed-cookie sessions with server-side role enforcement on every mutating route.
---

# BuildOS auth is server-side (httpOnly signed cookie)

Login (`POST /auth/login`) verifies email/password (bcrypt) against DB-backed demo
accounts, then issues an **httpOnly signed session cookie** (`buildos_session`,
sameSite=lax, secure in prod, 7d TTL). The token is a self-signed payload
(`{id, role, exp}`) protected by HMAC-SHA256 using the `SESSION_SECRET` Replit
secret — verified with `timingSafeEqual`. There is **no `jsonwebtoken`** dependency
(its install is blocked by the firewall — do NOT retry); the HMAC helpers live in
`artifacts/api-server/src/middlewares/auth.ts`.

The signed cookie is the **source of truth**. `requireAuth` re-fetches the user's
row from the DB on every request, so role demotions and account deletions take
effect immediately (no waiting for the 7d token to expire). `requireRole(...roles)`
then checks the freshly-loaded role.

Every mutating API route is gated `requireAuth` + `requireRole(...)`, with roles
aligned to the frontend `ROLE_ACCESS` map in `buildos/src/lib/permissions.ts`:
- materials / storage upload-url → supplier, admin
- projects, tasks → admin, client, engineer, contractor (project delete → admin, client)
- services, contracts → admin, client, engineer
- orders → admin, contractor, supplier
- suppliers → admin, supplier
- invoices → admin, client

Frontend `AuthProvider` (`buildos/src/lib/auth.tsx`) rehydrates from
`GET /auth/me` on mount and clears via `POST /auth/logout`; `localStorage` is only
an optimistic UI hint, never the authority. fetch sends the cookie via same-origin
credentials (the `/api` proxy is same-origin).

**Why:** User explicitly asked for "الحماية على أعلى المستويات" (highest-level
security). Frontend-only gating was the app-wide weakness an architect review
flagged — anyone could call the API directly and write data.

**How to apply:** Any NEW mutating route MUST get `requireAuth` + `requireRole(...)`
matching `ROLE_ACCESS`, or it's an auth bypass. CSRF is mitigated by sameSite=lax
(cross-site POSTs don't carry the cookie). Express multi-handler overload widens
`req.params.id` to `string | string[]` — cast `as string` before passing to
`parseId`. True token revocation (logout-all) isn't implemented; per-request DB
role/existence check covers demotion/deletion, which was the real concern.
