# Decision and gotcha notes

Lightweight session memory. Each file is one decision or one lesson
learned. Future Claude sessions read this folder to avoid re-walking
the same paths.

## When to write a note

- A non-obvious decision was made ("we picked X over Y because…").
- A gotcha was discovered that surprised the user or Claude.
- A workaround landed for a runtime/upstream bug.
- A "remember this for next time" insight from any source.

## When NOT to write a note

- The information is in the actual code already (just read the code).
- The decision is documented in a more authoritative place (e.g.
  `docs.casemaster.io`, `CASEMASTER-PRIMER.md`).
- It's session-internal scratch ("we tried X, didn't work, moved
  on") — those die with the session.

## File-naming convention

```
YYYY-MM-DD-slug.md
```

Examples:
- `2026-05-11-initial-scaffold.md`
- `2026-05-12-use-postgres-arrays-for-tags.md`
- `2026-05-14-env-loading-quirk-on-vercel-link.md`

## File format

```markdown
# {short title}

**Date**: 2026-MM-DD
**Trigger**: {what made us write this}

## Decision / lesson

{the thing — 1-3 paragraphs max}

## Why

{the reasoning}

## Footnote

{links to related code, PRs, docs}
```

Keep it short. If a note is longer than ~30 lines, it's probably a
proposal — move it to `proposals/`.

## Example note

See `_example.md` for the shape.
