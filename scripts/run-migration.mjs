#!/usr/bin/env node
// One-shot migration runner: reads DATABASE_URL from .env.local, runs
// migrations/<file>.sql (default: 001_init.sql). Idempotent if the SQL
// is. Usage: node scripts/run-migration.mjs [filename]

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const envPath = join(root, '.env.local');
if (!existsSync(envPath)) {
    console.error('no .env.local at', envPath);
    process.exit(2);
}
for (const raw of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) process.env[m[1]] = m[2];
}

const file = process.argv[2] ?? '001_init.sql';
const sqlPath = join(root, 'migrations', file);
if (!existsSync(sqlPath)) {
    console.error('migration not found:', sqlPath);
    process.exit(2);
}
const sql = readFileSync(sqlPath, 'utf8');

if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL not set after parsing .env.local');
    process.exit(2);
}

const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});
await client.connect();
try {
    console.log('running', file, '...');
    await client.query(sql);
    const { rows } = await client.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema='public'
          AND table_name = ANY($1)
        ORDER BY table_name
    `, [[
        'product','customer','supplier',
        'sales_order','sales_order_line',
        'purchase_order','purchase_order_line',
    ]]);
    console.log('ok. tables present:', rows.map(r => r.table_name).join(', '));
} finally {
    await client.end();
}
