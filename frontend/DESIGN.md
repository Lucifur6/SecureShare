---
name: SecureShare
description: Dark-first, editorial document-security workspace with a restrained olive accent, ruled layout, and self-hosted Manrope / IBM Plex type.
colors:
  page: "#101310"
  surface: "#191D19"
  surface-2: "#222821"
  surface-3: "#293028"
  text: "#F0F0E8"
  muted: "#A3AA9F"
  faint: "#737B70"
  border: "#30372F"
  border-strong: "#3C443A"
  input-bg: "#141814"
  accent: "#B6C68A"
  accent-hover: "#C6D39D"
  accent-ink: "#101310"
  success: "#779D7C"
  warning: "#D1A45F"
  danger: "#C87979"
  light-page: "#F4F5F1"
  light-surface: "#FFFFFF"
  light-surface-2: "#F7F8F4"
  light-text: "#171A16"
  light-muted: "#5F675C"
  light-border: "#DCE0D6"
  light-accent-text: "#556B2F"
  light-success: "#3F7A4A"
  light-warning: "#8A5B16"
  light-danger: "#A54545"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(2.8rem, 4.4vw, 4.2rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(1.7rem, 2.4vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Manrope, sans-serif"
    fontSize: "1.02rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "'IBM Plex Sans', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "'IBM Plex Sans', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "'IBM Plex Mono', monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
  lg: "6px"
  xl: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "36px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    border: "1px solid {colors.border}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "36px"
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "32px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.danger}"
    border: "1px solid {colors.danger}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "30px"
  input:
    backgroundColor: "{colors.input-bg}"
    textColor: "{colors.text}"
    border: "1px solid {colors.border}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    borderTop: "1px solid {colors.border}"
    rounded: "0px"
    padding: "0px"
  status:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "0px"
    padding: "0px"
  theme-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    border: "1px solid {colors.border}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
---

# Design System: SecureShare

## Overview

**Creative North Star: "Document control room"**

SecureShare is an editorial, industrial-grade security workspace. It uses a dark, green-black neutral ground (`#101310`) with a single olive-sage accent (`#B6C68A`), paper-white text (`#F0F0E8`), and thin structural rules (`#30372F`) instead of floating cards. The composition is ruled like a technical document: a compact top bar, a title-and-actions row, a four-cell statistics strip, then a two-column workspace with the document register on the left and the access ledger on the right. Every section is flat and separated by border lines, not shadows or card fills.

The login screen is the same system in editorial split form: a dark hero on the left with the brand, a large two-line statement, and a three-row security protocol table anchored to the bottom; a flat form panel on the right with underline tabs, honest field labels, and one accent submit action. Light mode re-derives every token for paper (`#F4F5F1` page, `#FFFFFF` surfaces, `#171A16` text) rather than inverting the dark values. Dark is the default; the toggle persists in `localStorage` under `secureshare_theme`.

**Key Characteristics:**
- Dark-first tokens: `#101310` ground, `#191D19` surface, `#222821` secondary surface, `#F0F0E8` text, `#A3AA9F` muted, `#30372F` border
- One accent (`#B6C68A`) reserved for primary actions, active tab rules, focus, and logo marks; semantic `#779D7C` / `#D1A45F` / `#C87979` only for state
- Manrope 600 headings, IBM Plex Sans body/UI, IBM Plex Mono only for hashes, prefixes, IDs, and technical metadata
- 2–8px radii; large cards are squared, only the theme toggle track and progress bars round fully
- Borders and whitespace carry structure; shadows appear only on overlays (modals)
- Every number, gauge, and label is derived from real API data; no placeholder content

## Colors

### Dark theme (default, `:root`)
- **Ground / Page** (`#101310`): body background and login hero ground.
- **Surface** (`#191D19`): login form panel, modal dialogs.
- **Secondary surface** (`#222821`): nav controls, selected pills, dropzones, input focus wells, hover fills.
- **Primary text** (`#F0F0E8`): headings, filenames, primary values.
- **Secondary text** (`#A3AA9F`): descriptions, labels, metadata; **Faint** (`#737B70`) for decorative row indices and footer stamps.
- **Border** (`#30372F`) and **Border strong** (`#3C443A`): section rules, input outlines, table row dividers, hover borders.
- **Accent** (`#B6C68A`), hover `#C6D39D`, ink `#101310`: primary buttons, active tab underline, logo mark, focus ring, progress fills.
- **Success** (`#779D7C`), **Warning** (`#D1A45F`), **Danger** (`#C87979`): status dots/labels, alerts, and the outlined revoke action only.

### Light theme (`[data-theme='light']`)
- **Ground** `#F4F5F1`, **Surface** `#FFFFFF`, **Secondary surface** `#F7F8F4`, **Hover** `#EEF0E9`.
- **Primary text** `#171A16`, **Muted** `#5F675C`, **Faint** `#838B80`.
- **Border** `#DCE0D6`, **Border strong** `#C8CEC1`, **Input background** `#FBFCF9`.
- **Accent** stays `#B6C68A` for fills; accent text/links/focus darken to `#556B2F` for contrast on paper. **Success** `#3F7A4A`, **Warning** `#8A5B16`, **Danger** `#A54545`.

### Named Rules
**The One Accent Rule.** The sage accent is reserved for the single primary action per view, the active tab rule, logo marks, and emphasis lines. Never tint a section background or stat cell with it.

**The State-Only Semantics Rule.** Green, amber, and red appear only as dots, labels, alert borders, or the outlined revoke button. Revoked grants are de-emphasised with muted text and strikethrough instead of loud colour fills.

## Typography

Self-hosted WOFF2: Manrope (400–800 variable, latin + latin-ext), IBM Plex Sans (400/500/600), IBM Plex Mono (400/500). Manrope carries headings only; IBM Plex Sans carries all interface copy; IBM Plex Mono carries SHA-256 hashes, token prefixes, token counts, and technical stamps — never prose or headings.

### Hierarchy
- **Display** (Manrope 600, clamp 2.8–4.2rem, 1.02 line-height, -0.05em): login statement only.
- **Headline** (Manrope 600, clamp 1.7–2rem, -0.03em): page title "Document security center".
- **Section** (Manrope 600, ~1.02rem): panel titles such as "My encrypted documents", "Shared by me".
- **Title** (Manrope 600, ~0.875rem): modal titles, empty-state titles, grant filenames.
- **Body** (IBM Plex Sans 400/500, 12–14px, 1.5–1.6 line-height): descriptions, table values, hints.
- **Label** (IBM Plex Sans 500, 11–12px): form labels, table column headers, stat captions, statuses.
- **Mono** (IBM Plex Mono 400/500, 9.5–11px): hashes, prefixes, row counts, micro-stamps, technical metadata.

No uppercase transforms, no italic titles, no gradient text. Numerals in stat values and table sizes use tabular figures where alignment matters.

## Layout

- **Navbar**: 56px-high flat bar with bottom border inside a 1280px container; brand shield + wordmark + mono tagline left; theme toggle, compact user card, and tertiary sign-out right. On mobile the user details and sign-out label collapse to the avatar and icon.
- **Dashboard**: title row with subtitle and actions right; four-column statistics strip whose cells are divided by vertical rules; below, CSS grid `minmax(0, 1.7fr) minmax(0, 1fr)` — documents plus Shared with me on the left, Shared by me on the right. Panels are transparent with a 1px top rule and no outer card shell.
- **Login**: two-column split, `minmax(0, 1.12fr) minmax(0, 0.88fr)`; hero on ground with a right border, form panel on surface at full viewport height. Below 960px the hero stacks above the form and loses its border.
- **Breakpoints**: stats strip 2×2 below 960px; workspace becomes one column below 1120px; document table collapses Type/Size/Uploaded columns below 900px while keeping Document, Scan status, and Actions; form and modal paddings reduce at 720px and 520px; smallest supported width 360px with zero horizontal overflow.
- **Modals**: centred overlay with dimmed backdrop, surface panel, bordered header, max-width 460–520px, internal scroll on short viewports.

## Elevation & Depth

The interface is flat. Depth is communicated by surface step changes (`--bg` → `--surface` → `--surface-2`) and 1px borders, not by resting shadows. Tokens `--shadow-sm`, `--shadow-md`, `--shadow-lg` exist for overlays; the modal backdrop dims the page (`rgba(0,0,0,.6)` dark) and the dialog may use the large shadow. No glows, no neon, no glass blur.

## Shapes

- Radii: 2px (progress, ticks, tiny chips), 3px (buttons, inputs, tabs, pills, modal), 4px (dropzones, alert boxes, nested rows, cards), 6–8px (modals, login panel, larger containers).
- Buttons, inputs, tabs, filter pills, and chips are rectangular with 3px corners. Only the theme toggle track, progress bars, and status dots are fully rounded.
- Borders are 1px; section headings are separated from content by a full-width rule, not by a box.

## Components

**Buttons:** height 36px (sm 30px, lg 42px), 13px IBM Plex Sans 500, 3px radius, 7px icon gap, 140ms colour/border transitions.
- Primary: filled accent with near-black text; only genuinely important actions (Upload document, Generate share link, Sign in, Download).
- Secondary: transparent with 1px border; hover fills surface-2 and strengthens border (Refresh, Cancel, Back to dashboard).
- Tertiary: borderless muted text; hover text + surface-2 (Sign out).
- Danger: transparent with danger border and text; hover adds `--danger-soft` (Revoke access). Destructive actions require a confirmation dialog.
- Icon buttons: 30×30px transparent, muted; hover bordered surface; delete variant turns danger on hover. Used for share/download/delete row actions and modal close.

**Inputs:** 40px tall, 1px border, input-bg fill, 3px radius, 12px horizontal padding, 13px body; focus moves border to accent and adds a soft accent ring; labels are 12px muted above; hints 12px muted; errors use alert boxes above the form.

**Statuses:** dot + text label, never a filled badge. Clean = success dot; Pending/Warning/Expired = warning dot; Infected/Rejected = danger dot; Revoked = muted text with danger dot, plus strikethrough/lower opacity on the grant.

**Statistics strip:** four equal cells inside top and bottom rules, divided by 1px vertical borders. 12px muted label, 24px Manrope 600 value, 12px muted caption; the storage cell adds a 4px rule-track progress bar derived from `totalBytes` against the 25 MB per-file limit. Stacks to 2×2 below 960px.

**Document table:** flat table with 11px muted headers, 1px row dividers, ~62px rows, no row cards. Document cell = outline file icon, filename, mono SHA-256 line; then type stamp ("PDF"), size, uploaded timestamp, scan status, right-aligned action icons. Type/Size/Uploaded collapse below 900px. Long filenames truncate with ellipsis and keep the full name in `title`.

**Shared by me ledger:** flat list of bordered rows separated by 1px rules. Each grant shows file icon + name + mono prefix, right-aligned status, recipient route (`→ recipient@email`), expiry and quota text, tick-marked quota meter, and a footer with shared/revoked date and the outlined Revoke access action. Revoked grants show muted/struck text and "Access revoked" with no action, so they read as closed records.

**Shared with me:** flat received rows on 1px dividers with a bordered icon square, filename, sender line, mono meta chips (size · shared · expires · downloads left), and an accent Download button. Empty state is a left-aligned 34px bordered icon square with title and explanatory copy under the heading rule — not a large empty card.

**Login:** split editorial composition. Hero: brand shield + "SecureShare / Document control", two-line statement, supporting sentence, then three protocol rows (`Inspection / SHA-256`, `Access / 4 gates`, `Control / Revocable`) with mono right-hand stamps and a mono footer line. Form: underline tabs, fields, password visibility toggle, one accent submit, theme toggle top-right, validation/error alerts above the form, mono security footnote.

**Modals:** Upload, Share, and Profile share one shell: dimmed backdrop, surface dialog, bordered header with small bordered icon square, title + one-line subtitle, close icon button, padded body, right-aligned footer with secondary Cancel and primary action. Share result replaces the form with a success alert, read-only link + Copy button, 2×2 metadata grid, importance note, and full-width Done.

## Do's and Don'ts

### Do:
- **Do** default to dark theme and keep the light theme as a fully re-derived token set, toggled from the navbar and login header.
- **Do** use Manrope for headings, IBM Plex Sans for all UI copy, and IBM Plex Mono only for hashes, prefixes, counts, and stamps.
- **Do** separate sections with 1px rules and whitespace; keep panels transparent.
- **Do** reserve the accent for the single primary action per view and use semantic colours only for state.
- **Do** derive storage, expiry, quota, counts, and status from live API data.
- **Do** keep icon sizes consistent (14–20px in controls, 20–28px decorative empty states) from the single `Icons.tsx` set.
- **Do** preserve visible focus, loading, empty, error, and confirmation states on every flow.

### Don't:
- **Don't** add gradients, glassmorphism, neon, glows, coloured text gradients, or decorative blobs.
- **Don't** use pill buttons, pill tabs, 20px+ card radii, or shadowed floating cards.
- **Don't** use monospace for headings or sentences, or apply uppercase transforms to labels.
- **Don't** hide row actions on mobile or let the table overflow horizontally; collapse secondary columns instead.
- **Don't** show placeholder, invented, or fabricated counts, quotas, users, or files.
