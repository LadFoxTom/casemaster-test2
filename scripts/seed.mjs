#!/usr/bin/env node
// Inserts sample products + customers. Idempotent: products keyed by
// sku (ON CONFLICT DO NOTHING); customers de-duped by exact name match.
// Usage:  node scripts/seed.mjs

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

const products = [
    ['SKU-001', 'Laptop 14"',          'Business laptop, 16GB RAM, 512GB SSD',           1199.00, 25],
    ['SKU-002', 'Wireless Mouse',       'USB-C wireless mouse, 2.4 GHz',                    24.90, 180],
    ['SKU-003', 'Mechanical Keyboard',  '87-key tenkeyless, brown switches',                89.00, 60],
    ['SKU-004', '27" Monitor',          'IPS 2560x1440, 75 Hz, HDMI + DP',                 329.00, 18],
    ['SKU-005', 'USB-C Hub',            '7-in-1 hub: HDMI, 3xUSB-A, SD, microSD, PD',       42.50, 95],
    ['SKU-006', 'Webcam 1080p',         'USB plug-and-play, fixed focus',                   59.00, 40],
    ['SKU-007', 'Noise-cancel Headset', 'Bluetooth + USB dongle, 30h battery',             199.00, 22],
    ['SKU-008', 'Desk Lamp',            'LED, 5 brightness levels, USB-C powered',          39.90, 75],
    ['SKU-009', 'Notebook A5',          'Hardback dotted notebook, 192 pages',               9.50, 300],
    ['SKU-010', 'Ergonomic Chair',      'Mesh back, adjustable lumbar + armrests',         449.00, 8 ],
];

const customers = [
    ['Acme Logistics BV',      'orders@acme-logistics.example',  '+31 20 555 0101', 'Hoofddorp, NL'],
    ['Northwind Trading Ltd',  'purchasing@northwind.example',   '+44 20 7946 0210', 'London, UK'],
    ['Globex Pharma SAS',      'supplies@globex-pharma.example', '+33 1 7000 4400',  'Lyon, FR'],
    ['Initech GmbH',           'einkauf@initech.example',        '+49 89 1234 5678', 'Munich, DE'],
    ['Stark Industries Inc.',  'procurement@stark.example',      '+1 415 555 0199',  'San Francisco, US'],
];

const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});
await client.connect();
try {
    // Products: ON CONFLICT (sku) DO NOTHING relies on the UNIQUE constraint
    // declared in 001_init.sql.
    let pInserted = 0;
    for (const [sku, name, description, price, stock] of products) {
        const r = await client.query(
            `INSERT INTO product (sku, name, description, unit_price, stock_qty, is_active)
             VALUES ($1, $2, $3, $4, $5, TRUE)
             ON CONFLICT (sku) DO NOTHING`,
            [sku, name, description, price, stock],
        );
        if (r.rowCount) pInserted++;
    }

    // Customers: no unique constraint on name, so guard with NOT EXISTS.
    let cInserted = 0;
    for (const [name, email, phone, address] of customers) {
        const r = await client.query(
            `INSERT INTO customer (name, email, phone, address, is_active)
             SELECT $1::varchar, $2::varchar, $3::varchar, $4::varchar, TRUE
             WHERE NOT EXISTS (SELECT 1 FROM customer WHERE name = $1::varchar)`,
            [name, email, phone, address],
        );
        if (r.rowCount) cInserted++;
    }

    const { rows: [{ pc }] }  = await client.query('SELECT COUNT(*)::int AS pc FROM product');
    const { rows: [{ cc }] }  = await client.query('SELECT COUNT(*)::int AS cc FROM customer');
    console.log(`products: ${pInserted} new (${pc} total)`);
    console.log(`customers: ${cInserted} new (${cc} total)`);
} finally {
    await client.end();
}
