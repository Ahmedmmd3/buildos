---
name: Blueprints module
description: Architecture decisions for the Blueprints (مخططات) feature — file storage, roles, validation pattern.
---

## Upload flow
Presigned GCS URL pattern (object storage):
1. POST `/api/storage/uploads/request-url` → `{ uploadURL, objectPath }`
2. PUT file directly to `uploadURL` (no auth header — GCS presigned)
3. POST `/api/blueprints` with `{ ..., fileUrl: objectPath }`
4. Serve file at `/api/storage/objects/${blueprint.fileUrl}`

## Validation
The api-server bundle does NOT include `zod` from node_modules — do NOT import zod directly in route files. Use manual validation helpers (plain functions) instead.

**Why:** esbuild can't resolve `zod` in the api-server bundle context; all other routes use `@workspace/api-zod` generated schemas (pre-bundled) or direct drizzle types.

## Role access
- Engineer + Admin: can upload (`POST /blueprints`), delete (`DELETE /blueprints/:id`)
- Engineer + Admin + Contractor: can view (`GET /blueprints`), comment
- `/app/blueprints` added to ROLE_ACCESS for `engineer` and `contractor`

## i18n
All blueprint keys are in both EN and AR in `lib/i18n.tsx`. The key `uploading` already existed (for store product image uploads) — do not add a duplicate. Reuse the existing key.

## DB tables
- `blueprints` — id, title_en, title_ar, description, file_url, file_name, file_type, uploaded_by, version, created_at
- `blueprint_comments` — id, blueprint_id, author_name, role, comment, created_at
Both created with plain SQL (no drizzle-kit push needed for dev; run SQL directly via psql).

## Storage allowed types
Updated `artifacts/api-server/src/routes/storage.ts` to allow `application/pdf` (in addition to images), 20 MB limit, engineer role added alongside supplier+admin.
