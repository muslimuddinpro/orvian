// lib/schema.sql-এর একই SQL — API রুটে import করার জন্য।
// হাতে সম্পাদনা করবেন না: lib/schema.sql বদলালে এই ফাইলটি আবার তৈরি করুন।
export const SCHEMA_SQL = `-- Orvian — Postgres schema (Neon / Vercel Postgres, DATABASE_URL)
-- lib/store.ts-এর ডেটা মডেলের হুবহু প্রতিরূপ; তারিখগুলো YYYY-MM-DD টেক্সট,
-- টাকার অঙ্ক ও স্টক integer। সব দোকান-ভিত্তিক টেবিলে store_id আছে, আর
-- দোকান মুছলে তার সব ডেটা (ক্যাটাগরি, পণ্য, অর্ডার, লগইন)
-- ON DELETE CASCADE-এ একসাথে মুছে যায়।
-- চালানো: POST /api/setup-db (SETUP_SECRET হেডার সহ), অথবা psql-এ এই ফাইল।

CREATE TABLE IF NOT EXISTS stores (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  slug           TEXT NOT NULL UNIQUE,
  description    TEXT NOT NULL DEFAULT '',
  phone          TEXT NOT NULL DEFAULT '',
  address        TEXT NOT NULL DEFAULT '',
  delivery_charge INTEGER NOT NULL DEFAULT 0 CHECK (delivery_charge >= 0),
  bkash_number   TEXT NOT NULL DEFAULT '',
  plan           TEXT NOT NULL DEFAULT 'স্ট্যান্ডার্ড',
  monthly_fee    INTEGER NOT NULL DEFAULT 0 CHECK (monthly_fee >= 0),
  expiry_date    TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('super_admin', 'store_admin')),
  store_id      TEXT REFERENCES stores(id) ON DELETE CASCADE,
  name          TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id       TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id          TEXT PRIMARY KEY,
  store_id    TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL DEFAULT '',
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price       INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS orders (
  id               TEXT PRIMARY KEY,
  store_id         TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  order_no         TEXT NOT NULL UNIQUE,
  customer_name    TEXT NOT NULL,
  customer_phone   TEXT NOT NULL,
  customer_address TEXT NOT NULL DEFAULT '',
  payment_method   TEXT NOT NULL CHECK (payment_method IN ('cod', 'bkash')),
  bkash_trx_id     TEXT NOT NULL DEFAULT '',
  subtotal         INTEGER NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  delivery_charge  INTEGER NOT NULL DEFAULT 0 CHECK (delivery_charge >= 0),
  total            INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  status           TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id           TEXT PRIMARY KEY,
  order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   TEXT NOT NULL DEFAULT '',
  product_name TEXT NOT NULL,
  price        INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  qty          INTEGER NOT NULL DEFAULT 1 CHECK (qty >= 1)
);

-- দ্রুত খোঁজের জন্য ইনডেক্স
CREATE INDEX IF NOT EXISTS idx_stores_slug      ON stores (slug);
CREATE INDEX IF NOT EXISTS idx_users_store      ON users (store_id);
CREATE INDEX IF NOT EXISTS idx_categories_store ON categories (store_id);
CREATE INDEX IF NOT EXISTS idx_products_store   ON products (store_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_orders_store     ON orders (store_id);
CREATE INDEX IF NOT EXISTS idx_orders_no        ON orders (order_no);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id);
`;
