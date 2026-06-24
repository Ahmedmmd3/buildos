---
name: BuildOS bilingual architecture
description: How bilingual (Arabic RTL / English LTR) content is modeled and rendered
---
Every domain entity stores paired bilingual fields (`nameEn`/`nameAr`, `titleEn`/`titleAr`, `descriptionEn`/`descriptionAr`, `messageEn`/`messageAr`). UI selects the field by current language rather than translating at runtime.

Enum-like values (status, category, priority, risk, role) are stored as plain keys and mapped to bilingual display labels client-side in `artifacts/buildos/src/lib/labels.ts`. Static UI strings live in `artifacts/buildos/src/lib/i18n.tsx`.

**Why:** User explicitly requires FULL bilingual support with a toggle; default Arabic/RTL.
**How to apply:** When adding a new entity/field, add the En/Ar pair in the DB schema + OpenAPI spec; when adding a new enum value (e.g. a new status), add it to the relevant map in `labels.ts` or it renders as the raw key. Chart axis/tooltip month values come from the API as numeric strings and are localized via `monthLabel()`.
