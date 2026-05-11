#!/usr/bin/env node
// Seeds suppliers + sales/purchase orders (with lines). Idempotent:
// each section bails if rows already exist. Run after scripts/seed.mjs
// (which seeds products + customers). Usage:
//   node scripts/seed-orders.mjs

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env.local');
if (!existsSync(envPath)) { console.error('no .env.local'); process.exit(2); }
for (const raw of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) process.env[m[1]] = m[2];
}

const suppliers = [
    ['Foxconn Electronics Co.',  'sales@foxconn.example',     '+886 2 2268 3466', 'Taipei, TW'],
    ['LogiTech EU BV',           'b2b@logitech-eu.example',   '+31 35 800 0000',  'Hilversum, NL'],
    ['Steelcase Office Supplies','europe@steelcase.example',  '+49 511 1234 5678','Hannover, DE'],
];

// Each entry: [customerName, status, orderDateOffsetDays, notes, [ [sku, qty, unitPrice], ... ]]
// unitPrice null → use product's current unit_price (catalog price)
const salesOrders = [
    ['Acme Logistics BV',     'OPEN',    -2, 'Quarterly resupply',
        [['SKU-001', 3, null], ['SKU-002', 10, null], ['SKU-005', 5, null]]],
    ['Northwind Trading Ltd', 'OPEN',    -5, 'Project Kestrel',
        [['SKU-004', 6, null], ['SKU-007', 6, null]]],
    ['Globex Pharma SAS',     'OPEN',    -1, 'Lab refit',
        [['SKU-003', 4, null], ['SKU-009', 50, null], ['SKU-008', 4, 35.00]]],
    ['Initech GmbH',          'SHIPPED', -14, 'Onboarding kit batch',
        [['SKU-001', 2, null], ['SKU-002', 2, null], ['SKU-006', 2, null]]],
    ['Stark Industries Inc.', 'SHIPPED', -21, 'R&D hardware refresh',
        [['SKU-010', 2, null], ['SKU-004', 2, null], ['SKU-007', 2, 189.00]]],
    ['Acme Logistics BV',     'CLOSED',  -45, 'Year-end clearance',
        [['SKU-009', 200, 8.50]]],
];

const purchaseOrders = [
    ['Foxconn Electronics Co.',  'OPEN',    -7, 'Replenish laptops/monitors',
        [['SKU-001', 20, 980.00], ['SKU-004', 15, 270.00]]],
    ['LogiTech EU BV',           'OPEN',    -3, 'Peripherals top-up',
        [['SKU-002', 100, 14.00], ['SKU-003', 40, 58.00], ['SKU-006', 30, 38.00]]],
    ['Steelcase Office Supplies','SHIPPED', -30, 'Office expansion',
        [['SKU-010', 10, 320.00], ['SKU-008', 25, 22.00]]],
    ['LogiTech EU BV',           'CLOSED',  -60, 'Headset accessory bundle',
        [['SKU-007', 30, 145.00], ['SKU-005', 50, 26.00]]],
];

const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});
await client.connect();

async function lookup(table, where, params) {
    const { rows } = await client.query(`SELECT id FROM ${table} WHERE ${where} LIMIT 1`, params);
    return rows[0]?.id ?? null;
}

