# Onboarding — where we are

Living doc. **Update as work progresses.** Each session can write a
one-line update here before signing off so the next session lands in
the right place.

## Current state

- Repo scaffolded `2026-05-11`. No app code yet — just the starter
  page (`app/page/index.cms`) and a sample BO (`app/bo/demo/note.cms`).
- Stack: `cms-vercel` runtime, Postgres, Vercel deploy.
- Local dev: `npm run dev` (cms-vercel-dev, fast). NOT `npx vercel dev`.
- No prism integrated yet. No bridge.

## What's done

- [x] Folder layout + docs (CLAUDE.md, README.md, primer, ecosystem, references).
- [x] Boilerplate (`api/index.ts`, `package.json`, `vercel.json`, `.env.example`).
- [x] Starter page that proves the runtime is wired up.
- [x] One example BO so Claude can see the declaration shape.

## What's next

Decide the first feature. Suggested first task:

1. Pick what the app is for. Without that, everything else is
   speculative.
2. Sketch the data model (BOs) in one paragraph.
3. Ask Claude to draft the first three pages: a list, a detail, an
   edit form. Iterate from there.

## Decisions and gotchas

See `notes/` for individual decision records. Quick summary of the
ones that matter today:

| Date | Decision |
|---|---|
| 2026-05-11 | Initial scaffold. |

## What's blocked

Nothing today.

## Open questions for the human

- What is this app actually going to do?
- Is there a real Postgres schema to point at, or do we start clean?
- Do you want prism's polish from day one, or keep it bare-bones?
