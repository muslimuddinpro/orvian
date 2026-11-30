// Orvian — Postgres ক্লায়েন্ট ও সেশন সহায়ক।
// ডেটাবেস সংযোগ: DATABASE_URL env var (Neon Postgres ইন্টিগ্রেশন থেকে আসে),
// না থাকলে POSTGRES_URL। ক্লায়েন্টটি প্রথম কুয়েরির সময় (lazy) তৈরি হয়,
// তাই ডেটাবেস না থাকলেও `npm run build` পাস করে; অনুপস্থিত DATABASE_URL
// শুধু রানটাইমে স্পষ্ট ত্রুটি দেয়।
// সেশন JWT (jose, HS256), httpOnly কুকি "orvian-session"-এ থাকে।

import { createClient, createPool, type QueryResult, type QueryResultRow } from "@vercel/postgres";
import { jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";
import { tr } from "./action-i18n";
import type { DB, Store, Category, Product, Order, OrderItem } from "./store";

type Primitive = string | number | boolean | undefined | null | string[];

interface SqlExecutor {
  sql<O extends QueryResultRow>(strings: TemplateStringsArray, ...values: Primitive[]): Promise<QueryResult<O>>;
  query(text: string, params?: unknown[]): Promise<QueryResult>;
}

/** সংযোগ স্ট্রিং: DATABASE_URL (Neon), না থাকলে POSTGRES_URL। */
export function getConnectionString(): string | null {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || null;
}

let executor: SqlExecutor | null = null;

function getExecutor(): SqlExecutor {
  if (executor) return executor;
  const cs = getConnectionString();
  if (!cs) {
    throw new Error(
      tr("ডেটাবেস সংযোগ সেট করা হয়নি — DATABASE_URL (অথবা POSTGRES_URL) env var দিন। " +
      "Vercel-এ Neon Postgres ইন্টিগ্রেশন যাচাই করুন।")
    );
  }
  if (cs.includes("-pooler.")) {
    // Neon-এর DATABASE_URL পুলড সংযোগ স্ট্রিং হয় → createPool।
    const pool = createPool({ connectionString: cs });
    executor = {
      sql: (strings, ...values) => pool.sql(strings, ...(values as unknown as never[])),
      query: (text, params) => pool.query(text, params as never),
    };
  } else {
    // সরাসরি / localhost সংযোগ স্ট্রিং → createClient (প্রথম কুয়েরির আগে connect)।
    const client = createClient({ connectionString: cs });
    let connected: Promise<void> | null = null;
    const ensureConnected = () => {
      if (!connected) {
        connected = client.connect().then(() => undefined).catch((e) => {
          connected = null;
          throw e;
        });
      }
      return connected;
    };
    executor = {
      sql: async (strings, ...values) => {
        await ensureConnected();
        return client.sql(strings, ...(values as unknown as never[]));
      },
      query: async (text, params) => {
        await ensureConnected();
        return client.query(text, params as never);
      },
    };
  }
  return executor;
}

/**
 * `sql` টেমপ্লেট ট্যাগ (ও .query) — সব ডেটা অ্যাকশন এটাই ব্যবহার করে।
 * ডেটাবেসে সংযোগ প্রথম ব্যবহারের সময় হয়; env var না থাকলে রানটাইমে
 * স্পষ্ট ত্রুটি ছোড়ে, বিল্ডের সময় নয়।
 */
type SqlTag = <O extends QueryResultRow>(
  strings: TemplateStringsArray,
  ...values: Primitive[]
) => Promise<QueryResult<O>>;

export const sql: SqlTag & { query(text: string, params?: unknown[]): Promise<QueryResult> } =
  Object.assign(
    (strings: TemplateStringsArray, ...values: Primitive[]) =>
      getExecutor().sql(strings, ...values),
    { query: (text: string, params?: unknown[]) => getExecutor().query(text, params) }
  ) as unknown as SqlTag & { query(text: string, params?: unknown[]): Promise<QueryResult> };

export const SESSION_COOKIE = "orvian-session";
export const SESSION_DAYS = 7;

export type Role = "super_admin" | "store_admin";

export interface SessionUser {
  id: string;
  username: string;
  name: string;
  role: Role;
  storeId: string | null;
}

interface SessionPayload extends JWTPayload {
  id: string;
  username: string;
  name: string;
  role: Role;
  storeId: string | null;
}

export function getAuthSecret(): string | null {
  const s = process.env.AUTH_SECRET;
  return s && s.length >= 16 ? s : null;
}

function secretKey(): Uint8Array | null {
  const s = getAuthSecret();
  return s ? new TextEncoder().encode(s) : null;
}

/** কুকি থেকে সেশন যাচাই করে ব্যবহারকারী ফেরত দেয়; না থাকলে / অবৈধ হলে null।
 * শুধু JWT যাচাই করাই যথেষ্ট নয় — ব্যবহারকারী ডেটাবেসে এখনো আছে কি না,
 * তার রোল / দোকান বদলেছে কি না, আর দোকানটি বন্ধ (suspended) কি না, তাও
 * দেখা হয়। মুছে ফেলা বা বন্ধ দোকানের অ্যাকাউন্টের পুরনো সেশন এতে অচল হয়। */
export async function getSession(): Promise<SessionUser | null> {
  const key = secretKey();
  if (!key) return null;
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const p = payload as unknown as SessionPayload;
    if (!p.id || !p.username || !p.role) return null;
    // ডেটাবেসে ব্যবহারকারী আছে কি না যাচাই (মুছে ফেলা অ্যাকাউন্টের সেশন অচল)
    const r = await sql`SELECT u.id, u.username, u.name, u.role, u.store_id,
      s.status AS store_status
      FROM users u LEFT JOIN stores s ON s.id = u.store_id
      WHERE u.id = ${p.id} LIMIT 1`;
    const u = r.rows[0];
    if (!u) return null;
    // বন্ধ দোকানের ব্যবহারকারী (সুপার অ্যাডমিন ছাড়া) আর ঢুকতে পারবে না
    if (u.role !== "super_admin" && u.store_status === "suspended") return null;
    return {
      id: String(u.id),
      username: String(u.username),
      name: String(u.name ?? ""),
      role: u.role as Role,
      storeId: u.store_id ? String(u.store_id) : null,
    };
  } catch {
    return null;
  }
}

