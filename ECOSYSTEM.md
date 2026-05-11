# The CaseMaster + vibe ecosystem

Four projects from the same author (LadFoxTom). This file explains
which one to reach for in which situation. None of them are required
to work on `casemaster-vibe` — but they're the natural building
blocks.

## The four projects

### 1. [Official `.NET` CaseMaster runtime](https://docs.casemaster.io/)

`CaseMaster.Web.exe`. Windows-only. The reference implementation —
ships Bootstrap 4, jQuery, Font Awesome, Select2, FullCalendar, plus
all framework helpers. Hosts `.cms` apps from a Windows machine.

**When you use it**: existing deployments that already run on
Windows; visual fidelity reference; the truth source for `.cms`
semantics.

### 2. [`cms-vercel`](https://github.com/LadFoxTom/Casemaster-Vercel)

TypeScript reimplementation of the CaseMaster runtime, deploys as a
single Vercel serverless function. Same `.cms` source, same Postgres
backend, no Windows host required.

**When you use it**: any modern deployment, especially greenfield;
when you want CI/CD via git push; when the hosting target is anything
non-Windows.

Status: stable enough to run a real 356-file warehouse-management
app end-to-end. Active development.

### 3. [`casemaster-prism`](https://github.com/LadFoxTom/casemaster-prism)

Design system + UI enhancement library for CaseMaster apps. Themeable
CSS variables, three preset looks (Linear / Tabler / Material), light
+ dark modes, component variants, and progressive enhancement modules
(sortable tables, autocomplete selects, datepickers, modals, toasts,
keyboard shortcuts).

**Crucially**: works on both runtimes. Drops in via one `<link>` + one
`<script>` tag. No `.cms` source changes required.

**When you use it**: any time you want a CaseMaster app to feel
modern. This is "free polish."

Status: working, 24 Playwright e2e tests, MIT licensed. Live at
casemaster-prism.vercel.app.

### 4. [`casemaster-bridge`](https://github.com/LadFoxTom/casemaster-bridge)

Monorepo bringing a React admin SPA to CaseMaster apps. The SPA reads
`.cms` source through a JSON API and renders a 2026-class admin UI.
Three deployment shapes (cms-vercel only, .NET + cms-vercel sidecar,
optional native C#).

**When you use it**: when the pages you need feel fundamentally
SPA-shaped — drag-drop dashboards, real-time, command palette,
optimistic mutations. Not for "just make it look better" — that's
what prism is for.

Status: early but functional. Single commit. Reviewer-owned-code,
shadcn philosophy. Includes a runnable WMS demo.

## Decision tree

| Situation | Reach for |
|---|---|
| "I want to write a CaseMaster app and deploy it." | **cms-vercel** (this repo already depends on it). |
| "My app works but looks like 2017." | **prism**. One `<link>` + one `<script>`. |
| "My app needs drag-drop dashboards, real-time, or a command palette." | **bridge**. Bigger commitment. |
| "I want fast local dev." | `npm run dev` (uses cms-vercel-dev, included). |
| "I'm running on Windows and need a sidecar JSON API for a React frontend." | **bridge**, deployment shape #2. |
| "I want visual parity between my Windows production and my Vercel dev." | **prism** on both, since it works on either runtime. |

## How they compose

```
                      .cms source (one canonical copy)
                              │
                              ▼
         ┌─────────────────────────────────────────────┐
         │  CaseMaster.Web.exe          cms-vercel     │   <- runtimes
         │  (production Windows)        (Vercel cloud) │
         └─────────────────────────────────────────────┘
                              │
                              ▼
                       rendered HTML
                              │
                              ▼
         ┌─────────────────────────────────────────────┐
         │       (optional) casemaster-prism           │   <- visual layer
         │     drops in via <link> + <script>          │
         └─────────────────────────────────────────────┘

   (parallel track, if you need SPA UX:)

         .cms source ──► casemaster-bridge JSON API ──► React SPA
```

A given CaseMaster app can pick: just runtime, runtime + prism, or
runtime + prism + bridge (or just bridge for the SPA-shaped pages
plus the runtime's HTML for everything else). All three layers are
opt-in.

## What this `casemaster-vibe` repo uses

- **`cms-vercel`** — always (it's how the app runs).
- **`casemaster-prism`** — recommended; add when you want polish.
  Drop it into `public/lib/prism/` or load from CDN. Document the
  decision in `notes/` when you turn it on.
- **`casemaster-bridge`** — only if you decide to add a SPA layer.
  Probably overkill for an early vibe app.

## A word on versions

Each of the four projects evolves independently. When something
breaks across a boundary (e.g. prism v0.2 vs cms-vercel v0.1.x),
expect the fix to live in whichever project owns the contract — not
necessarily in this app. Surface it to the user with a clear pointer
to which repo needs the change.
