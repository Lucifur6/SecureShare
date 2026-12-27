---
version: 1
slug: "src-pages-dashboardpage-tsx"
primary_target: "src/pages/DashboardPage.tsx"
related_targets: ["src/pages/LoginPage.tsx","src/pages/SharedFilePage.tsx","src/components/Navbar.tsx","src/components/ThemeToggle.tsx","src/components/FileTable.tsx","src/components/SharedByMeTable.tsx","src/components/SharedWithMeTable.tsx","src/components/UploadModal.tsx","src/components/ShareModal.tsx","src/components/ProfileModal.tsx","src/index.css","src/App.css"]
---

# SecureShare Frontend Redesign — Document Control Room

- Scope: login, dashboard, shared-file page, navbar, tables, modals, states, both themes
- Surface: Operate
- Primary target: src/pages/DashboardPage.tsx
- Audience: M.Tech Cyber Security evaluators, faculty, and peers in a live demo
- Job: read live document and grant state, upload, share, revoke, and download without friction
- Proof: real counts, real scan state, real share grants, real quota meters, real storage bytes
- Constraints: preserve all routes, API contracts, auth and dev auto-login; never show fabricated data

## Direction contract

**THESIS:** A dark-first, editorial document-security workspace with a single sage accent, ruled flat sections, and disciplined three-family typography; the same identity carries from the split login composition to the dashboard register and access ledger.

**OWN-WORLD:** Ground `#101310`, surface `#191D19`, secondary `#222821`, text `#F0F0E8`, muted `#A3AA9F`, border `#30372F`, accent `#B6C68A`, semantic success `#779D7C` / warning `#D1A45F` / danger `#C87979`. Manrope 600 headings, IBM Plex Sans 400–600 body/UI, IBM Plex Mono only for hashes, prefixes, counts, stamps. Radii 2–8px; transparent ruled panels; no gradients, glass, glows, pill buttons, or coloured icon tiles. Light theme uses separately derived paper tokens (`#F4F5F1` ground, `#FFFFFF` surface, `#171A16` text, `#556B2F` accent text) and persists in `secureshare_theme`.

**STORY:** The evaluator opens a protected workspace, reads four real summary figures in one ruled strip, scans the flat document register and the access ledger, recognises active versus revoked grants instantly, and uploads, shares, revokes, or downloads through restrained rectangular controls with clear state feedback.

**FIRST VIEWPORT:** At 1440×900: 56px flat navbar with shield mark, wordmark + mono tagline, theme toggle, compact user card and tertiary sign-out; page title "Document security center" with subtitle and Refresh / Upload document actions right; four-cell ruled stats strip (counts + storage bar against 25 MB per-file limit); left column with document table over Shared with me; right column with Shared by me ledger. At 390×844 the strip is 2×2, actions span the width, secondary table columns collapse, and all sections stack with zero horizontal overflow.

**FORM:** Pinned redesign brief from the user; dark palette and type direction prescribed in the request; no roll required. Dark default chosen to match the supplied palette; light theme available from the same toggle.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
