# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user (confirmed): faculty, evaluators, and peers reviewing SecureShare as an M.Tech Cyber Security mini-project. They open the app to evaluate the security features, demo the end-to-end file-sharing flow, and judge the polish of the frontend. A secondary audience is the project team using the dashboard to upload, share, and revoke documents during the demo.

## Product Purpose

SecureShare is an enterprise-style, cloud-based secure document sharing platform with fine-grained access control, private cloud storage, malware inspection, cryptographic integrity, and audit logging. Success means the academic demo clearly communicates those security capabilities while remaining fast and easy to operate.

## Positioning

Zero-trust, recipient-bound document sharing: every upload is validated and scanned, every share is hashed, expiring, quota-limited, and revocable, and every security-relevant action is audited. The interface should make that security model visible rather than hiding it behind generic file-manager chrome.

## Operating Context

Live project demos and academic evaluation on a laptop or projector, usually with the local FastAPI backend and React frontend running side by side. Demo flows include local sign-in (or passwordless dev auto-login), uploading a file, viewing owned files, creating a share link, viewing incoming shares, revoking access, editing profile, and downloading via the recipient `/share/:token` view. Dev auto-login exists for local UI evaluation and must never be enabled in production.

## Capabilities and Constraints

Confirmed capabilities that must keep working: local registration/login/logout, passwordless dev auto-login, JWT/session handling, file upload with validation and progress, file list and detail view, file deletion, share creation with recipient/expiry/quota, shared-by-me and shared-with-me lists, share revocation, recipient share download view, profile editing, audit/profile modals, light/dark theme toggle, responsive layout, loading/empty/error states. Backend routes, API contracts, auth behavior, and existing test suite must not be broken. No new backend endpoints are required for the redesign.

## Brand Commitments

Confirmed name: SecureShare. Must preserve the product's security-first identity and existing UI copy that states factual capabilities; no fabricated certifications, customer claims, or benchmark numbers.

## Evidence on Hand

Existing React 19 + TypeScript + Vite SPA in `frontend/src/` with pages `LoginPage`, `DashboardPage`, `SharedFilePage`, components (`Navbar`, `FileTable`, `UploadModal`, `ShareModal`, `SharedByMeTable`, `SharedWithMeTable`, `ProfileModal`, `ProtectedRoute`, `Icons`), and styles `index.css` / `App.css`. Backend API docs and security architecture are documented in the repository README and docs folder. No custom brand imagery or logo files exist beyond `public/favicon.svg`.

## Product Principles

1. Make the zero-trust security model legible at a glance without turning the workspace into a wall of claims.
2. Keep the primary document workflow (upload → inspect → share → revoke) obvious and fast during a live demo.
3. Preserve all existing behavior, routes, and API contracts while replacing the visual presentation.
4. Hold up on a projector and on small screens with clear hierarchy, strong contrast, and resilient states.

## Accessibility & Inclusion

No project-specific standard was stated. Follow WCAG AA contrast, visible keyboard focus, semantic controls, reduced-motion support, and responsive behavior.
