"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { IconAlert } from "@/components/icons";
import { daysLeft, PLANS, type DB, type Store } from "@/lib/store";
import { numFor, numUnit, takaFor, dateFor, planFor, translateActionMessage } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";
import { getData, saveStore, deleteStore, toggleStoreStatus } from "@/lib/actions";
import type { SessionUser } from "@/lib/db";

export default function SuperAdmin() {
  const [db, setDb] = useState<DB | null>(null);
  const [me, setMe] = useState<SessionUser | null>(null);
  const [editing, setEditing] = useState<Store | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const { lang, t } = useLang();

  const refresh = useCallback(async () => {
    const r = await getData();
    if (r.ok) { setDb(r.db); setMe(r.me); }
    else setErr(translateActionMessage(lang, r.error));
  }, [lang]);

  useEffect(() => { refresh(); }, [refresh]);

  if (err && !db) return <><TopNav loggedIn /><main className="container"><p>{err}</p></main></>;
  if (!db) return <><TopNav loggedIn /><main className="container"><p>{t.common.loading}</p></main></>;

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
    if (!r.ok) { setErr(translateActionMessage(lang, r.error ?? t.superAdmin.saveFail)); return; }
    await refresh();
    setEditing(null);
    setMsg(translateActionMessage(lang, r.message ?? (editing ? t.superAdmin.updatedFallback : t.superAdmin.createdFallback)));
    e.currentTarget.reset();
  };

  const doToggleStatus = async (s: Store) => {
    const r = await toggleStoreStatus(s.id);
    if (!r.ok) setErr(translateActionMessage(lang, r.error ?? t.superAdmin.toggleFail));
    else await refresh();
  };

  const doDeleteStore = async (s: Store) => {
    if (!confirm(t.superAdmin.deleteConfirm(s.name))) return;
    const r = await deleteStore(s.id);
    if (!r.ok) setErr(translateActionMessage(lang, r.error ?? t.superAdmin.deleteFail));
    else { await refresh(); setMsg(t.superAdmin.deletedMsg); }
  };

  return (
    <>
      <TopNav loggedIn />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.superAdmin.crumbCurrent}</p>
          <h1 className="page-title">{t.superAdmin.title}</h1>
          <p className="page-sub">{t.superAdmin.sub}{me ? ` — ${t.superAdmin.loggedInAs} ${me.name || me.username}` : ""}</p>
        </div>
        {msg && <div className="toast toast-success" role="status">{msg}</div>}
        {err && <div className="toast" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", border: "1px solid #fecaca", borderLeft: "5px solid var(--red)" }}>{err}</div>}

        <div className="grid grid-4 mt">
          <div className="card stat-card"><div className="stat-num">{numFor(lang, db.stores.length)}</div><div className="stat-label">{t.home.stats.stores}</div></div>
          <div className="card stat-card"><div className="stat-num">{numFor(lang, db.products.length)}</div><div className="stat-label">{t.home.stats.products}</div></div>
          <div className="card stat-card"><div className="stat-num">{numFor(lang, db.orders.length)}</div><div className="stat-label">{t.home.stats.orders}</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{takaFor(lang, monthlyIncome)}</div><div className="stat-label">{t.superAdmin.monthlyIncome}</div></div>
        </div>

        {expiring.length > 0 && (
          <div className="card alert-card mt">
            <h3><IconAlert size={20} />{t.superAdmin.expiryTitle}</h3>
            <p className="muted">{t.superAdmin.expiryText}</p>
            {expiring.map((s) => (
              <p key={s.id}>{s.name} — {t.superAdmin.expiryLabel} {dateFor(lang, s.expiryDate)} ({t.superAdmin.daysLeft(numFor(lang, daysLeft(s.expiryDate)))})</p>
            ))}
          </div>
        )}

        <div className="section-head"><h2>{editing ? t.superAdmin.formTitleEdit : t.superAdmin.formTitleNew}</h2></div>
        <div className="card">
          <form onSubmit={submitStore} key={editing?.id ?? "new"}>
            <div className="form-grid">
              <div>
                <label>{t.superAdmin.storeName}</label>
                <input name="name" required defaultValue={editing?.name ?? ""} placeholder={t.superAdmin.storeNamePh} />
              </div>
              <div>
                <label>{t.superAdmin.slug}</label>
                <input name="slug" defaultValue={editing?.slug ?? ""} placeholder={t.superAdmin.slugPh} />
                <span className="field-hint">{t.superAdmin.slugHint}</span>
              </div>
              <div>
                <label>{t.superAdmin.phone}</label>
                <input name="phone" defaultValue={editing?.phone ?? ""} placeholder={t.superAdmin.phonePh} />
              </div>
              <div>
                <label>{t.superAdmin.bkashNumber}</label>
                <input name="bkashNumber" defaultValue={editing?.bkashNumber ?? ""} placeholder={t.superAdmin.phonePh} />
              </div>
              <div>
                <label>{t.superAdmin.deliveryCharge}</label>
                <input name="deliveryCharge" type="number" min={0} defaultValue={editing?.deliveryCharge ?? 0} />
              </div>
              <div>
                <label>{t.superAdmin.plan}</label>
                <select name="plan" defaultValue={editing?.plan ?? "স্ট্যান্ডার্ড"}>
                  {PLANS.map((p) => <option key={p} value={p}>{planFor(lang, p)}</option>)}
                </select>
              </div>
              <div>
                <label>{t.superAdmin.monthlyFee}</label>
                <input name="monthlyFee" type="number" min={0} defaultValue={editing?.monthlyFee ?? 0} />
              </div>
              <div>
                <label>{t.superAdmin.expiryDate}</label>
                <input name="expiryDate" type="date" defaultValue={editing?.expiryDate ?? ""} />
              </div>
              <div>
                <label>{t.superAdmin.address}</label>
                <input name="address" defaultValue={editing?.address ?? ""} placeholder={t.superAdmin.addressPh} />
              </div>
              <div>
                <label>{t.superAdmin.description}</label>
                <input name="description" defaultValue={editing?.description ?? ""} placeholder={t.superAdmin.descriptionPh} />
              </div>
              {!editing && (
                <>
                  <div>
                    <label>{t.superAdmin.adminUsername}</label>
                    <input name="adminUsername" required minLength={3} placeholder={t.superAdmin.adminUsernamePh} />
                  </div>
                  <div>
                    <label>{t.superAdmin.adminPassword}</label>
                    <input name="adminPassword" type="password" required minLength={8} placeholder={t.superAdmin.adminPasswordPh} />
                  </div>
                </>
              )}
            </div>
            <div className="row mt">
              <button className="btn" type="submit">{editing ? t.superAdmin.submitEdit : t.superAdmin.submitNew}</button>
              {editing && (
                <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>{t.common.cancel}</button>
              )}
            </div>
          </form>
        </div>

        <div className="section-head"><h2>{t.superAdmin.allStores} ({numFor(lang, db.stores.length)})</h2></div>
        {db.stores.length === 0 ? (
          <div className="empty"><b>{t.superAdmin.emptyTitle}</b>{t.superAdmin.emptyText}</div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>{t.superAdmin.thStore}</th><th>{t.superAdmin.thSlug}</th><th>{t.superAdmin.thPlan}</th><th>{t.superAdmin.thMonthlyFee}</th><th>{t.superAdmin.thExpiry}</th><th>{t.superAdmin.thStatus}</th><th>{t.superAdmin.thActions}</th></tr>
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
                            {numUnit(lang, productCount)} {t.common.products} · {numUnit(lang, orderCount)} {t.common.orders}
                          </div>
                        </td>
                        <td>{s.slug}</td>
                        <td>{planFor(lang, s.plan)}</td>
                        <td>{takaFor(lang, s.monthlyFee)}</td>
                        <td>
                          {s.expiryDate ? (
                            <>
                              {dateFor(lang, s.expiryDate)}
                              {d !== null && d >= 0 && d <= 15 && (
                                <div><span className="badge warn">{t.superAdmin.daysLeft(numFor(lang, d))}</span></div>
                              )}
                              {d !== null && d < 0 && (
                                <div><span className="badge bad">{t.superAdmin.expired}</span></div>
                              )}
                            </>
                          ) : "—"}
                        </td>
                        <td>
                          <span className={`badge ${s.status === "active" ? "info" : "bad"}`}>
                            {s.status === "active" ? t.superAdmin.statusActive : t.superAdmin.statusSuspended}
                          </span>
                        </td>
                        <td>
                          <span className="row">
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(s)}>{t.common.edit}</button>
                            <button className="btn btn-ghost btn-small" type="button" onClick={() => doToggleStatus(s)}>
                              {s.status === "active" ? t.superAdmin.suspend : t.superAdmin.activate}
                            </button>
                            <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteStore(s)}>{t.common.del}</button>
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
