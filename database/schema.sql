CREATE TABLE IF NOT EXISTS customers (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(120) NOT NULL,
    email   VARCHAR(254) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
    id        SERIAL PRIMARY KEY,
    name      VARCHAR(200) NOT NULL,
    category  VARCHAR(64)  NOT NULL,
    price     NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

CREATE TABLE IF NOT EXISTS orders (
    id          SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    product_id  INTEGER NOT NULL REFERENCES products(id),
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    revenue     NUMERIC(12,2) NOT NULL,
    created_at  DATE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_product ON orders(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
