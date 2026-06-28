---
name: Storage CAD support
description: Object storage route MIME types and CAD file handling
---

ALLOWED_UPLOAD_TYPES in artifacts/api-server/src/routes/storage.ts now includes:
- Standard: image/jpeg, image/png, image/webp, image/gif, application/pdf
- CAD: application/acad, application/x-autocad, image/x-dwg, application/dxf, image/vnd.dxf, model/ifc, application/x-step, application/x-iges
- Generic: application/octet-stream (allowed ONLY if file extension is in CAD_EXTENSIONS)

CAD_EXTENSIONS: dwg, dxf, dwf, ifc, rvt, nwd, step, stp, iges, igs, stl, obj, 3ds, skp, pln

MAX_UPLOAD_BYTES: 100 MB (raised from 20 MB for large CAD files)

**Why:** AutoCAD DWG files are commonly sent as application/octet-stream by browsers, so pure MIME check is insufficient — extension validation is required as secondary check.

**How to apply:** When adding new binary formats, add both the MIME type to ALLOWED_UPLOAD_TYPES AND the extension to CAD_EXTENSIONS.

Blueprint card detection in blueprints.tsx:
- isPdf: fileType === "application/pdf"
- isImage: fileType.startsWith("image/") && !fileType.includes("dwg")  
- isCad (fallback): everything else → shows amber FileCode icon + download link
