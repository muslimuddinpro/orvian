"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { bnNum, taka, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, type DB, type Product } from "@/lib/store";
import {
  getData, saveCategory, deleteCategory, saveProduct, deleteProduct,
  updateOrderStatus, saveStoreSettings,
} from "@/lib/actions";
import type { SessionUser } from "@/lib/db";

type Tab = "products" | "categories" | "orders" | "settings";

export default function StoreAdmin() {
  const [db, setDb] = useState<DB | null>(null);
  const [me, setMe] = useState<SessionUser | null>(null);
  const [tab, setTab] = useState<Tab>("products");
  const [editing, setEditing] = useState<Product | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const refresh = useCallback(async () => {
    const r = await getData();
    if (r.ok) { setDb(r.db); setMe(r.me); }
    else setErr(r.error);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  if (err && !db) return <><TopNav loggedIn /><main className="container"><p>{err}</p></main></>;
  if (!db) return <><TopNav loggedIn /><main className="container"><p>লোড হচ্ছে…</p></main></>;

  const store = db.stores[0];
  if (!store) return <><TopNav loggedIn /><main className="container"><p>দোকান পাওয়া যায়নি। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।</p></main></>;

  const pendingOrders = db.orders.filter((o) => o.status === "pending").length;
  const revenue = db.orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const submitProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(""); setMsg("");
    const fd = new FormData(e.currentTarget);
    const r = await saveProduct({
      id: editing?.id,
      name: String(fd.get("name")),
      categoryId: String(fd.get("categoryId") ?? ""),
      description: String(fd.get("description") ?? ""),
      price: Number(fd.get("price") || 0),
      stock: Number(fd.get("stock") || 0),
      imageUrl: String(fd.get("imageUrl") ?? ""),
    });
    if (!r.ok) { setErr(r.error ?? "পণ্য সংরক্ষণ করা যায়নি।"); return; }
    await refresh();
    setEditing(null);
    setMsg(r.message ?? "পণ্য সংরক্ষণ হয়েছে।");
    e.currentTarget.reset();
  };

  const doDeleteProduct = async (p: Product) => {
    if (!confirm(`“${p.name}” পণ্যটি মুছে ফেলবেন?`)) return;
    const r = await deleteProduct(p.id);
    if (!r.ok) setErr(r.error ?? "পণ্য মোছা যায়নি।");
    else { await refresh(); setMsg("পণ্য মুছে ফেলা হয়েছে।"); }
  };

  const submitCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(""); setMsg("");
    const fd = new FormData(e.currentTarget);
    const r = await saveCategory(String(fd.get("name") ?? ""));
    if (!r.ok) { setErr(r.error ?? "ক্যাটাগরি সংরক্ষণ করা যায়নি।"); return; }
    await refresh();
    setMsg(r.message ?? "ক্যাটাগরি যোগ হয়েছে।");
    e.currentTarget.reset();
  };

  const doDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`“${name}” ক্যাটাগরিটি মুছে ফেলবেন? এর পণ্যগুলো ক্যাটাগরিহীন হয়ে যাবে।`)) return;
    const r = await deleteCategory(id);
    if (!r.ok) setErr(r.error ?? "ক্যাটাগরি মোছা যায়নি।");
    else { await refresh(); setMsg("ক্যাটাগরি মুছে ফেলা হয়েছে।"); }
  };

  const doOrderStatus = async (orderId: string, status: string) => {
    const r = await updateOrderStatus(orderId, status);
    if (!r.ok) setErr(r.error ?? "অর্ডারের অবস্থা বদলানো যায়নি।");
    else { setMsg(r.message ?? "অর্ডারের অবস্থা আপডেট হয়েছে।"); await refresh(); }
  };

  const submitSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(""); setMsg("");
    const fd = new FormData(e.currentTarget);
    const r = await saveStoreSettings({
      name: String(fd.get("name")),
      description: String(fd.get("description") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      address: String(fd.get("address") ?? ""),
      deliveryCharge: Number(fd.get("deliveryCharge") || 0),
      bkashNumber: String(fd.get("bkashNumber") ?? ""),
    });
    if (!r.ok) { setErr(r.error ?? "সেটিংস সংরক্ষণ করা যায়নি।"); return; }
    await refresh();
    setMsg(r.message ?? "দোকানের তথ্য আপডেট হয়েছে।");
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "products", label: `পণ্য (${bnNum(db.products.length)})` },
    { id: "categories", label: `ক্যাটাগরি (${bnNum(db.categories.length)})` },
    { id: "orders", label: `অর্ডার (${bnNum(db.orders.length)})` },
    { id: "settings", label: "সেটিংস" },
  ];

  return (
    <>
      <TopNav loggedIn />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / স্টোর অ্যাডমিন</p>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-sub">
            স্টোর অ্যাডমিন প্যানেল{me ? ` — লগইন করেছেন ${me.name || me.username}` : ""}
            {" · "}
            <Link href={`/store/${store.slug}`}>দোকানটি দেখুন</Link>
          </p>
        </div>
        {msg && <div className="toast toast-success" role="status">{msg}</div>}
        {err && <div className="toast" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", border: "1px solid #fecaca", borderLeft: "5px solid var(--red)" }}>{err}</div>}

        <div className="grid grid-4 mt">
          <div className="card stat-card"><div className="stat-num">{bnNum(db.products.length)}</div><div className="stat-label">পণ্য</div></div>
          <div className="card stat-card"><div className="stat-num">{bnNum(db.orders.length)}</div><div className="stat-label">মোট অর্ডার</div></div>
          <div className="card stat-card"><div className="stat-num">{bnNum(pendingOrders)}</div><div className="stat-label">অপেক্ষমাণ অর্ডার</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{taka(revenue)}</div><div className="stat-label">মোট বিক্রি (বাতিল ছাড়া)</div></div>
        </div>

        <div className="tabs" role="tablist" aria-label="স্টোর অ্যাডমিন ট্যাব">
          {tabs.map((t) => (
            <button key={t.id} type="button" className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "products" && (
          <>
            <div className="section-head"><h2>{editing ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ করুন"}</h2></div>
            <div className="card">
              <form onSubmit={submitProduct} key={editing?.id ?? "new"}>
                <div className="form-grid">
                  <div>
                    <label>পণ্যের নাম</label>
                    <input name="name" required defaultValue={editing?.name ?? ""} placeholder="যেমন: পাঞ্জাবি" />
                  </div>
                  <div>
                    <label>ক্যাটাগরি</label>
                    <select name="categoryId" defaultValue={editing?.categoryId ?? ""}>
                      <option value="">ক্যাটাগরি ছাড়া</option>
                      {db.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label>দাম (টাকা)</label>
                    <input name="price" type="number" min={0} required defaultValue={editing?.price ?? 0} />
                  </div>
                  <div>
                    <label>স্টক (টি)</label>
                    <input name="stock" type="number" min={0} required defaultValue={editing?.stock ?? 0} />
                  </div>
                  <div>
                    <label>ছবির লিংক (image URL)</label>
                    <input name="imageUrl" defaultValue={editing?.imageUrl ?? ""} placeholder="https://… (না দিলেও চলবে)" />
                  </div>
                  <div>
                    <label>বিবরণ</label>
                    <input name="description" defaultValue={editing?.description ?? ""} placeholder="পণ্য সম্পর্কে সংক্ষেপে" />
                  </div>
                </div>
                <div className="row mt">
                  <button className="btn" type="submit">{editing ? "আপডেট করুন" : "পণ্য যোগ করুন"}</button>
                  {editing && (
                    <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>বাতিল</button>
                  )}
                </div>
              </form>
            </div>

            <div className="section-head"><h2>সব পণ্য</h2></div>
            {db.products.length === 0 ? (
              <div className="empty"><b>এখনো কোনো পণ্য নেই</b>উপরে থেকে প্রথম পণ্যটি যোগ করুন।</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>পণ্য</th><th>ক্যাটাগরি</th><th>দাম</th><th>স্টক</th><th>কাজ</th></tr>
                    </thead>
                    <tbody>
                      {db.products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <Link href={`/store/${store.slug}/product/${p.id}`}>{p.name}</Link>
                            {p.description && <div className="muted" style={{ fontSize: 14 }}>{p.description.slice(0, 60)}</div>}
                          </td>
                          <td>{db.categories.find((c) => c.id === p.categoryId)?.name ?? "—"}</td>
                          <td>{taka(p.price)}</td>
                          <td>
                            {p.stock > 0 ? (
                              <span className="badge">{bnNum(p.stock)}টি</span>
                            ) : (
                              <span className="badge bad">স্টক নেই</span>
                            )}
                          </td>
                          <td>
                            <span className="row">
                              <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(p)}>সম্পাদনা</button>
                              <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteProduct(p)}>মুছুন</button>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "categories" && (
          <>
            <div className="section-head"><h2>নতুন ক্যাটাগরি</h2></div>
            <div className="card">
              <form onSubmit={submitCategory}>
                <label>ক্যাটাগরির নাম</label>
                <input name="name" required placeholder="যেমন: পোশাক" />
                <button className="btn mt" type="submit">ক্যাটাগরি যোগ করুন</button>
              </form>
            </div>
            <div className="section-head"><h2>সব ক্যাটাগরি</h2></div>
            {db.categories.length === 0 ? (
              <div className="empty"><b>এখনো কোনো ক্যাটাগরি নেই</b>উপরে থেকে প্রথম ক্যাটাগরিটি যোগ করুন।</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>নাম</th><th>পণ্য</th><th>কাজ</th></tr></thead>
                    <tbody>
                      {db.categories.map((c) => (
                        <tr key={c.id}>
                          <td>{c.name}</td>
                          <td>{bnNum(db.products.filter((p) => p.categoryId === c.id).length)}টি</td>
                          <td>
                            <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteCategory(c.id, c.name)}>মুছুন</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "orders" && (
          <>
            <div className="section-head"><h2>সব অর্ডার</h2></div>
            {db.orders.length === 0 ? (
              <div className="empty"><b>এখনো কোনো অর্ডার আসেনি</b>ক্রেতারা অর্ডার করলে এখানে দেখা যাবে।</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>অর্ডার নম্বর</th><th>ক্রেতা</th><th>পণ্য</th><th>মোট</th><th>পেমেন্ট</th><th>অবস্থা</th></tr>
                    </thead>
                    <tbody>
                      {db.orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <Link href={`/order/${o.orderNo}?phone=${encodeURIComponent(o.customerPhone)}`}>{o.orderNo}</Link>
                            <div className="muted" style={{ fontSize: 14 }}>{bnNum(o.createdAt)}</div>
                          </td>
                          <td>
                            {o.customerName}
                            <div className="muted" style={{ fontSize: 14 }}>{o.customerPhone}</div>
                          </td>
                          <td>
                            {db.orderItems.filter((i) => i.orderId === o.id).map((i) => `${i.productName} × ${bnNum(i.qty)}`).join(", ")}
                          </td>
                          <td>{taka(o.total)}</td>
                          <td>
                            {PAYMENT_METHOD_LABELS[o.paymentMethod]}
                            {o.paymentMethod === "bkash" && o.bkashTrxId && (
                              <div className="muted" style={{ fontSize: 14 }}>TrxID: {o.bkashTrxId}</div>
                            )}
                          </td>
                          <td>
                            <select
                              value={o.status}
                              onChange={(e) => doOrderStatus(o.id, e.target.value)}
                              style={{ minHeight: 38, width: "auto" }}
                              aria-label={`অর্ডার ${o.orderNo}-এর অবস্থা`}
                            >
                              {(Object.keys(ORDER_STATUS_LABELS) as (keyof typeof ORDER_STATUS_LABELS)[]).map((st) => (
                                <option key={st} value={st}>{ORDER_STATUS_LABELS[st]}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "settings" && (
          <>
            <div className="section-head"><h2>দোকানের সেটিংস</h2></div>
            <div className="card">
              <form onSubmit={submitSettings}>
                <div className="form-grid">
                  <div>
                    <label>দোকানের নাম</label>
                    <input name="name" required defaultValue={store.name} />
                  </div>
                  <div>
                    <label>ফোন</label>
                    <input name="phone" defaultValue={store.phone} placeholder="০১XXXXXXXXX" />
                  </div>
                  <div>
                    <label>বিকাশ নম্বর</label>
                    <input name="bkashNumber" defaultValue={store.bkashNumber} placeholder="০১XXXXXXXXX" />
                    <span className="field-hint">ক্রেতারা এই নম্বরে বিকাশ করবেন।</span>
                  </div>
                  <div>
                    <label>ডেলিভারি চার্জ (টাকা)</label>
                    <input name="deliveryCharge" type="number" min={0} defaultValue={store.deliveryCharge} />
                  </div>
                  <div>
                    <label>ঠিকানা</label>
                    <input name="address" defaultValue={store.address} placeholder="দোকানের ঠিকানা" />
                  </div>
                  <div>
                    <label>বিবরণ</label>
                    <input name="description" defaultValue={store.description} placeholder="দোকান সম্পর্কে সংক্ষেপে" />
                  </div>
                </div>
                <p className="muted">দোকানের ঠিকানা (স্লাগ): <b>/store/{store.slug}</b> · প্ল্যান: <b>{store.plan}</b> · মাসিক ফি: <b>{taka(store.monthlyFee)}</b></p>
                <button className="btn mt" type="submit">সংরক্ষণ করুন</button>
              </form>
            </div>
          </>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
