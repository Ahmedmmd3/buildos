---
name: Engineer role rules
description: What the engineer role can and cannot access in BuildOS
---

Engineer has no access to financial data:
- ROLE_ACCESS: no /app/invoices
- Dashboard: `engineerVisible: false` on totalRevenue and totalSpend stats cards
- The filter: `isEngineer ? allStats.filter(s => s.engineerVisible) : allStats`

**Why:** Business requirement — engineer handles operations, not finances.

Engineer CAN do:
- Edit project progress via ProgressEditor (range slider + save button) on kanban cards; uses useUpdateProject() with `{ progress: draft }` payload; appears below progress bar on engineer/admin cards (`canEdit = role === "engineer" || role === "admin"`)
- Upload blueprints in any format including AutoCAD DWG/DXF (file input accept updated; storage route extended)
- Manage service types: POST /service-types and PATCH /service-types/:id — both require admin or engineer role
- Services page has "Service Types" tab (value="types") with ServiceTypeRow + AddServiceTypeForm + ServiceTypesPanel components

Contracts print button:
- Available to ALL roles (read-only)
- printContract() opens a new browser window with styled bilingual HTML + calls window.print()
- Located above the canManage edit section in the expanded ContractRow
