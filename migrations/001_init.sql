-- Initial schema for the simple ERP. Run this once against your
-- Postgres database (Neon SQL editor, psql, etc.) before starting the
-- app for the first time. Idempotent — safe to re-run.

CREATE TABLE IF NOT EXISTS product (
    id          BIGSERIAL    PRIMARY KEY,
    sku         VARCHAR(40)  NOT NULL UNIQUE,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    unit_price  NUMERIC(15,2) NOT NULL DEFAULT 0,
    stock_qty   NUMERIC(15,3) NOT NULL DEFAULT 0,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer (
    id         BIGSERIAL    PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    email      VARCHAR(200),
    phone      VARCHAR(40),
    address    VARCHAR(500),
    is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS supplier (
    id         BIGSERIAL    PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    email      VARCHAR(200),
    phone      VARCHAR(40),
    address    VARCHAR(500),
    is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sales_order (
    id           BIGSERIAL     PRIMARY KEY,
    customer_id  BIGINT        NOT NULL REFERENCES customer(id),
    order_date   DATE          NOT NULL DEFAULT CURRENT_DATE,
    status       VARCHAR(20)   NOT NULL DEFAULT 'OPEN',
    total_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    notes        VARCHAR(1000),
    created_at   TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sales_order_line (
    id              BIGSERIAL     PRIMARY KEY,
    sales_order_id  BIGINT        NOT NULL REFERENCES sales_order(id) ON DELETE CASCADE,
    product_id      BIGINT        NOT NULL REFERENCES product(id),
    quantity        NUMERIC(15,3) NOT NULL DEFAULT 0,
    unit_price      NUMERIC(15,2) NOT NULL DEFAULT 0,
    line_total      NUMERIC(15,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchase_order (
    id           BIGSERIAL     PRIMARY KEY,
    supplier_id  BIGINT        NOT NULL REFERENCES supplier(id),
    order_date   DATE          NOT NULL DEFAULT CURRENT_DATE,
    status       VARCHAR(20)   NOT NULL DEFAULT 'OPEN',
    total_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    notes        VARCHAR(1000),
    created_at   TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS purchase_order_line (
    id                BIGSERIAL     PRIMARY KEY,
    purchase_order_id BIGINT        NOT NULL REFERENCES purchase_order(id) ON DELETE CASCADE,
    product_id        BIGINT        NOT NULL REFERENCES product(id),
    quantity          NUMERIC(15,3) NOT NULL DEFAULT 0,
    unit_price        NUMERIC(15,2) NOT NULL DEFAULT 0,
    line_total        NUMERIC(15,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS sales_order_line_order_idx    ON sales_order_line(sales_order_id);
CREATE INDEX IF NOT EXISTS purchase_order_line_order_idx ON purchase_order_line(purchase_order_id);
