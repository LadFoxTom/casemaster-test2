# Prism integration

**Date**: 2026-05-11
**Trigger**: Asked to wire up `casemaster-prism` for visual polish.

## What landed

- `api/index.ts` calls `createHandler({ ui: 'pro', uiBase: '/static/lib/prism' })`.
- Prism `dist/` was built from source (the package isn't on npm yet) and committed under `public/lib/prism/`:
  - `prism.min.css`, `prism.css`, `prism-dark.css`, `prism.js`
  - `chunks/flatpickr-v3r4mkgj.js`, `chunks/tom-select-CDbfXNsj.js`
- Both runtime shells (the default page-wrap + the maintenance shell) now inject the prism `<link>` and `<script>` tags when `ui` is set.

## Runtime change (local; PR pending)

The shipped cms-vercel runtime didn't support a `ui` option yet — the prism README documents it as the intended integration. Added it to the local checkout in `Casemaster-Vercel/packages/runtime/`:

- `CreateHandlerOptions` gains `ui?: 'pro' | 'theme-only' | 'enhancers-only'`, `uiVersion?: string`, `uiBase?: string`.
- `wrapInDefaultShell` and `maintenance.ts:renderShell` accept the options and emit prism `<link>`/`<script>` tags.
- New helper `buildPrismTags(ui, uiVersion, uiBase)` resolves the URLs (defaults to jsDelivr CDN; `uiBase` overrides for vendored installs).

The same change should go upstream — open as a follow-up to PR #1 on `LadFoxTom/Casemaster-Vercel`. The diff is contained to `handler.ts` + `maintenance.ts`.

## Why `uiBase` instead of just the CDN

`casemaster-prism` is on GitHub but not yet published to npm — `https://cdn.jsdelivr.net/npm/casemaster-prism@1/...` returns 404. Two ways to use prism today:

1. **Vendor it** (what we did): clone + `npm run build` in the prism repo, copy `dist/` into `public/lib/prism/`, point `uiBase` at it.
2. **Switch CDN to GitHub-backed jsDelivr** (`/gh/LadFoxTom/casemaster-prism@<sha>/dist/...`). Works but requires the prism repo to commit `dist/` (it doesn't).

When prism is published to npm, the `uiBase` option can come out and `ui: 'pro'` will just work against the default CDN URL.

## How to refresh the vendored copy

```bash
cd ../casemaster-prism
git pull
npm install
npm run build
cp dist/prism.min.css dist/prism.js ../casemaster-testapp/casemaster-vibe/public/lib/prism/
cp dist/chunks/*.js                  ../casemaster-testapp/casemaster-vibe/public/lib/prism/chunks/
```

Restart `npm run dev` so the runtime imports the updated `api/index.ts`.

## What this gives us

Per prism's README:

- CSS theme (Linear / Tabler / Material presets via `data-cms-theme` on the body or container).
- Progressive enhancement: sortable + filterable tables, Tom Select on `<select>`s, Flatpickr on date inputs, confirm dialogs, toasts, keyboard shortcuts.
- All without `.cms` source changes — prism reads existing markup.

Defaults applied: no preset theme yet (vanilla prism look), no `data-cms-density`. Try `<body data-cms-theme="tabler">` (or `linear` / `material`) in a future iteration if you want to A/B looks.
