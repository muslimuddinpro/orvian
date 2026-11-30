// Orvian — ডেটা মডেলের টাইপ ও সহায়ক ফাংশন।
// ডেটা Postgres-এ থাকে (lib/db.ts, lib/actions.ts ও lib/schema.sql দেখুন)।
// এই ফাইলে শুধু টাইপ, টাকার হিসাব, তারিখ ও স্লাগের সহায়ক ফাংশন আছে।
// সংখ্যা/টাকা/লেবেল দেখানোর সময় ভাষা-সচেতন সংস্করণ (lib/i18n.ts-এর
// numFor/takaFor/orderStatusFor/paymentMethodFor/planFor) ব্যবহার করুন;
// নিচের bnNum/taka শুধু পুরনো বাংলা-স্থির আচরণের মোড়ক।

import { numFor, takaFor } from "./i18n";

export type StoreStatus = "active" | "suspended";

export interface Store {
  id: string;
  name: string;
  slug: string;
  description: string;
  phone: string;
  address: string;
  deliveryCharge: number; // টাকা
  bkashNumber: string;
  plan: string; // বেসিক / স্ট্যান্ডার্ড / প্রিমিয়াম
  monthlyFee: number; // টাকা
  expiryDate: string; // YYYY-MM-DD
  status: StoreStatus;
  createdAt: string;
}

export interface Category {
  id: string;
  storeId: string;
  name: string;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId: string; // খালি হলে ""
  name: string;
  description: string;
  price: number; // টাকা
  stock: number;
  imageUrl: string;
}

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type PaymentMethod = "cod" | "bkash";

export interface Order {
  id: string;
  storeId: string;
  orderNo: string; // যেমন: ORD-AB12CD
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: PaymentMethod;
  bkashTrxId: string;
  subtotal: number; // টাকা
  deliveryCharge: number; // টাকা
  total: number; // টাকা
  status: OrderStatus;
  createdAt: string; // YYYY-MM-DD
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  price: number; // টাকা (অর্ডারের সময়ের দাম)
  qty: number;
}

export interface DB {
  stores: Store[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  orderItems: OrderItem[];
}

export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

// অর্ডারের অবস্থা ও পেমেন্টের লেবেল ভাষা অনুযায়ী দেখাতে lib/i18n.ts-এর
// orderStatusFor() / paymentMethodFor() ব্যবহার করুন (ডেটাবেসে কোড
// English-এ জমা থাকে, লেবেল UI ভাষায় দেখানো হয়)।

export const PLANS = ["বেসিক", "স্ট্যান্ডার্ড", "প্রিমিয়াম"];

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

// সব "আজকের" তারিখ Asia/Dhaka সময়ে হিসাব করা হয় — সার্ভার (UTC) আর
// ব্রাউজার (ঢাকা) যাতে একই দিন ধরে।
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function taka(n: number): string {
  return takaFor("bn", n);
}

// সংখ্যা বাংলা ডিজিটে দেখানো: 123 → ১২৩, 4.50 → ৪.৫০
export function bnNum(n: number | string): string {
  return numFor("bn", n);
}

export function daysLeft(expiry: string): number {
  const diff =
    new Date(expiry + "T00:00:00").getTime() - new Date(todayISO() + "T00:00:00").getTime();
  return Math.ceil(diff / 86400000);
}

// দোকানের নাম থেকে স্লাগ: ছোট হাতের অক্ষর, স্পেস → -, বাকি অক্ষর বাদ।
// বাংলা নামের ক্ষেত্রে অক্ষরগুলো বাদ পড়ে খালি হতে পারে — তখন কলারকে
// নিজে স্লাগ দিতে হয় (saveStore-এ খালি স্লাগে ত্রুটি আসে)।
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
