# casemaster-vibe

A starter for vibecoding [CaseMaster](https://docs.casemaster.io/)
apps with Claude. The app source lives in `app/`. The runtime
(`cms-vercel`) is a dependency. Deploys to Vercel.

This repo is shaped so a fresh Claude session can pick up where the
last one left off without you re-explaining anything. The
single most important file is **[`CLAUDE.md`](./CLAUDE.md)** — that's
the project's north star, auto-loaded by Claude Code on every session.

## Quick start

```bash
npm install
cp .env.example .env.local         # paste DATABASE_URL (no quotes)
npm run dev                        # fast local server, ~50ms warm
# → http://localhost:3000
```

## Workflow

1. Tell Claude what you want.
2. Watch what it does. If something looks off, paste the error or
   describe the wrong behaviour.
3. Claude iterates. Each non-trivial decision gets a short note in
   `notes/` so future sessions don't relearn it.
4. When happy, `npx vercel --prod` ships it.

## What's in this repo

| Path | Purpose |
|---|---|
| `CLAUDE.md` | Instructions Claude auto-loads every session. Edit when conventions change. |
| `ONBOARDING.md` | "Where are we?" — current state, recent decisions. Update as work progresses. |
| `CASEMASTER-PRIMER.md` | Background on `.cms` syntax and concepts (for Claude or new humans). |
| `ECOSYSTEM.md` | When to reach for `cms-vercel` vs `casemaster-prism` vs `casemaster-bridge`. |
| `REFERENCES.md` | External docs: `docs.casemaster.io`, the three GitHub repos. |
| `app/` | Your `.cms` source — pages, BOs, scripts. Edit freely. |
| `api/index.ts` | 3-line Vercel handler — wires the runtime to Vercel's serverless model. |
| `public/` | Static assets (CSS, JS, images) served at `/static/*`. |
| `notes/` | Session decisions and gotchas. Lightweight. |
| `proposals/` | Planning docs for bigger pieces of work. |
| `vercel.json` | Routing config (URL rewrites + cron). Rarely changes. |

## Tech stack

- **Language**: `.cms` (CaseMaster's DSL) for app logic + UI.
- **Runtime**: [`cms-vercel`](https://github.com/LadFoxTom/Casemaster-Vercel) — runs `.cms` files as a Vercel serverless function.
- **DB**: Postgres (Neon recommended; any Postgres works).
- **UI** (optional): [`casemaster-prism`](https://github.com/LadFoxTom/casemaster-prism) for theme + progressive enhancement.
- **SPA admin** (optional): [`casemaster-bridge`](https://github.com/LadFoxTom/casemaster-bridge) if you want React on top.

See `ECOSYSTEM.md` for when to use each.
