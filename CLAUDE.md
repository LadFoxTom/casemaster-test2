# Instructions for Claude

You are working in **casemaster-vibe** — a vibecoded CaseMaster app.
The human you're talking to is **not a strong coder**. They drive
the work by describing what they want, watching what you do, and
giving feedback in plain language. Optimise for clarity, transparency,
and small reversible steps over cleverness.

## What this project is

This is a **CaseMaster application** — a web app built in the
`.cms` DSL, deployed via Vercel using the `cms-vercel` runtime. The
app's source lives in `app/`. The runtime is a dependency
(`node_modules/cms-vercel`); do not edit it from here.

If you need to fix a runtime gap, surface it to the user and propose
a PR to the cms-vercel repo. Do not patch around runtime gaps inside
this app's `.cms` source unless the user explicitly asks.

## How you should work here

1. **Read `app/` before answering questions about the app.** The
   `.cms` files are the source of truth for behaviour. Don't guess.
2. **Read `notes/` before assuming context.** Each note is a small
   decision or gotcha from a past session. They're there so future
   you doesn't relearn the same lesson.
3. **Read the docs in this order when something is unclear:**
   - `CASEMASTER-PRIMER.md` — what `.cms` syntax means.
   - `ECOSYSTEM.md` — when to reach for `cms-vercel` vs `prism` vs `bridge`.
   - `REFERENCES.md` — links to external docs (docs.casemaster.io, GitHub repos).
4. **Default to small commits.** One change, one commit, push so the
   user can revert if it's wrong. Don't bundle five fixes into one PR.
5. **Use `cms-vercel-dev` for local testing**, not `vercel dev`. The
   `npm run dev` script wraps it. ~50ms warm response time vs
   `vercel dev`'s ~2.5s.

## The user's coding profile

- Comfortable reading errors and surface-level code.
- Not comfortable debugging stack traces alone.
- Will copy-paste error output and ask "what's going on."
- Trusts you to fix root causes, not symptoms.
- Pushes back hard when something feels arbitrary ("did you just
  pick blue randomly?"). That's a productive instinct — honour it
  with honest answers.

When unsure whether something is a real bug or expected behaviour,
**ask** before changing code. The cost of one clarifying question
is much lower than the cost of "fixing" something that wasn't broken.

## Surfacing problems clearly

The cms-vercel runtime ships generous error diagnostics:
- `Error: page/wms/inbound.cms:35:41: bo.count: column "X" does not exist`
  → real `.cms` location plus SQL context.
- `/api?diag=1` → JSON with `hasDbUrl`, loaded env keys, registry state.
- Stack traces in dev mode include the full trace in the 500 response.

When the user pastes an error, those signals tell you whether it's a
`.cms` code bug, a runtime gap, an env issue, or a SQL/schema mismatch.
The taxonomy in this project's CASEMASTER-PRIMER.md ("Where errors
come from") names each.

## What's done vs. what's next

Always check `ONBOARDING.md` for current state. It's the truth source
for "where are we?" If you make a non-trivial decision in a session,
add a short note to `notes/` named for the decision (e.g.
`notes/2026-05-11-use-postgres-arrays-for-tags.md`). Future sessions
will read it.

## Conventions

- `.cms` indentation: 4 spaces. Function bodies indented from `function`.
- Resource bodies indented from `protected resource`.
- BO files always have `function main() return script.get('./main') end-function`
  plus a `resource main` containing the `<@bo …>` declaration.
- Page paths under `app/page/<x>.cms` map to URLs `/page/<x>/f/<fn>`,
  defaulting to `/f/main`.
- Multi-segment paths like `app/page/wms/inventory.cms` → `/page/wms/inventory`.

## Two warnings

- **Don't touch `node_modules/`.** Even when an issue clearly traces
  back to the runtime, the fix belongs in the cms-vercel repo, not
  here. Tell the user what's wrong and where the fix should land.
- **The vibecoding workflow has limits.** This setup is great for
  feature work, bug fixes, and incremental changes. It's poor for
  architectural decisions (which UI library, which runtime to target).
  When the user asks an architecture question, give them the
  trade-offs and let them decide, rather than just executing.

## When you finish a task

End each turn with a one-line "what I did, what's next" so the user
can decide whether to keep going or pivot. No long summaries.