try {
    // ── Suppliers ──────────────────────────────────────────────────
    let supplierInserted = 0;
    for (const [name, email, phone, address] of suppliers) {
        const r = await client.query(
            `INSERT INTO supplier (name, email, phone, address, is_active)
             SELECT $1::varchar, $2::varchar, $3::varchar, $4::varchar, TRUE
             WHERE NOT EXISTS (SELECT 1 FROM supplier WHERE name = $1::varchar)`,
            [name, email, phone, address],
        );
        if (r.rowCount) supplierInserted++;
    }

    // ── Sales orders ───────────────────────────────────────────────
    const { rows: [{ soCount }] } = await client.query(`SELECT COUNT(*)::int AS "soCount" FROM sales_order`);
    let salesInserted = 0, salesLines = 0;
    if (soCount === 0) {
        for (const [custName, status, offset, notes, lines] of salesOrders) {
            const custId = await lookup('customer', 'name = $1::varchar', [custName]);
            if (!custId) { console.warn('missing customer:', custName); continue; }

            const { rows: [{ id: orderId }] } = await client.query(
                `INSERT INTO sales_order (customer_id, order_date, status, total_amount, notes)
                 VALUES ($1, CURRENT_DATE + ($2 || ' days')::interval, $3, 0, $4)
                 RETURNING id`,
                [custId, String(offset), status, notes],
            );
            salesInserted++;

            let total = 0;
            for (const [sku, qty, priceOverride] of lines) {
                const { rows: [prod] } = await client.query(
                    'SELECT id, unit_price FROM product WHERE sku = $1', [sku],
                );
                if (!prod) { console.warn('missing product:', sku); continue; }
                const unitPrice = priceOverride ?? Number(prod.unit_price);
                const lineTotal = +(qty * unitPrice).toFixed(2);
                await client.query(
                    `INSERT INTO sales_order_line (sales_order_id, product_id, quantity, unit_price, line_total)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [orderId, prod.id, qty, unitPrice, lineTotal],
                );
                total += lineTotal;
                salesLines++;
            }
            await client.query(
                `UPDATE sales_order SET total_amount = $1 WHERE id = $2`,
                [+total.toFixed(2), orderId],
            );
        }
    }

    // ── Purchase orders ────────────────────────────────────────────
    const { rows: [{ poCount }] } = await client.query(`SELECT COUNT(*)::int AS "poCount" FROM purchase_order`);
    let poInserted = 0, poLines = 0;
    if (poCount === 0) {
        for (const [supName, status, offset, notes, lines] of purchaseOrders) {
            const supId = await lookup('supplier', 'name = $1::varchar', [supName]);
            if (!supId) { console.warn('missing supplier:', supName); continue; }

            const { rows: [{ id: orderId }] } = await client.query(
                `INSERT INTO purchase_order (supplier_id, order_date, status, total_amount, notes)
                 VALUES ($1, CURRENT_DATE + ($2 || ' days')::interval, $3, 0, $4)
                 RETURNING id`,
                [supId, String(offset), status, notes],
            );
            poInserted++;

            let total = 0;
            for (const [sku, qty, cost] of lines) {
                const { rows: [prod] } = await client.query(
                    'SELECT id FROM product WHERE sku = $1', [sku],
                );
                if (!prod) { console.warn('missing product:', sku); continue; }
                const lineTotal = +(qty * cost).toFixed(2);
                await client.query(
                    `INSERT INTO purchase_order_line (purchase_order_id, product_id, quantity, unit_price, line_total)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [orderId, prod.id, qty, cost, lineTotal],
                );
                total += lineTotal;
                poLines++;
            }
            await client.query(
                `UPDATE purchase_order SET total_amount = $1 WHERE id = $2`,
                [+total.toFixed(2), orderId],
            );
        }
    }

    const totals = await client.query(`
        SELECT
            (SELECT COUNT(*)::int FROM supplier)                                                     AS sup,
            (SELECT COUNT(*)::int FROM sales_order)                                                  AS so,
            (SELECT COUNT(*)::int FROM sales_order   WHERE status = 'OPEN')                          AS so_open,
            (SELECT COUNT(*)::int FROM sales_order_line)                                             AS so_lines,
            (SELECT COUNT(*)::int FROM purchase_order)                                               AS po,
            (SELECT COUNT(*)::int FROM purchase_order WHERE status = 'OPEN')                         AS po_open,
            (SELECT COUNT(*)::int FROM purchase_order_line)                                          AS po_lines
    `);
    const t = totals.rows[0];
    console.log(`suppliers:        ${supplierInserted} new (${t.sup} total)`);
    console.log(`sales orders:     ${salesInserted} new (${t.so} total, ${t.so_open} open, ${t.so_lines} lines)`);
    console.log(`purchase orders:  ${poInserted} new (${t.po} total, ${t.po_open} open, ${t.po_lines} lines)`);
} finally {
    await client.end();
}
