// Orvian — চেকআউট ফরম (ক্লায়েন্ট কম্পোনেন্ট)।
// কার্ট localStorage থেকে পড়ে, placeOrder সার্ভার অ্যাকশনে পাঠায়।

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { numFor, takaFor, paymentMethodFor, translateActionMessage } from "@/lib/i18n";
import { useLang } from "./LanguageProvider";
import { type Store } from "@/lib/store";
import { loadCart, clearCart, cartTotal, type CartItem } from "@/components/cart";
import { placeOrder } from "@/lib/actions";

export default function CheckoutForm({ store }: { store: Store }) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [method, setMethod] = useState<"cod" | "bkash">("cod");
  const [trxId, setTrxId] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const { lang, t } = useLang();

  useEffect(() => {
    setCart(loadCart(store.slug));
    setLoaded(true);
  }, [store.slug]);

  const subtotal = cartTotal(cart);
  const total = subtotal + store.deliveryCharge;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    if (cart.length === 0) { setErr(t.checkout.cartEmptyError); return; }
    setBusy(true);
    const r = await placeOrder({
      storeSlug: store.slug,
      customerName: name,
      customerPhone: phone,
      customerAddress: address,
      paymentMethod: method,
      bkashTrxId: method === "bkash" ? trxId : "",
      items: cart.map((i) => ({ productId: i.productId, qty: i.qty })),
    });
    setBusy(false);
    if (!r.ok) { setErr(translateActionMessage(lang, r.error)); return; }
    clearCart(store.slug);
    router.push(`/order/${r.orderNo}?phone=${encodeURIComponent(phone.trim())}`);
  };

  if (!loaded) return <p>{t.common.loading}</p>;
  if (cart.length === 0) {
    return (
      <div className="empty">
        <b>{t.checkout.emptyTitle}</b>
        <Link href={`/store/${store.slug}`}>{t.checkout.emptyLink}</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t.checkout.infoTitle}</h2>
        <form onSubmit={submit}>
          <label>{t.checkout.nameLabel}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required placeholder={t.checkout.namePh} />
          <label>{t.checkout.phoneLabel}</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder={t.checkout.phonePh} />
          <label>{t.checkout.addressLabel}</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} required placeholder={t.checkout.addressPh} />
          <label>{t.checkout.methodLabel}</label>
          <div className="row" style={{ gap: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
              <input
                type="radio" name="method" value="cod" style={{ width: "auto", minHeight: "auto" }}
                checked={method === "cod"} onChange={() => setMethod("cod")}
              />
              {paymentMethodFor(lang, "cod")}
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
              <input
                type="radio" name="method" value="bkash" style={{ width: "auto", minHeight: "auto" }}
                checked={method === "bkash"} onChange={() => setMethod("bkash")}
              />
              {paymentMethodFor(lang, "bkash")}
            </label>
          </div>
          {method === "bkash" && (
            <>
              <div className="notice mt">
                <b>{t.checkout.bkashNoticeTitle}</b>
                {t.checkout.bkashNoticeText(store.bkashNumber || t.checkout.bkashNumberFallback)}
              </div>
              <label>{t.checkout.trxLabel}</label>
              <input value={trxId} onChange={(e) => setTrxId(e.target.value)} required placeholder={t.checkout.trxPh} />
            </>
          )}
          {err && (
            <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
              {err}
            </div>
          )}
          <button className="btn btn-accent mt" type="submit" disabled={busy} style={{ width: "100%" }}>
            {busy ? t.checkout.submitBusy : `${t.checkout.submit} — ${takaFor(lang, total)}`}
          </button>
        </form>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t.checkout.summaryTitle}</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>{t.common.thProduct}</th><th>{t.common.thQty}</th><th>{t.common.thTotal}</th></tr></thead>
            <tbody>
              {cart.map((i) => (
                <tr key={i.productId}>
                  <td>{i.name}</td>
                  <td>{numFor(lang, i.qty)}</td>
                  <td>{takaFor(lang, i.price * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 12 }}>
          {t.common.subtotal}: <b>{takaFor(lang, subtotal)}</b>
          {" · "}{t.common.deliveryCharge}: <b>{takaFor(lang, store.deliveryCharge)}</b>
          {" · "}{t.common.grandTotal}: <b>{takaFor(lang, total)}</b>
        </p>
      </div>
    </div>
  );
}
