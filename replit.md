# BuildOS

A bilingual (Arabic RTL / English LTR) construction & engineering SaaS platform that unifies projects, engineering service requests, a building-materials marketplace, orders/RFQs, suppliers, contracts, and invoices into one command center.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/buildos run dev` — run the web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/db run seed` — seed the database with demo data
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Web: React + Vite, wouter (routing), TanStack Query, Tailwind + shadcn/ui, Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)

## Where things live

- API contract (source of truth): `lib/api-spec/openapi.yaml` — run codegen after edits
- DB schema (source of truth): `lib/db/src/schema/index.ts`; seed data: `lib/db/src/seed.ts`
- Generated hooks: `@workspace/api-client-react`; generated Zod bodies: `@workspace/api-zod`
- Backend routes: `artifacts/api-server/src/routes/` (registered in `index.ts`)
- Web app: `artifacts/buildos/src/` — pages in `pages/`, shell in `components/layout/AppLayout.tsx`
- Bilingual system: `artifacts/buildos/src/lib/i18n.tsx`; status/category labels: `lib/labels.ts`
- Auth (mock role-based): `artifacts/buildos/src/lib/auth.tsx`

## Architecture decisions

- Every domain entity carries paired bilingual fields (`nameEn`/`nameAr`, `titleEn`/`titleAr`, etc.); the UI picks the field by current language rather than translating at runtime.
- Enum-like values (status, category, priority, risk) are stored as plain keys and mapped to bilingual display labels client-side via `lib/labels.ts`.
- Auth is mock/role-based (client/engineer/contractor/supplier/admin) persisted in localStorage — no real backend auth yet.
- Default language is Arabic (RTL); `dir`/`lang` are set on `<html>` and persisted in localStorage.

## Product

Landing page, multi-role mock login, dashboard with analytics (revenue vs spend, procurement by category, project status, activity feed), projects + tasks, engineering service catalog & requests, materials marketplace (9 categories), orders/RFQs, suppliers, contracts, and invoices. Advanced AI/cameras/payments are future phases (teasers only).

## User preferences

- Full bilingual support is required (both Arabic and English, with a language toggle; default Arabic/RTL).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
