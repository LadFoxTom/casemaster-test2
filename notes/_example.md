# Example note — paste DATABASE_URL without quotes

**Date**: 2026-05-08
**Trigger**: Spent ~30 minutes on a session where `hasDbUrl` was
`false` in `/api?diag=1` despite the user pasting a working Neon URL
into `.env.local`.

## Lesson

Vercel CLI's env-file loader handles surrounding quotes inconsistently
across versions. A line like:

```
DATABASE_URL='postgres://user:pass@host/db?sslmode=require'
```

…may silently parse to an empty string, leaving the function process
with no env var. Paste WITHOUT surrounding quotes:

```
DATABASE_URL=postgres://user:pass@host/db?sslmode=require
```

## Why

Different Vercel CLI versions strip / preserve quotes differently. We
discovered this in a real session by adding `dbUrlLength` to
`/api?diag=1`'s output and seeing the length was 0 even though the
file had content.

## Workaround when you can't fix the file

If the project is linked to a Vercel cloud project, push the var
directly:

```powershell
npx vercel env add DATABASE_URL development
```

…and restart `vercel dev`. The cloud value bypasses the local
env-file loader.

## Footnote

- The runtime's diagnostic surface for this lives at
  `packages/runtime/src/handler.ts`, around the `diag=1` endpoint.
- `CONVERTING.md` step 4 in the cms-vercel repo documents this in
  the public docs.
