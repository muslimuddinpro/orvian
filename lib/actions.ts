// Orvian — সার্ভার অ্যাকশন (ডেটা লেখা / পড়া)।
// সব অ্যাকশন প্রথমে সেশন ও স্কোপ যাচাই করে; ত্রুটি হলে ActionResult-এ
// error ফেরত দেয়, সাফল্যে ok + message।

"use server";

import bcrypt from "bcryptjs";
import {
  sql, getSession, requireRole, assertStoreScope,
  getScopedData, type SessionUser,
} from "./db";
import {
  uid, todayISO, slugify,
  type DB, type Store, type OrderStatus, type PaymentMethod,
} from "./store";
import type { ActionResult } from "./auth-actions";
import { tr } from "./action-i18n";

export async function getData(): Promise<
  { ok: true; db: DB; me: SessionUser } | { ok: false; error: string }
> {
  try {
    const me = await getSession();
    if (!me) return { ok: false, error: tr("লগইন করা নেই। অনুগ্রহ করে আবার লগইন করুন।") };
    const db = await getScopedData(me);
    return { ok: true, db, me };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("ডেটা পড়া যায়নি।") };
  }
}

// ---------- সুপার অ্যাডমিন: দোকান ----------

export interface SaveStoreInput extends Omit<Store, "createdAt"> {
  adminUsername?: string;
  adminPassword?: string;
}

