# Initial ERP skeleton

**Date**: 2026-05-11
**Trigger**: User asked for a simple ERP system built on cms-vercel.

## What's in the first cut

Seven BOs in `app/bo/erp/`:

- `product`              — sku, name, description, unit_price, stock_qty, is_active, created_at
- `customer`             — name, email, phone, address, is_active, created_at
- `supplier`             — same shape as customer
- `sales_order`          — customer_id, order_date, status, total_amount, notes
- `sales_order_line`     — sales_order_id, product_id, quantity, unit_price, line_total
- `purchase_order`       — supplier_id, order_date, status, total_amount, notes
- `purchase_order_line`  — purchase_order_id, product_id, quantity, unit_price, line_total

SQL DDL lives in `migrations/001_init.sql`. **Run that once** against
the configured Postgres before starting the app — the runtime does
not auto-create tables.

## Pages

- `app/page/index.cms` — dashboard. KPI cards (counts + open-order
  counts) and "recent 10" tables for sales and purchase orders.
  Links to `/maintenance/erp/<bo>` for each entity.
- `app/page/sales/order.cms` — sales-order detail. URL
  `/page/sales/order?id=N`. Shows the header (`bo.quickLoad`) plus
  all lines (`iterator.ofEntity` with `where: 'sales_order_id={[id]}'`).
- `app/page/purchases/order.cms` — mirror of the above for POs.

Everything else (list / create / edit / delete) leans on the
runtime's auto-CRUD at `/maintenance/<bo-path>`. No custom forms yet.

## Open trade-offs

- **Line totals are not recomputed**. The schema stores `line_total`
  and `total_amount` as plain numeric columns. The user enters them
  on the auto-CRUD form. A future iteration could compute them in a
  custom create/edit page or via a trigger.
- **`is_active` filtering** isn't applied anywhere yet — products /
  customers / suppliers show up in lists regardless of the flag.
- **No prism polish**. Bare Bootstrap 4 shell as shipped by the
  runtime. The user can opt in to prism later (see `ECOSYSTEM.md`).

## Why these choices

- Lean on `/maintenance/<bo>` for list/edit because the user is new
  to `.cms`; less custom code = fewer places to debug.
- Order-detail pages are the one place where a custom page earns its
  keep: header-plus-lines is the canonical ERP view and the
  auto-CRUD page can't render it.
- Decimal precision: 2 for money, 3 for quantities. Matches the
  schema's `numeric(15,2)` / `numeric(15,3)`.
