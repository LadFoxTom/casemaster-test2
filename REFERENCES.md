# External references

For Claude and humans. When something is unclear, this is the
priority order for where to look.

## Authoritative docs

### [`docs.casemaster.io`](https://docs.casemaster.io/) — the canonical CaseMaster reference

Source-of-truth for the `.cms` language and the official runtime's
semantics. When `CASEMASTER-PRIMER.md` and `docs.casemaster.io`
disagree, **trust the docs site**. Then update the primer.

Documentation structure (from the site):
- Release History
- Introduction
- Overview
- Getting Started
- Scripting
- Expressions
- Business Objects
- Queries
- Page mechanics

When a builtin's behaviour is ambiguous, search the Scripting and
Expressions sections.

## GitHub repos

### [`LadFoxTom/Casemaster-Vercel`](https://github.com/LadFoxTom/Casemaster-Vercel) — the serverless runtime

Where the cms-vercel runtime lives. Files you'll reach for:

| Path | Use when |
|---|---|
| `README.md` | high-level overview, quick start |
| `HOWTOLAUNCH.md` | first-time greenfield deploy |
| `CONVERTING.md` | porting an existing CaseMaster app |
| `BUILDING.md` | adding new features to an app |
| `UNSUPPORTED.md` | "is this feature in the runtime yet?" |
| `packages/runtime/API.md` | every builtin's signature |
| `packages/runtime/src/eval.ts` | the interpreter — read this when "is X a runtime bug?" |
| `packages/runtime/src/render.ts` | qualifier → HTML — read this when a `<@page/...>` doesn't render |
| `CHANGELOG.md` | what changed recently |

If you discover a runtime gap from this app, the PR goes in this
repo, not here.

### [`LadFoxTom/casemaster-prism`](https://github.com/LadFoxTom/casemaster-prism) — the design system

Where prism's CSS + progressive-enhancement JS lives. Files of note:

| Path | Use when |
|---|---|
| `README.md` | what prism is, how to integrate |
| (CSS sources) | "what variable controls the primary colour?" |
| Test snapshots | "what does X look like with prism applied?" |

Live demo: <https://casemaster-prism.vercel.app>.

### [`LadFoxTom/casemaster-bridge`](https://github.com/LadFoxTom/casemaster-bridge) — the SPA bridge

Where the React admin SPA + JSON API adapter live. Files of note:

| Path | Use when |
|---|---|
| `README.md` | overview, the three deployment shapes |
| `packages/api-spec/` | the JSON contract the adapters implement |
| `packages/admin/` | the React SPA |
| `examples/wms-vercel/` | a working demo |

Probably skip on day one — bring it in when an SPA UX is genuinely
the right answer.

## Vercel docs

When deployment / env / Vercel-specific stuff is the issue:
- <https://vercel.com/docs> — general
- <https://vercel.com/docs/cli/env> — env var management
- <https://vercel.com/docs/functions> — serverless function model
- <https://vercel.com/docs/cron-jobs> — for the scheduled tasks

## Postgres / Neon

- <https://neon.tech/docs> — Neon-specific (connection string format,
  branching, the pooler endpoint)
- <https://www.postgresql.org/docs/16/> — Postgres reference for SQL
  syntax questions

## Bootstrap 4

The default CSS framework both runtimes ship. When something looks
wrong visually:
- <https://getbootstrap.com/docs/4.6/> — class reference

(Note: Bootstrap **4**, not 5 — `.NET` uses BS4 and cms-vercel matches
to preserve visual parity. BS5 idioms like `bg-body-secondary` won't
work.)

## Tooling refs (only if you touch them)

- `tsx` <https://tsx.is/> — used by `cms-vercel-dev` to load TS handlers.
- `pg` <https://node-postgres.com/> — the Postgres driver cms-vercel uses.
- `tom-select` <https://tom-select.js.org/> — prism uses this for enhanced selects.
- `flatpickr` <https://flatpickr.js.org/> — prism uses this for date pickers.

## Quick lookup table

| You're stuck on… | First place to look |
|---|---|
| "Does `.cms` have a builtin for X?" | `docs.casemaster.io` Scripting / Expressions section, then `packages/runtime/API.md` in cms-vercel |
| "Is this feature in cms-vercel yet?" | `UNSUPPORTED.md` in cms-vercel |
| "How do I write this `.cms` pattern?" | `docs.casemaster.io` + the `casemaster-runtime/` reference app if you have one locally |
| "Why does my page look wrong?" | Browser dev tools first; then check default shell in `packages/runtime/src/handler.ts` |
| "Why is this query failing?" | The SQL is in the error body (cms-vercel surfaces it); compare to your BO declaration |
| "What did the last session decide about X?" | `notes/` in this repo |
