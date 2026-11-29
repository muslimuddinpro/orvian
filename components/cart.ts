// Orvian — কার্ট সহায়ক (ব্রাউজারের localStorage)।
// কার্ট প্রতিটি দোকানের জন্য আলাদা: চাবি `orvian-cart-<slug>`।

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export function cartKey(slug: string): string {
  return `orvian-cart-${slug}`;
}

export function loadCart(slug: string): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(cartKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i) => i && i.productId && i.qty > 0);
  } catch {
    return [];
  }
}

export function saveCart(slug: string, items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(cartKey(slug), JSON.stringify(items));
  } catch {
    // স্টোরেজ ভর্তি বা বন্ধ থাকলে কার্ট শুধু মেমোরিতে থাকে
  }
}

export function addToCart(slug: string, item: Omit<CartItem, "qty">, qty = 1): CartItem[] {
  const cart = loadCart(slug);
  const found = cart.find((i) => i.productId === item.productId);
  if (found) found.qty += qty;
  else cart.push({ ...item, qty });
  saveCart(slug, cart);
  return cart;
}

export function setQty(slug: string, productId: string, qty: number): CartItem[] {
  let cart = loadCart(slug);
  if (qty <= 0) cart = cart.filter((i) => i.productId !== productId);
  else {
    const found = cart.find((i) => i.productId === productId);
    if (found) found.qty = qty;
  }
  saveCart(slug, cart);
  return cart;
}

export function clearCart(slug: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(cartKey(slug));
  } catch {
    // উপেক্ষা করুন
  }
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}
