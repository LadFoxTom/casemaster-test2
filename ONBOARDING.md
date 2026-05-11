# Onboarding — where we are

Living doc. **Update as work progresses.** Each session can write a
one-line update here before signing off so the next session lands in
the right place.

## Current state

- Simple ERP skeleton in place as of `2026-05-11`. Seven BOs under
  `app/bo/erp/`, a dashboard at `/`, custom order-detail pages at
  `/page/sales/order` and `/page/purchases/order`. Everything else
  uses runtime auto-CRUD at `/maintenance/erp/<bo>`.
- Stack: `cms-vercel` runtime, Postgres, Vercel deploy.
- Local dev: `npm run dev` (cms-vercel-dev, fast). NOT `npx vercel dev`.
- No prism integrated yet. No bridge.

## What's done

- [x] Folder layout + docs (CLAUDE.md, README.md, primer, ecosystem, references).
- [x] Boilerplate (`api/index.ts`, `package.json`, `vercel.json`, `.env.example`).
- [x] ERP BOs: product, customer, supplier, sales_order(_line), purchase_order(_line).
- [x] SQL DDL in `migrations/001_init.sql`.
- [x] Dashboard with KPI cards + recent-orders tables.
- [x] Sales- and purchase-order detail pages (header + lines).

## What's next

Before first run:
1. `cp .env.example .env.local` and paste a Postgres `DATABASE_URL`
   (no surrounding quotes — see `notes/_example.md`).
2. Run `migrations/001_init.sql` against that database (Neon SQL
   editor or `psql -f migrations/001_init.sql`).
3. `npm install` then `npm run dev` → http://localhost:3000.
4. Seed a row or two via `/maintenance/erp/product`,
   `/maintenance/erp/customer`, etc.

After that, likely candidates:
- Custom "create sales order with lines in one form" page (auto-CRUD
  makes you enter the header, then jump to the lines BO separately).
- Auto-recompute `line_total` / `total_amount` on save (trigger or
  custom save page).
- Drop in `casemaster-prism` for visual polish.

## Decisions and gotchas

See `notes/` for individual decision records. Quick summary of the
ones that matter today:

| Date | Decision |
|---|---|
| 2026-05-11 | Initial scaffold. |
| 2026-05-11 | Simple-ERP skeleton; see `notes/2026-05-11-erp-skeleton.md`. |
| 2026-05-11 | Prism wired in; see `notes/2026-05-11-prism-integration.md`. |

## What's blocked

Nothing today.

## Open questions for the human

- Should line totals / order totals be computed (trigger or custom
  save page), or kept as plain user-entered fields?
- Want prism polish next, or another ERP feature first
  (e.g. one-page order entry with multiple lines)?
