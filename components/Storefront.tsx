// Orvian — পাবলিক স্টোরফ্রন্ট (ক্লায়েন্ট কম্পোনেন্ট)।
// পণ্যের গ্রিড, ক্যাটাগরি ছাঁকনি, কার্টে যোগ করা ও কার্টের হিসাব।

"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { IconBox, IconCart } from "./icons";
import { bnNum, taka, type Category, type Product, type Store } from "@/lib/store";
import {
  loadCart, addToCart, setQty, cartTotal, cartCount, type CartItem,
} from "./cart";

/** পণ্য বিস্তারিত পেজেও ব্যবহৃত "কার্টে যোগ করুন" বোতাম। */
export function AddToCartButton({ slug, product }: { slug: string; product: Product }) {
  const [added, setAdded] = useState(false);
  if (product.stock <= 0) {
    return (
      <button className="btn btn-small" type="button" disabled>
        স্টক নেই
      </button>
    );
  }
  return (
    <button
      className="btn btn-small"
      type="button"
      onClick={() => {
        addToCart(slug, { productId: product.id, name: product.name, price: product.price });
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? "যোগ হয়েছে" : "কার্টে যোগ করুন"}
    </button>
  );
}

export default function Storefront({
  store, products, categories,
}: {
  store: Store;
  products: Product[];
  categories: Category[];
}) {
  const [cat, setCat] = useState<string>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setCart(loadCart(store.slug));
  }, [store.slug]);

  const visible = useMemo(
    () => (cat === "all" ? products : products.filter((p) => p.categoryId === cat)),
    [products, cat]
  );

  const onAdd = (p: Product) => {
    const next = addToCart(store.slug, { productId: p.id, name: p.name, price: p.price });
    setCart(next);
    setMsg(`“${p.name}” কার্টে যোগ হয়েছে।`);
    setTimeout(() => setMsg(""), 2000);
  };

  const total = cartTotal(cart);
  const count = cartCount(cart);

  return (
    <>
      {msg && <div className="toast toast-success" role="status">{msg}</div>}

      <div className="tabs" role="tablist" aria-label="ক্যাটাগরি">
        <button type="button" className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>
          সব পণ্য ({bnNum(products.length)})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={cat === c.id ? "on" : ""}
            onClick={() => setCat(c.id)}
          >
            {c.name} ({bnNum(products.filter((p) => p.categoryId === c.id).length)})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <span className="empty-icon"><IconBox /></span>
          <b>এই ক্যাটাগরিতে এখনো কোনো পণ্য নেই</b>
          অন্য ক্যাটাগরি দেখুন, অথবা পরে আবার আসুন।
        </div>
      ) : (
        <div className="grid grid-3">
          {visible.map((p) => (
            <div className="card" key={p.id}>
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8, marginBottom: 8 }}
                />
              ) : (
                <div
                  style={{
                    height: 160, borderRadius: 8, marginBottom: 8,
                    background: "var(--brand-tint)", display: "flex",
                    alignItems: "center", justifyContent: "center", color: "var(--brand-dark)",
                  }}
                >
                  <IconBox size={48} />
                </div>
              )}
              <h3 style={{ margin: "0 0 4px" }}>
                <Link href={`/store/${store.slug}/product/${p.id}`}>{p.name}</Link>
              </h3>
              <p className="muted" style={{ margin: "0 0 8px" }}>
                {p.description ? p.description.slice(0, 80) : "—"}
              </p>
              <p style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700, color: "var(--brand-dark)" }}>
                {taka(p.price)}
              </p>
              <p style={{ margin: "0 0 12px" }}>
                {p.stock > 0 ? (
                  <span className="badge">স্টকে আছে ({bnNum(p.stock)}টি)</span>
                ) : (
                  <span className="badge bad">স্টক নেই</span>
                )}
              </p>
              <div className="row">
                <button className="btn btn-small" type="button" disabled={p.stock <= 0} onClick={() => onAdd(p)}>
                  কার্টে যোগ করুন
                </button>
                <Link className="btn btn-ghost btn-small" href={`/store/${store.slug}/product/${p.id}`}>
                  বিস্তারিত
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card mt">
        <h2 style={{ marginTop: 0 }}>
          <IconCart size={22} /> আপনার কার্ট ({bnNum(count)}টি পণ্য)
        </h2>
        {cart.length === 0 ? (
          <p className="muted">কার্ট খালি — উপরে থেকে পণ্য যোগ করুন।</p>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>পণ্য</th><th>দাম</th><th>পরিমাণ</th><th>মোট</th></tr>
                </thead>
                <tbody>
                  {cart.map((i) => (
                    <tr key={i.productId}>
                      <td>{i.name}</td>
                      <td>{taka(i.price)}</td>
                      <td>
                        <span className="row">
                          <button
                            type="button" className="btn btn-ghost btn-small"
                            onClick={() => setCart(setQty(store.slug, i.productId, i.qty - 1))}
                            aria-label="কমান"
                          >−</button>
                          {bnNum(i.qty)}
                          <button
                            type="button" className="btn btn-ghost btn-small"
                            onClick={() => setCart(setQty(store.slug, i.productId, i.qty + 1))}
                            aria-label="বাড়ান"
                          >+</button>
                        </span>
                      </td>
                      <td>{taka(i.price * i.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: 12 }}>
              পণ্যের মোট: <b>{taka(total)}</b>
              {store.deliveryCharge > 0 && (
                <> · ডেলিভারি চার্জ: <b>{taka(store.deliveryCharge)}</b></>
              )}
              {" · "}সর্বমোট: <b>{taka(total + store.deliveryCharge)}</b>
            </p>
            <Link className="btn" href={`/store/${store.slug}/checkout`}>
              চেকআউট করুন
            </Link>
          </>
        )}
      </div>
    </>
  );
}
