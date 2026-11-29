// Orvian — চেকআউট ফরম (ক্লায়েন্ট কম্পোনেন্ট)।
// কার্ট localStorage থেকে পড়ে, placeOrder সার্ভার অ্যাকশনে পাঠায়।

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { bnNum, taka, type Store } from "@/lib/store";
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

  useEffect(() => {
    setCart(loadCart(store.slug));
    setLoaded(true);
  }, [store.slug]);

  const subtotal = cartTotal(cart);
  const total = subtotal + store.deliveryCharge;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    if (cart.length === 0) { setErr("কার্ট খালি — প্রথমে পণ্য যোগ করুন।"); return; }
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
    if (!r.ok) { setErr(r.error); return; }
    clearCart(store.slug);
    router.push(`/order/${r.orderNo}?phone=${encodeURIComponent(phone.trim())}`);
  };

  if (!loaded) return <p>লোড হচ্ছে…</p>;
  if (cart.length === 0) {
    return (
      <div className="empty">
        <b>কার্ট খালি</b>
        <Link href={`/store/${store.slug}`}>দোকানে ফিরে পণ্য যোগ করুন</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>আপনার তথ্য</h2>
        <form onSubmit={submit}>
          <label>নাম</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="আপনার নাম" />
          <label>ফোন নম্বর</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="০১XXXXXXXXX" />
          <label>ঠিকানা</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="ডেলিভারির ঠিকানা" />
          <label>পেমেন্টের মাধ্যম</label>
          <div className="row" style={{ gap: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
              <input
                type="radio" name="method" value="cod" style={{ width: "auto", minHeight: "auto" }}
                checked={method === "cod"} onChange={() => setMethod("cod")}
              />
              ক্যাশ অন ডেলিভারি
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, margin: 0 }}>
              <input
                type="radio" name="method" value="bkash" style={{ width: "auto", minHeight: "auto" }}
                checked={method === "bkash"} onChange={() => setMethod("bkash")}
              />
              বিকাশ
            </label>
          </div>
          {method === "bkash" && (
            <>
              <div className="notice mt">
                <b>বিকাশে পেমেন্ট</b>
                দোকানের বিকাশ নম্বরে ({store.bkashNumber || "দোকানের পেজে দেখুন"}) টাকা পাঠিয়ে নিচে TrxID দিন।
                দোকানের অ্যাডমিন TrxID মিলিয়ে অর্ডারটি নিশ্চিত করবেন।
              </div>
              <label>বিকাশ TrxID</label>
              <input value={trxId} onChange={(e) => setTrxId(e.target.value)} required placeholder="যেমন: 9HX7K2LMNP" />
            </>
          )}
          {err && (
            <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
              {err}
            </div>
          )}
          <button className="btn mt" type="submit" disabled={busy} style={{ width: "100%" }}>
            {busy ? "অর্ডার করা হচ্ছে…" : `অর্ডার করুন — ${taka(total)}`}
          </button>
        </form>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>অর্ডারের বিবরণ</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>পণ্য</th><th>পরিমাণ</th><th>মোট</th></tr></thead>
            <tbody>
              {cart.map((i) => (
                <tr key={i.productId}>
                  <td>{i.name}</td>
                  <td>{bnNum(i.qty)}</td>
                  <td>{taka(i.price * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 12 }}>
          পণ্যের মোট: <b>{taka(subtotal)}</b>
          {" · "}ডেলিভারি চার্জ: <b>{taka(store.deliveryCharge)}</b>
          {" · "}সর্বমোট: <b>{taka(total)}</b>
        </p>
      </div>
    </div>
  );
}