export async function saveStore(input: SaveStoreInput): Promise<ActionResult> {
  try {
    await requireRole("super_admin");
    const name = input.name.trim();
    if (!name) return { ok: false, error: tr("দোকানের নাম দিন।") };
    // স্লাগ: দেওয়া থাকলে তা-ই, না থাকলে নাম থেকে বানানো হয়
    const slug = (input.slug || slugify(name)).trim().toLowerCase();
    if (!slug) return { ok: false, error: tr("স্লাগ খালি — ইংরেজি অক্ষরে স্লাগ দিন (যেমন: my-shop)।") };
    if (!/^[a-z0-9-]+$/.test(slug)) {
      return { ok: false, error: tr("স্লাগে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - চলবে।") };
    }
    const slugTaken = await sql`SELECT id FROM stores WHERE slug = ${slug}
      AND id <> ${input.id || ""} LIMIT 1`;
    if (slugTaken.rows.length > 0) return { ok: false, error: tr("এই স্লাগটি ইতিমধ্যে ব্যবহৃত হচ্ছে।") };

    if (!input.id) {
      // নতুন দোকান: অ্যাডমিনের ইউজারনেম আগে যাচাই — দোকান বানানোর
      // আগেই, যাতে অর্ধেক অবস্থায় দোকান তৈরি না হয়।
      const adminUsername = (input.adminUsername ?? "").trim();
      const adminPassword = input.adminPassword ?? "";
      if (!adminUsername || !adminPassword) {
        return { ok: false, error: tr("নতুন দোকানের জন্য অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড দিন।") };
      }
      if (adminUsername.length < 3) return { ok: false, error: tr("ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে।") };
      if (adminPassword.length < 8) return { ok: false, error: tr("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।") };
      const existing = await sql`SELECT id FROM users WHERE username = ${adminUsername} LIMIT 1`;
      if (existing.rows.length > 0) return { ok: false, error: tr("এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হচ্ছে।") };
      const id = uid();
      await sql`INSERT INTO stores (id, name, slug, description, phone, address,
          delivery_charge, bkash_number, plan, monthly_fee, expiry_date, status, created_at)
        VALUES (${id}, ${name}, ${slug}, ${input.description ?? ""}, ${input.phone ?? ""},
          ${input.address ?? ""}, ${Math.max(0, Math.floor(input.deliveryCharge || 0))},
          ${input.bkashNumber ?? ""}, ${input.plan || "স্ট্যান্ডার্ড"},
          ${Math.max(0, Math.floor(input.monthlyFee || 0))}, ${input.expiryDate ?? ""},
          ${input.status || "active"}, ${todayISO()})`;
      const hash = await bcrypt.hash(adminPassword, 12);
      await sql`INSERT INTO users (id, username, password_hash, role, store_id, name)
        VALUES (${uid()}, ${adminUsername}, ${hash}, 'store_admin', ${id}, ${name})`;
      return { ok: true, message: tr("দোকান তৈরি হয়েছে।") };
    }

    // বিদ্যমান দোকান সম্পাদনা (অ্যাডমিনের লগইন এখানে বদলানো যায় না)
    await sql`UPDATE stores SET name = ${name}, slug = ${slug},
        description = ${input.description ?? ""}, phone = ${input.phone ?? ""},
        address = ${input.address ?? ""},
        delivery_charge = ${Math.max(0, Math.floor(input.deliveryCharge || 0))},
        bkash_number = ${input.bkashNumber ?? ""}, plan = ${input.plan || "স্ট্যান্ডার্ড"},
        monthly_fee = ${Math.max(0, Math.floor(input.monthlyFee || 0))},
        expiry_date = ${input.expiryDate ?? ""}, status = ${input.status || "active"}
      WHERE id = ${input.id}`;
    return { ok: true, message: tr("দোকান আপডেট হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("দোকান সংরক্ষণ করা যায়নি।") };
  }
}

export async function deleteStore(id: string): Promise<ActionResult> {
  try {
    await requireRole("super_admin");
    await sql`DELETE FROM stores WHERE id = ${id}`;
    return { ok: true, message: tr("দোকান মুছে ফেলা হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("দোকান মোছা যায়নি।") };
  }
}

export async function toggleStoreStatus(id: string): Promise<ActionResult> {
  try {
    await requireRole("super_admin");
    const r = await sql`SELECT status FROM stores WHERE id = ${id} LIMIT 1`;
    if (!r.rows[0]) return { ok: false, error: tr("দোকান পাওয়া যায়নি।") };
    const next = String(r.rows[0].status) === "suspended" ? "active" : "suspended";
    await sql`UPDATE stores SET status = ${next} WHERE id = ${id}`;
    return { ok: true, message: tr(next === "suspended" ? "দোকানটি বন্ধ করা হয়েছে।" : "দোকানটি আবার চালু করা হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("অবস্থা বদলানো যায়নি।") };
  }
}

// ---------- স্টোর অ্যাডমিন: ক্যাটাগরি ----------

export async function saveCategory(name: string): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    const storeId = me.storeId;
    if (!storeId) return { ok: false, error: tr("দোকান পাওয়া যায়নি।") };
    const clean = name.trim();
    if (!clean) return { ok: false, error: tr("ক্যাটাগরির নাম দিন।") };
    const dup = await sql`SELECT id FROM categories WHERE store_id = ${storeId} AND name = ${clean} LIMIT 1`;
    if (dup.rows.length > 0) return { ok: false, error: tr("এই ক্যাটাগরিটি ইতিমধ্যে আছে।") };
    await sql`INSERT INTO categories (id, store_id, name) VALUES (${uid()}, ${storeId}, ${clean})`;
    return { ok: true, message: tr("ক্যাটাগরি যোগ হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("ক্যাটাগরি সংরক্ষণ করা যায়নি।") };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    const storeId = me.storeId;
    if (!storeId) return { ok: false, error: tr("দোকান পাওয়া যায়নি।") };
    const r = await sql`SELECT store_id FROM categories WHERE id = ${id} LIMIT 1`;
    if (!r.rows[0]) return { ok: false, error: tr("ক্যাটাগরি পাওয়া যায়নি।") };
    assertStoreScope(me, String(r.rows[0].store_id));
    // ক্যাটাগরি মুছলে তার পণ্যগুলো ক্যাটাগরিহীন হয়ে যায় (মুছে যায় না)
    await sql`UPDATE products SET category_id = '' WHERE category_id = ${id} AND store_id = ${storeId}`;
    await sql`DELETE FROM categories WHERE id = ${id}`;
    return { ok: true, message: tr("ক্যাটাগরি মুছে ফেলা হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("ক্যাটাগরি মোছা যায়নি।") };
  }
}

// ---------- স্টোর অ্যাডমিন: পণ্য ----------

export interface SaveProductInput {
  id?: string;
  name: string;
  categoryId?: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export async function saveProduct(input: SaveProductInput): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    const storeId = me.storeId;
    if (!storeId) return { ok: false, error: tr("দোকান পাওয়া যায়নি।") };
    const name = input.name.trim();
    if (!name) return { ok: false, error: tr("পণ্যের নাম দিন।") };
    const price = Math.max(0, Math.floor(input.price || 0));
    const stock = Math.max(0, Math.floor(input.stock || 0));
    const categoryId = (input.categoryId ?? "").trim();
    if (categoryId) {
      const c = await sql`SELECT id FROM categories WHERE id = ${categoryId} AND store_id = ${storeId} LIMIT 1`;
      if (!c.rows[0]) return { ok: false, error: tr("ক্যাটাগরি পাওয়া যায়নি।") };
    }
    if (input.id) {
      const r = await sql`SELECT store_id FROM products WHERE id = ${input.id} LIMIT 1`;
      if (!r.rows[0]) return { ok: false, error: tr("পণ্য পাওয়া যায়নি।") };
      assertStoreScope(me, String(r.rows[0].store_id));
      await sql`UPDATE products SET name = ${name}, category_id = ${categoryId},
          description = ${input.description ?? ""}, price = ${price}, stock = ${stock},
          image_url = ${input.imageUrl ?? ""}
        WHERE id = ${input.id}`;
      return { ok: true, message: tr("পণ্য আপডেট হয়েছে।") };
    }
    await sql`INSERT INTO products (id, store_id, category_id, name, description, price, stock, image_url)
      VALUES (${uid()}, ${storeId}, ${categoryId}, ${name}, ${input.description ?? ""},
        ${price}, ${stock}, ${input.imageUrl ?? ""})`;
    return { ok: true, message: tr("পণ্য যোগ হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("পণ্য সংরক্ষণ করা যায়নি।") };
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    const r = await sql`SELECT store_id FROM products WHERE id = ${id} LIMIT 1`;
    if (!r.rows[0]) return { ok: false, error: tr("পণ্য পাওয়া যায়নি।") };
    assertStoreScope(me, String(r.rows[0].store_id));
    await sql`DELETE FROM products WHERE id = ${id}`;
    return { ok: true, message: tr("পণ্য মুছে ফেলা হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("পণ্য মোছা যায়নি।") };
  }
}

// ---------- স্টোর অ্যাডমিন: অর্ডার ও সেটিংস ----------

const VALID_ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function updateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    if (!VALID_ORDER_STATUSES.includes(status as OrderStatus)) {
      return { ok: false, error: tr("অবৈধ অর্ডার অবস্থা।") };
    }
    const r = await sql`SELECT store_id FROM orders WHERE id = ${orderId} LIMIT 1`;
    if (!r.rows[0]) return { ok: false, error: tr("অর্ডার পাওয়া যায়নি।") };
    assertStoreScope(me, String(r.rows[0].store_id));
    await sql`UPDATE orders SET status = ${status} WHERE id = ${orderId}`;
    return { ok: true, message: tr("অর্ডারের অবস্থা আপডেট হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("অর্ডারের অবস্থা বদলানো যায়নি।") };
  }
}

export interface StoreSettingsInput {
  name: string;
  description?: string;
  phone?: string;
  address?: string;
  deliveryCharge: number;
  bkashNumber?: string;
}

export async function saveStoreSettings(input: StoreSettingsInput): Promise<ActionResult> {
  try {
    const me = await requireRole("store_admin");
    const storeId = me.storeId;
    if (!storeId) return { ok: false, error: tr("দোকান পাওয়া যায়নি।") };
    const name = input.name.trim();
    if (!name) return { ok: false, error: tr("দোকানের নাম দিন।") };
    await sql`UPDATE stores SET name = ${name}, description = ${input.description ?? ""},
        phone = ${input.phone ?? ""}, address = ${input.address ?? ""},
        delivery_charge = ${Math.max(0, Math.floor(input.deliveryCharge || 0))},
        bkash_number = ${input.bkashNumber ?? ""}
      WHERE id = ${storeId}`;
    return { ok: true, message: tr("দোকানের তথ্য আপডেট হয়েছে।") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("সেটিংস সংরক্ষণ করা যায়নি।") };
  }
}

// ---------- পাবলিক: অর্ডার করা ও ট্র্যাক করা ----------

export interface PlaceOrderItem {
  productId: string;
  qty: number;
}

export interface PlaceOrderInput {
  storeSlug: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: PaymentMethod;
  bkashTrxId?: string;
  items: PlaceOrderItem[];
}

export async function placeOrder(input: PlaceOrderInput): Promise<
  { ok: true; orderNo: string } | { ok: false; error: string }
> {
  try {
    const name = input.customerName.trim();
    const phone = input.customerPhone.trim();
    const address = input.customerAddress.trim();
    if (!name || !phone) return { ok: false, error: tr("নাম ও ফোন নম্বর দিন।") };
    if (!input.items || input.items.length === 0) return { ok: false, error: tr("কার্ট খালি — প্রথমে পণ্য যোগ করুন।") };
    if (input.paymentMethod !== "cod" && input.paymentMethod !== "bkash") {
      return { ok: false, error: tr("পেমেন্টের মাধ্যম ঠিক নয়।") };
    }
    const trxId = (input.bkashTrxId ?? "").trim();
    if (input.paymentMethod === "bkash" && !trxId) {
      return { ok: false, error: tr("বিকাশ TrxID দিন।") };
    }
    const sRows = (await sql`SELECT * FROM stores WHERE slug = ${input.storeSlug} AND status = 'active' LIMIT 1`).rows;
    if (!sRows[0]) return { ok: false, error: tr("দোকানটি পাওয়া যায়নি বা বর্তমানে বন্ধ আছে।") };
    const storeId = String(sRows[0].id);
    const deliveryCharge = Number(sRows[0].delivery_charge ?? 0);

    // পণ্য যাচাই: দোকানেরই হতে হবে, স্টক যথেষ্ট হতে হবে
    const lines: { id: string; name: string; price: number; qty: number }[] = [];
    for (const item of input.items) {
      const qty = Math.floor(item.qty || 0);
      if (qty < 1) return { ok: false, error: tr("পরিমাণ ঠিক নয়।") };
      const p = await sql`SELECT * FROM products WHERE id = ${item.productId} AND store_id = ${storeId} LIMIT 1`;
      if (!p.rows[0]) return { ok: false, error: tr("একটি পণ্য পাওয়া যায়নি।") };
      const stock = Number(p.rows[0].stock ?? 0);
      if (stock < qty) {
        return { ok: false, error: tr(`“${String(p.rows[0].name)}”-এর স্টক যথেষ্ট নেই (আছে ${stock}টি)।`) };
      }
      lines.push({
        id: String(p.rows[0].id),
        name: String(p.rows[0].name),
        price: Number(p.rows[0].price ?? 0),
        qty,
      });
    }
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const total = subtotal + deliveryCharge;
    const orderNo = "ORD-" + uid().toUpperCase().slice(0, 6);
    const orderId = uid();
    await sql`INSERT INTO orders (id, store_id, order_no, customer_name, customer_phone,
        customer_address, payment_method, bkash_trx_id, subtotal, delivery_charge, total,
        status, created_at)
      VALUES (${orderId}, ${storeId}, ${orderNo}, ${name}, ${phone}, ${address},
        ${input.paymentMethod}, ${trxId}, ${subtotal}, ${deliveryCharge}, ${total},
        'pending', ${todayISO()})`;
    for (const l of lines) {
      await sql`INSERT INTO order_items (id, order_id, product_id, product_name, price, qty)
        VALUES (${uid()}, ${orderId}, ${l.id}, ${l.name}, ${l.price}, ${l.qty})`;
      await sql`UPDATE products SET stock = stock - ${l.qty} WHERE id = ${l.id}`;
    }
    return { ok: true, orderNo };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : tr("অর্ডার করা যায়নি।") };
  }
}

export interface OrderDetail {
  orderNo: string;
  storeName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: PaymentMethod;
  bkashTrxId: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: { productName: string; price: number; qty: number }[];
}

export async function getOrderByNo(orderNo: string, phone: string): Promise<OrderDetail | null> {
  try {
    const no = orderNo.trim().toUpperCase();
    const ph = phone.trim();
    if (!no || !ph) return null;
    const r = await sql`SELECT o.*, s.name AS store_name FROM orders o
      JOIN stores s ON s.id = o.store_id
      WHERE o.order_no = ${no} AND o.customer_phone = ${ph} LIMIT 1`;
    const o = r.rows[0];
    if (!o) return null;
    const items = (await sql`SELECT product_name, price, qty FROM order_items
      WHERE order_id = ${String(o.id)} ORDER BY product_name`).rows.map((i) => ({
      productName: String(i.product_name),
      price: Number(i.price ?? 0),
      qty: Number(i.qty ?? 0),
    }));
    return {
      orderNo: String(o.order_no),
      storeName: String(o.store_name ?? ""),
      customerName: String(o.customer_name),
      customerPhone: String(o.customer_phone),
      customerAddress: String(o.customer_address ?? ""),
      paymentMethod: (o.payment_method as PaymentMethod) ?? "cod",
      bkashTrxId: String(o.bkash_trx_id ?? ""),
      subtotal: Number(o.subtotal ?? 0),
      deliveryCharge: Number(o.delivery_charge ?? 0),
      total: Number(o.total ?? 0),
      status: (o.status as OrderStatus) ?? "pending",
      createdAt: String(o.created_at),
      items,
    };
  } catch {
    return null;
  }
}
