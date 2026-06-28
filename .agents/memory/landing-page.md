---
name: Landing page
description: Public landing page structure, components, auth gating, and content
---

Landing page at `/` — fully public, no auth required to browse.

**Composition** (landing.tsx):
PublicHeader → Hero → ServicesSection → StorePreviewSection → VisualizerSection → ProjectsShowcaseSection → SuppliersSection → CalculatorSection → AssistantSection → PublicFooter → CartDrawer

**Auth gating:** useGate() in lib/gate.tsx — when unauthenticated user clicks a gated action (request service, RFQ, save design, etc.), it shows a toast + redirects to /login. ServicesSection uses showSignInPrompt state instead of hard redirect for better UX.

**Content:** lib/content.ts — 6 curated services with priceFrom/duration/gallery, before/after showcase projects (4 pairs), FINISH_TIERS for calculator, calculateBuild() helper, ROOM_BLANK for visualizer.

**Showcase images:** public/showcase/*.png — villa, apartment, office, shop, facade, design, mep + before variants. Referenced via asset() helper using BASE_URL.

**Key i18n groups** (all bilingual EN+AR):
- Landing hero: heroHeading, heroTagline, heroCta*, heroStat*
- Services: servicesHeading, servicesTagline, startingFrom, duration, gallery, inquiryFormTitle, submitInquiry
- Gate/auth: loginRequiredTitle, loginRequiredDesc, signInToSubmit, goToLogin
- Calculator: calculatorTitle, calculatorTagline, buildArea, floors, finish*, estimatedCost
- Assistant: assistantTitle, assistantTagline, assistantPlaceholder, assistantGreeting
- Visualizer: visualizerTitle, visualizerTagline, materialsLabel, saveDesign, marble, terracotta, wood, paint, warmLight

**Login page:** Fully bilingual with role icons + roleDescClient/Engineer/Contractor/Supplier/Admin in both EN+AR. Demo accounts list with one-click fill.