/** সেশন আবশ্যক — না থাকলে ত্রুটি ছোড়ে (সার্ভার অ্যাকশন থেকে ব্যবহারের জন্য)। */
export async function requireSession(): Promise<SessionUser> {
  const s = await getSession();
  if (!s) throw new Error(tr("লগইন করা নেই। অনুগ্রহ করে আবার লগইন করুন।"));
  return s;
}

/** নির্দিষ্ট রোল আবশ্যক — রোল না মিললে ত্রুটি ছোড়ে। */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const s = await requireSession();
  if (!roles.includes(s.role)) throw new Error(tr("এই কাজের অনুমতি আপনার নেই।"));
  return s;
}

/** দোকানের স্কোপ যাচাই: সুপার অ্যাডমিন যেকোনো দোকান; বাকিরা শুধু নিজের দোকান। */
export function assertStoreScope(me: SessionUser, storeId: string): void {
  if (me.role === "super_admin") return;
  if (me.storeId !== storeId) throw new Error(tr("আপনি শুধু নিজের দোকানের ডেটা ব্যবহার করতে পারবেন।"));
}

// ---------- সারি → টাইপ ম্যাপার (DB কলাম snake_case → অ্যাপ camelCase) ----------

const s = (v: unknown): string => (v == null ? "" : String(v));
const n = (v: unknown): number => (typeof v === "number" ? v : Number(v ?? 0));

function mapStore(r: Record<string, unknown>): Store {
  return {
    id: s(r.id), name: s(r.name), slug: s(r.slug), description: s(r.description),
    phone: s(r.phone), address: s(r.address), deliveryCharge: n(r.delivery_charge),
    bkashNumber: s(r.bkash_number), plan: s(r.plan), monthlyFee: n(r.monthly_fee),
    expiryDate: s(r.expiry_date), status: (r.status as Store["status"]) ?? "active",
    createdAt: s(r.created_at),
  };
}
function mapCategory(r: Record<string, unknown>): Category {
  return { id: s(r.id), storeId: s(r.store_id), name: s(r.name) };
}
function mapProduct(r: Record<string, unknown>): Product {
  return {
    id: s(r.id), storeId: s(r.store_id), categoryId: s(r.category_id),
    name: s(r.name), description: s(r.description), price: n(r.price),
    stock: n(r.stock), imageUrl: s(r.image_url),
  };
}
function mapOrder(r: Record<string, unknown>): Order {
  return {
    id: s(r.id), storeId: s(r.store_id), orderNo: s(r.order_no),
    customerName: s(r.customer_name), customerPhone: s(r.customer_phone),
    customerAddress: s(r.customer_address),
    paymentMethod: (r.payment_method as Order["paymentMethod"]) ?? "cod",
    bkashTrxId: s(r.bkash_trx_id), subtotal: n(r.subtotal),
    deliveryCharge: n(r.delivery_charge), total: n(r.total),
    status: (r.status as Order["status"]) ?? "pending",
    createdAt: s(r.created_at),
  };
}
function mapOrderItem(r: Record<string, unknown>): OrderItem {
  return {
    id: s(r.id), orderId: s(r.order_id), productId: s(r.product_id),
    productName: s(r.product_name), price: n(r.price), qty: n(r.qty),
  };
}

/**
 * লগইন করা ব্যবহারকারীর স্কোপ অনুযায়ী পুরো ডেটা পড়ে।
 * সুপার অ্যাডমিন: সবকিছু। স্টোর অ্যাডমিন: শুধু নিজের দোকানের সবকিছু।
 */
