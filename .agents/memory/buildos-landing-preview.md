---
name: BuildOS landing preview verification
description: How to verify long single-page landing sections in this environment, and the public-vs-gated content rule.
---

# Verifying the BuildOS landing page

- The app-preview **screenshot tool always captures from the top of the page** — navigating to a hash anchor (e.g. `/#projects`) does NOT scroll the capture. To see lower sections, increase `viewport_size` height (max edge 3000px); for sections below ~3000px, rely on typecheck + browser-console-clean + the fact that they reuse already-verified patterns rather than expecting a scrolled screenshot.

- Public homepage rule: **everything is browsable without login.** `useGate()` (`lib/gate.tsx`) must wrap ONLY true commitment actions (request service, add to cart, request quote, save design/project, contact engineer/supplier, create contract). Do NOT gate passive browsing like "Browse Full Marketplace" — expand inline (`showAll` toggle) instead of redirecting to /login.

- Before/after showcase uses **real paired assets** (`beforeImage` = construction-phase, `afterImage` = completed) in `lib/content.ts`, not a CSS grayscale filter on one image. Slider is keyboard-accessible (`role="slider"`, Arrow/Home/End keys).
