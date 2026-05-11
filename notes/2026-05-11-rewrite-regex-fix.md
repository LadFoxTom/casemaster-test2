# cms-vercel-dev rewrite regex bug (multi-segment paths)

**Date**: 2026-05-11
**Trigger**: `/page/sales/order?id=1` returned 500 with
`iterator.ofEntity: syntax error at or near "="` — but `?id=42` and
`?id=99` for the same page worked. Investigation traced it to
`qs.getUntrusted('id')` returning `"1?id=1"` (the query string
concatenated to itself) when the rewrite missed.

## Root cause

`packages/runtime/bin/dev.mjs` `applyRewrite()` builds a regex from the `source` pattern in `vercel.json` to convert `:param*` placeholders to named capture groups. Two passes:

1. Escape regex metachars in the source.
2. Replace `:name*` placeholders with `(?<name>.*)`, then `:name` (no star) with `(?<name>[^/]+)`.

The bug: pass 1's escape class **`[.+?^${}()|[\]\\]`** omits `*`. So:

- `*` survives unescaped into the result.
- Pass 2's regex `/:([a-zA-Z_]+)\\\*/g` requires an escaped `\*` — never matches.
- Pass 3 then matches the now-unaccompanied `:path` and replaces it with `(?<path>[^/]+)`, leaving the original `*` floating.
- Final regex for `source: "/page/:path*"` is `^/page/(?<path>[^/]+)*$`, which only matches *single-segment* paths after `/page/`. `/page/sales/order` and `/page/purchases/order` fail to match → no rewrite → `req.url` stays as the original `/page/...?id=…`.

Then `handler.ts`'s `_p`-extraction logic, finding no `_p`, treats the FULL `req.url` (including its qs) as the proxied path and ALSO appends `remainingQs` from `tmp.searchParams.toString()`. Result: `/page/sales/order?id=1?id=1`. `URLSearchParams.get('id')` then returns `"1?id=1"`. The boolean-coercion regex in `compileWhere` (`/\b(\w+)\s*=\s*([01])\b/`) didn't trip because the `?` broke word boundaries — but the SQL still got `WHERE sales_order_id=1?id=1` and PG rejected it as a syntax error near `=`.

Why `?id=42` worked: `/page/.../order` paths only fail when the rewrite would have rewritten *and didn't* — but `/maintenance/erp/product` and `/` paths happened to work either way. For sales/order it failed for every `?id=N`; what looked like "only id=1 fails" was an artefact of partial earlier fixes. Once tested cleanly, all ids broke.

## Fix

`packages/runtime/bin/dev.mjs`:

```diff
-        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')              // escape regex chars
+        .replace(/[.+?^${}()|[\]\\*]/g, '\\$&')             // escape regex chars (incl. *)
         .replace(/:([a-zA-Z_]+)\\\*/g, '(?<$1>.*)')         // :path*  → catch-all
         .replace(/:([a-zA-Z_]+)/g, '(?<$1>[^/]+)') +        // :slug   → segment
```

Adding `*` to the escape class produces `\*` in the intermediate string, which pass 2's `/:([a-zA-Z_]+)\\\*/g` now matches, replacing `:path\*` with `(?<path>.*)`. Multi-segment paths route correctly.

## How to apply upstream

The fix lives in the local cms-vercel checkout. PR alongside the prism `ui:` change (also pending upstream). Suggested PR title:

> fix(dev): include `*` in regex-escape class so `:param*` rewrites match

Add a Playwright/vitest case that hits `/page/foo/bar?id=1` and asserts `qs.getUntrusted('id')` is `"1"`, not `"1?id=1"`.

## Workaround note (none needed locally)

The runtime ships built `dist/` from the local checkout, so the fix is live. If anyone updates the github dep before the PR merges, they'll regress; the symptom to look for is multi-segment `/page/...` routes returning 500 with `iterator.ofEntity` errors and `qs.getUntrusted` doubled values.
