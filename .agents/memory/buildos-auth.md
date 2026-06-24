---
name: BuildOS auth
description: How real email/password auth is wired across the DB → OpenAPI codegen → API → React stack
---

# BuildOS authentication

Real email/password auth is demo-grade client-side session state, not production authz.

**Shape of the system:**
- `users` table in `@workspace/db` schema; demo users seeded with bcrypt-hashed password (`demo1234`). Reseeding (`pnpm --filter @workspace/db run seed`) wipes + recreates them.
- Endpoint is OpenAPI-first: add path/schemas to `lib/api-spec/openapi.yaml`, then `pnpm --filter @workspace/api-spec run codegen` regenerates `@workspace/api-zod` (`LoginBody`) and `@workspace/api-client-react` (`useLogin`). Never hand-edit generated files.
- Express route uses `bcrypt.compare`, returns the user **without** the hash, 401 on failure. Validation via `LoginBody.parse` (ZodError → 400 by existing middleware).
- React `AuthProvider` stores the full user in `localStorage` key `buildos_user`; `role` is **derived** from `user.role` for back-compat with consumers that still read `role` (AppLayout) and `isAuthenticated` (App.tsx ProtectedRoute, gate.tsx).

**Why:** orval mutation hooks take `{ data: <Body> }` and the response IS the typed body — so `useLogin().mutateAsync({ data: { email, password } })` returns the `AuthUser` directly.

**How to apply:** any new endpoint follows the same DB → openapi.yaml → codegen → route → hook chain. There is NO server session/JWT and NO auth middleware on other API routes — gating is purely frontend. Don't assume protected endpoints exist.
