"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { IconAlert } from "@/components/icons";
import { daysLeft, bnNum, taka, PLANS, type DB, type Store } from "@/lib/store";
import { getData, saveStore, deleteStore, toggleStoreStatus } from "@/lib/actions";
import type { SessionUser } from "@/lib/db";

export default function SuperAdmin() {
  const [db, setDb] = useState<DB | null>(null);
  const [me, setMe] = useState<SessionUser | null>(null);
  const [editing, setEditing] = useState<Store | null>(null);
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

  const activeStores = db.stores.filter((s) => s.status === "active");
  const monthlyIncome = activeStores.reduce((sum, x) => sum + x.monthlyFee, 0);
  const expiring = db.stores.filter((s) => {
    const d = daysLeft(s.expiryDate);
    return s.expiryDate && d >= 0 && d <= 15;
  });

  const submitStore = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(""); setMsg("");
    const fd = new FormData(e.currentTarget);
    const r = await saveStore({
      id: editing?.id ?? "",
      name: String(fd.get("name")),
      slug: String(fd.get("slug") ?? "").trim(),
      description: String(fd.get("description") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      address: String(fd.get("address") ?? ""),
      deliveryCharge: Number(fd.get("deliveryCharge") || 0),
      bkashNumber: String(fd.get("bkashNumber") ?? ""),
      plan: String(fd.get("plan")),
      monthlyFee: Number(fd.get("monthlyFee") || 0),
      expiryDate: String(fd.get("expiryDate") ?? ""),
      status: editing?.status ?? "active",
      adminUsername: editing ? undefined : String(fd.get("adminUsername") ?? "").trim() || undefined,
      adminPassword: editing ? undefined : String(fd.get("adminPassword") ?? "") || undefined,
    });
    if (!r.ok) { setErr(r.error ?? "দোকান সংরক্ষণ করা যায়নি।"); return; }
    await refresh();
    setEditing(null);
    setMsg(r.message ?? (editing ? "দোকান আপডেট হয়েছে।" : "দোকান তৈরি হয়েছে।"));
    e.currentTarget.reset();
  };

  const doToggleStatus = async (s: Store) => {
    const r = await toggleStoreStatus(s.id);
    if (!r.ok) setErr(r.error ?? "অবস্থা বদলানো যায়নি।");
    else await refresh();
  };

  const doDeleteStore = async (s: Store) => {
    if (!confirm(`“${s.name}” দোকানটি মুছে ফেলবেন? এর সব পণ্য, অর্ডার ও লগইনও মুছে যাবে।`)) return;
    const r = await deleteStore(s.id);
    if (!r.ok) setErr(r.error ?? "দোকান মোছা যায়নি।");
    else { await refresh(); setMsg("দোকান মুছে ফেলা হয়েছে।"); }
  };

  return (
    <>
      <TopNav loggedIn />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / সুপার অ্যাডমিন</p>
          <h1 className="page-title">সুপার অ্যাডমিন প্যানেল</h1>
          <p className="page-sub">সব দোকান পরিচালনা করুন{me ? ` — লগইন করেছেন ${me.name || me.username}` : ""}</p>
        </div>
        {msg && <div className="toast toast-success" role="status">{msg}</div>}
        {err && <div className="toast" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", border: "1px solid #fecaca", borderLeft: "5px solid var(--red)" }}>{err}</div>}

        <div className="grid grid-4 mt">
          <div className="card stat-card"><div className="stat-num">{bnNum(db.stores.length)}</div><div className="stat-label">দোকান</div></div>
          <div className="card stat-card"><div className="stat-num">{bnNum(db.products.length)}</div><div className="stat-label">পণ্য</div></div>
          <div className="card stat-card"><div className="stat-num">{bnNum(db.orders.length)}</div><div className="stat-label">অর্ডার</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{taka(monthlyIncome)}</div><div className="stat-label">মাসিক আয়</div></div>
        </div>

        {expiring.length > 0 && (
          <div className="card alert-card mt">
            <h3><IconAlert size={20} />মেয়াদ শেষ হতে চলেছে</h3>
            <p className="muted">নিচের দোকানগুলোর মেয়াদ ১৫ দিনের মধ্যে শেষ হচ্ছে।</p>
            {expiring.map((s) => (
              <p key={s.id}>{s.name} — মেয়াদ {bnNum(s.expiryDate)} (আর {bnNum(daysLeft(s.expiryDate))} দিন)</p>
            ))}
          </div>
        )}

        <div className="section-head"><h2>{editing ? "দোকান সম্পাদনা" : "নতুন দোকান যোগ করুন"}</h2></div>
        <div className="card">
          <form onSubmit={submitStore} key={editing?.id ?? "new"}>
            <div className="form-grid">
              <div>
                <label>দোকানের নাম</label>
                <input name="name" required defaultValue={editing?.name ?? ""} placeholder="যেমন: রহিম স্টোর" />
              </div>
              <div>
                <label>স্লাগ (ইংরেজি, ঠিকানায় ব্যবহৃত হবে)</label>
                <input name="slug" defaultValue={editing?.slug ?? ""} placeholder="যেমন: rahim-store (খালি রাখলে নাম থেকে বানানো হবে)" />
                <span className="field-hint">শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - চলবে।</span>
              </div>
              <div>
                <label>ফোন</label>
                <input name="phone" defaultValue={editing?.phone ?? ""} placeholder="০১XXXXXXXXX" />
              </div>
              <div>
                <label>বিকাশ নম্বর</label>
                <input name="bkashNumber" defaultValue={editing?.bkashNumber ?? ""} placeholder="০১XXXXXXXXX" />
              </div>
              <div>
                <label>ডেলিভারি চার্জ (টাকা)</label>
                <input name="deliveryCharge" type="number" min={0} defaultValue={editing?.deliveryCharge ?? 0} />
              </div>
              <div>
                <label>প্ল্যান</label>
                <select name="plan" defaultValue={editing?.plan ?? "স্ট্যান্ডার্ড"}>
                  {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label>মাসিক ফি (টাকা)</label>
                <input name="monthlyFee" type="number" min={0} defaultValue={editing?.monthlyFee ?? 0} />
              </div>
              <div>
                <label>মেয়াদ শেষের তারিখ</label>
                <input name="expiryDate" type="date" defaultValue={editing?.expiryDate ?? ""} />
              </div>
              <div>
                <label>ঠিকানা</label>
                <input name="address" defaultValue={editing?.address ?? ""} placeholder="দোকানের ঠিকানা" />
              </div>
              <div>
                <label>বিবরণ</label>
                <input name="description" defaultValue={editing?.description ?? ""} placeholder="দোকান সম্পর্কে সংক্ষেপে" />
              </div>
              {!editing && (
                <>
                  <div>
                    <label>স্টোর অ্যাডমিন ইউজারনেম</label>
                    <input name="adminUsername" required minLength={3} placeholder="কমপক্ষে ৩ অক্ষর" />
                  </div>
                  <div>
                    <label>স্টোর অ্যাডমিন পাসওয়ার্ড</label>
                    <input name="adminPassword" type="password" required minLength={8} placeholder="কমপক্ষে ৮ অক্ষর" />
                  </div>
                </>
              )}
            </div>
            <div className="row mt">
              <button className="btn" type="submit">{editing ? "আপডেট করুন" : "দোকান তৈরি করুন"}</button>
              {editing && (
                <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>বাতিল</button>
              )}
            </div>
          </form>
        </div>

        <div className="section-head"><h2>সব দোকান ({bnNum(db.stores.length)}টি)</h2></div>
        {db.stores.length === 0 ? (
          <div className="empty"><b>এখনো কোনো দোকান নেই</b>উপরে থেকে প্রথম দোকানটি যোগ করুন।</div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>দোকান</th><th>স্লাগ</th><th>প্ল্যান</th><th>মাসিক ফি</th><th>মেয়াদ</th><th>অবস্থা</th><th>কাজ</th></tr>
                </thead>
                <tbody>
                  {db.stores.map((s) => {
                    const d = s.expiryDate ? daysLeft(s.expiryDate) : null;
                    const productCount = db.products.filter((p) => p.storeId === s.id).length;
                    const orderCount = db.orders.filter((o) => o.storeId === s.id).length;
                    return (
                      <tr key={s.id}>
                        <td>
                          <Link href={`/store/${s.slug}`}>{s.name}</Link>
                          <div className="muted" style={{ fontSize: 14 }}>
                            {bnNum(productCount)}টি পণ্য · {bnNum(orderCount)}টি অর্ডার
                          </div>
                        </td>
                        <td>{s.slug}</td>
                        <td>{s.plan}</td>
                        <td>{taka(s.monthlyFee)}</td>
                        <td>
                          {s.expiryDate ? (
                            <>
                              {bnNum(s.expiryDate)}
                              {d !== null && d >= 0 && d <= 15 && (
                                <div><span className="badge warn">আর {bnNum(d)} দিন</span></div>
                              )}
                              {d !== null && d < 0 && (
                                <div><span className="badge bad">মেয়াদ শেষ</span></div>
                              )}
                            </>
                          ) : "—"}
                        </td>
                        <td>
                          <span className={`badge ${s.status === "active" ? "info" : "bad"}`}>
                            {s.status === "active" ? "চালু" : "বন্ধ"}
                          </span>
                        </td>
                        <td>
                          <span className="row">
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(s)}>সম্পাদনা</button>
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => doToggleStatus(s)}>
                              {s.status === "active" ? "বন্ধ করুন" : "চালু করুন"}
                            </button>
                            <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteStore(s)}>মুছুন</button>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
