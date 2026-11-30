// Orvian — পাবলিক স্টোরফ্রন্ট (ক্লায়েন্ট কম্পোনেন্ট)।
// পণ্যের গ্রিড, ক্যাটাগরি ছাঁকনি, কার্টে যোগ করা ও কার্টের হিসাব।

"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { IconBox, IconCart } from "./icons";
import { numFor, numUnit, takaFor } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";
import { type Category, type Product, type Store } from "@/lib/store";
import {
  loadCart, addToCart, setQty, cartTotal, cartCount, type CartItem,
} from "./cart";

/** পণ্য বিস্তারিত পেজেও ব্যবহৃত "কার্টে যোগ করুন" বোতাম। */
export function AddToCartButton({ slug, product }: { slug: string; product: Product }) {
  const [added, setAdded] = useState(false);
  const { t } = useLang();
  if (product.stock <= 0) {
    return (
      <button className="btn btn-small" type="button" disabled>
        {t.common.outOfStock}
      </button>
    );
  }
  return (
    <button
      className="btn btn-accent btn-small"
      type="button"
      onClick={() => {
        addToCart(slug, { productId: product.id, name: product.name, price: product.price });
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? t.storefront.added : t.storefront.addToCart}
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
  const { lang, t } = useLang();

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
    setMsg(t.storefront.addedToast(p.name));
    setTimeout(() => setMsg(""), 2000);
  };

  const total = cartTotal(cart);
  const count = cartCount(cart);

  return (
    <>
      {msg && <div className="toast toast-success" role="status">{msg}</div>}

      <div className="tabs" role="tablist" aria-label={t.storefront.categoriesAria}>
        <button type="button" className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>
          {t.storefront.allProducts} ({numFor(lang, products.length)})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={cat === c.id ? "on" : ""}
            onClick={() => setCat(c.id)}
          >
            {c.name} ({numFor(lang, products.filter((p) => p.categoryId === c.id).length)})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <span className="empty-icon"><IconBox /></span>
          <b>{t.storefront.emptyTitle}</b>
          {t.storefront.emptyText}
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
                    background: "var(--bg-soft)", display: "flex",
                    alignItems: "center", justifyContent: "center", color: "var(--ink)",
                  }}
                >
                  <IconBox size={48} />
                </div>
              )}
              <h3 style={{ margin: "0 0 4px" }}>
                <Link href={`/store/${store.slug}/product/${p.id}`}>{p.name}</Link>
              </h3>
              <p className="muted" style={{ margin: "0 0 8px" }}>
                {p.description ? p.description.slice(0, 80) : t.storefront.noDescription}
              </p>
              <p style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 500, color: "var(--accent)" }}>
                {takaFor(lang, p.price)}
              </p>
              <p style={{ margin: "0 0 12px" }}>
                {p.stock > 0 ? (
                  <span className="badge">{t.common.inStock} ({numUnit(lang, p.stock)})</span>
                ) : (
                  <span className="badge bad">{t.common.outOfStock}</span>
                )}
              </p>
              <div className="row">
                <button className="btn btn-accent btn-small" type="button" disabled={p.stock <= 0} onClick={() => onAdd(p)}>
                  {t.storefront.addToCart}
                </button>
                <Link className="btn btn-ghost btn-small" href={`/store/${store.slug}/product/${p.id}`}>
                  {t.storefront.details}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card mt">
        <h2 style={{ marginTop: 0 }}>
          <IconCart size={24} /> {t.storefront.cartTitle} ({numUnit(lang, count)})
        </h2>
        {cart.length === 0 ? (
          <p className="muted">{t.storefront.cartEmpty}</p>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>{t.common.thProduct}</th><th>{t.common.thPrice}</th><th>{t.common.thQty}</th><th>{t.common.thTotal}</th></tr>
                </thead>
                <tbody>
                  {cart.map((i) => (
                    <tr key={i.productId}>
                      <td>{i.name}</td>
                      <td>{takaFor(lang, i.price)}</td>
                      <td>
                        <span className="row">
                          <button
                            type="button" className="btn btn-ghost btn-small"
                            onClick={() => setCart(setQty(store.slug, i.productId, i.qty - 1))}
                            aria-label={t.storefront.decrease}
                          >−</button>
                          {numFor(lang, i.qty)}
                          <button
                            type="button" className="btn btn-ghost btn-small"
                            onClick={() => setCart(setQty(store.slug, i.productId, i.qty + 1))}
                            aria-label={t.storefront.increase}
                          >+</button>
                        </span>
                      </td>
                      <td>{takaFor(lang, i.price * i.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: 12 }}>
              {t.common.subtotal}: <b>{takaFor(lang, total)}</b>
              {store.deliveryCharge > 0 && (
                <> · {t.common.deliveryCharge}: <b>{takaFor(lang, store.deliveryCharge)}</b></>
              )}
              {" · "}{t.common.grandTotal}: <b>{takaFor(lang, total + store.deliveryCharge)}</b>
            </p>
            <Link className="btn btn-accent" href={`/store/${store.slug}/checkout`}>
              {t.storefront.checkout}
            </Link>
          </>
        )}
      </div>
    </>
  );
}