export async function getScopedData(me: SessionUser): Promise<DB> {
  const all = me.role === "super_admin";
  const sid = me.storeId;

  const stores = all
    ? (await sql`SELECT * FROM stores ORDER BY created_at DESC, name ASC`).rows.map(mapStore)
    : sid
      ? (await sql`SELECT * FROM stores WHERE id = ${sid}`).rows.map(mapStore)
      : [];
  const categories = all
    ? (await sql`SELECT * FROM categories ORDER BY name`).rows.map(mapCategory)
    : sid
      ? (await sql`SELECT * FROM categories WHERE store_id = ${sid} ORDER BY name`).rows.map(mapCategory)
      : [];
  const products = all
    ? (await sql`SELECT * FROM products ORDER BY name`).rows.map(mapProduct)
    : sid
      ? (await sql`SELECT * FROM products WHERE store_id = ${sid} ORDER BY name`).rows.map(mapProduct)
      : [];
  const orders = all
    ? (await sql`SELECT * FROM orders ORDER BY created_at DESC`).rows.map(mapOrder)
    : sid
      ? (await sql`SELECT * FROM orders WHERE store_id = ${sid} ORDER BY created_at DESC`).rows.map(mapOrder)
      : [];
  const orderItems = all
    ? (await sql`SELECT * FROM order_items`).rows.map(mapOrderItem)
    : sid
      ? (await sql`SELECT * FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE store_id = ${sid})`).rows.map(mapOrderItem)
      : [];

  return { stores, categories, products, orders, orderItems };
}

/** হোমপেজের পরিসংখ্যান (সক্রিয় দোকান / পণ্য / অর্ডার)। বন্ধ দোকান গোনা
 * হয় না। DB না থাকলে ০ ফেরত দেয়। */
export async function getPublicCounts(): Promise<{ stores: number; products: number; orders: number }> {
  try {
    const [a, b, c] = await Promise.all([
      sql`SELECT COUNT(*)::int AS c FROM stores WHERE status = 'active'`,
      sql`SELECT COUNT(*)::int AS c FROM products WHERE store_id IN (SELECT id FROM stores WHERE status = 'active')`,
      sql`SELECT COUNT(*)::int AS c FROM orders WHERE store_id IN (SELECT id FROM stores WHERE status = 'active')`,
    ]);
    return {
      stores: Number(a.rows[0]?.c ?? 0),
      products: Number(b.rows[0]?.c ?? 0),
      orders: Number(c.rows[0]?.c ?? 0),
    };
  } catch {
    return { stores: 0, products: 0, orders: 0 };
  }
}

/** সক্রিয় দোকানের তালিকা (পাবলিক পেজ) — বন্ধ দোকান তালিকায় আসে না।
 * প্রতিটি দোকানের ক্যাটাগরির নামও দেওয়া হয়, যাতে শোকেসে "এখানে আছে /
 * Great for" লাইন দেখানো যায়। */
export async function getActiveStores(): Promise<{
  id: string; name: string; slug: string; description: string; categories: string[];
}[]> {
  try {
    const rows = (await sql`SELECT id, name, slug, description FROM stores
      WHERE status = 'active' ORDER BY name ASC`).rows;
    const cats = (await sql`SELECT store_id, name FROM categories
      WHERE store_id IN (SELECT id FROM stores WHERE status = 'active')
      ORDER BY name ASC`).rows;
    const byStore = new Map<string, string[]>();
    for (const c of cats) {
      const sid = String(c.store_id);
      const list = byStore.get(sid) ?? [];
      if (list.length < 3) list.push(String(c.name));
      byStore.set(sid, list);
    }
    return rows.map((r) => ({
      id: s(r.id), name: s(r.name), slug: s(r.slug), description: s(r.description),
      categories: byStore.get(s(r.id)) ?? [],
    }));
  } catch {
    return [];
  }
}

/** পাবলিক স্টোরফ্রন্টের জন্য দোকান + তার পণ্য + ক্যাটাগরি।
 * বন্ধ দোকান বা অস্তিত্বহীন স্লাগে null। পণ্য: স্টক আছে এমন আগে, তারপর নামে। */
export async function getPublicStore(slug: string): Promise<{
  store: Store; products: Product[]; categories: Category[];
} | null> {
  try {
    const sRows = (await sql`SELECT * FROM stores WHERE slug = ${slug} AND status = 'active' LIMIT 1`).rows;
    if (!sRows[0]) return null;
    const store = mapStore(sRows[0] as Record<string, unknown>);
    const products = (await sql`SELECT * FROM products WHERE store_id = ${store.id}
      ORDER BY (stock > 0) DESC, name ASC`).rows.map(mapProduct);
    const categories = (await sql`SELECT * FROM categories WHERE store_id = ${store.id} ORDER BY name ASC`).rows.map(mapCategory);
    return { store, products, categories };
  } catch {
    return null;
  }
}
