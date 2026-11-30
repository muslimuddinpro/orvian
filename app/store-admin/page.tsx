"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { ORDER_STATUSES, type DB, type Product } from "@/lib/store";
import { numFor, numUnit, takaFor, dateFor, planFor, orderStatusFor, paymentMethodFor, translateActionMessage } from "@/lib/i18n";
import { useLang } from "@/components/LanguageProvider";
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
  const { lang, t } = useLang();

  const refresh = useCallback(async () => {
    const r = await getData();
    if (r.ok) { setDb(r.db); setMe(r.me); }
    else setErr(translateActionMessage(lang, r.error));
  }, [lang]);

  useEffect(() => { refresh(); }, [refresh]);

  if (err && !db) return <><TopNav loggedIn /><main className="container"><p>{err}</p></main></>;
  if (!db) return <><TopNav loggedIn /><main className="container"><p>{t.common.loading}</p></main></>;

  const store = db.stores[0];
  if (!store) return <><TopNav loggedIn /><main className="container"><p>{t.storeAdmin.noStore}</p></main></>;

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
    if (!r.ok) { setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.saveProductFail)); return; }
    await refresh();
    setEditing(null);
    setMsg(translateActionMessage(lang, r.message ?? t.storeAdmin.productSavedFallback));
    e.currentTarget.reset();
  };

  const doDeleteProduct = async (p: Product) => {
    if (!confirm(t.storeAdmin.deleteProductConfirm(p.name))) return;
    const r = await deleteProduct(p.id);
    if (!r.ok) setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.deleteProductFail));
    else { await refresh(); setMsg(t.storeAdmin.productDeletedMsg); }
  };

  const submitCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(""); setMsg("");
    const fd = new FormData(e.currentTarget);
    const r = await saveCategory(String(fd.get("name") ?? ""));
    if (!r.ok) { setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.saveCategoryFail)); return; }
    await refresh();
    setMsg(translateActionMessage(lang, r.message ?? t.storeAdmin.categoryAddedFallback));
    e.currentTarget.reset();
  };

  const doDeleteCategory = async (id: string, name: string) => {
    if (!confirm(t.storeAdmin.deleteCategoryConfirm(name))) return;
    const r = await deleteCategory(id);
    if (!r.ok) setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.deleteCategoryFail));
    else { await refresh(); setMsg(t.storeAdmin.categoryDeletedMsg); }
  };

  const doOrderStatus = async (orderId: string, status: string) => {
    const r = await updateOrderStatus(orderId, status);
    if (!r.ok) setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.orderStatusFail));
    else { setMsg(translateActionMessage(lang, r.message ?? t.storeAdmin.orderStatusFallback)); await refresh(); }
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
    if (!r.ok) { setErr(translateActionMessage(lang, r.error ?? t.storeAdmin.settingsFail)); return; }
    await refresh();
    setMsg(translateActionMessage(lang, r.message ?? t.storeAdmin.settingsSavedFallback));
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "products", label: `${t.storeAdmin.tabProducts} (${numUnit(lang, db.products.length)})` },
    { id: "categories", label: `${t.storeAdmin.tabCategories} (${numUnit(lang, db.categories.length)})` },
    { id: "orders", label: `${t.storeAdmin.tabOrders} (${numUnit(lang, db.orders.length)})` },
    { id: "settings", label: t.storeAdmin.tabSettings },
  ];

  return (
    <>
      <TopNav loggedIn />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.storeAdmin.crumbCurrent}</p>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-sub">
            {t.storeAdmin.panelLabel}{me ? ` — ${t.storeAdmin.loggedInAs} ${me.name || me.username}` : ""}
            {" · "}
            <Link href={`/store/${store.slug}`}>{t.storeAdmin.viewStore}</Link>
          </p>
        </div>
        {msg && <div className="toast toast-success" role="status">{msg}</div>}
        {err && <div className="toast" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", border: "1px solid #fecaca", borderLeft: "5px solid var(--red)" }}>{err}</div>}

        <div className="grid grid-4 mt">
          <div className="card stat-card"><div className="stat-num">{numFor(lang, db.products.length)}</div><div className="stat-label">{t.common.products}</div></div>
          <div className="card stat-card"><div className="stat-num">{numFor(lang, db.orders.length)}</div><div className="stat-label">{t.storeAdmin.totalOrders}</div></div>
          <div className="card stat-card"><div className="stat-num">{numFor(lang, pendingOrders)}</div><div className="stat-label">{t.storeAdmin.pendingOrders}</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{takaFor(lang, revenue)}</div><div className="stat-label">{t.storeAdmin.totalSales}</div></div>
        </div>

        <div className="tabs" role="tablist" aria-label={t.storeAdmin.tabsAria}>
          {tabs.map((tb) => (
            <button key={tb.id} type="button" className={tab === tb.id ? "on" : ""} onClick={() => setTab(tb.id)}>
              {tb.label}
            </button>
          ))}
        </div>

        {tab === "products" && (
          <>
            <div className="section-head"><h2>{editing ? t.storeAdmin.productFormEdit : t.storeAdmin.productFormNew}</h2></div>
            <div className="card">
              <form onSubmit={submitProduct} key={editing?.id ?? "new"}>
                <div className="form-grid">
                  <div>
                    <label>{t.storeAdmin.productName}</label>
                    <input name="name" required defaultValue={editing?.name ?? ""} placeholder={t.storeAdmin.productNamePh} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.category}</label>
                    <select name="categoryId" defaultValue={editing?.categoryId ?? ""}>
                      <option value="">{t.storeAdmin.noCategory}</option>
                      {db.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label>{t.storeAdmin.price}</label>
                    <input name="price" type="number" min={0} required defaultValue={editing?.price ?? 0} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.stock}</label>
                    <input name="stock" type="number" min={0} required defaultValue={editing?.stock ?? 0} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.imageUrl}</label>
                    <input name="imageUrl" defaultValue={editing?.imageUrl ?? ""} placeholder={t.storeAdmin.imageUrlPh} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.description}</label>
                    <input name="description" defaultValue={editing?.description ?? ""} placeholder={t.storeAdmin.descriptionPh} />
                  </div>
                </div>
                <div className="row mt">
                  <button className="btn" type="submit">{editing ? t.storeAdmin.productSubmitEdit : t.storeAdmin.productSubmitNew}</button>
                  {editing && (
                    <button className="btn btn-ghost" type="button" onClick={() => setEditing(null)}>{t.common.cancel}</button>
                  )}
                </div>
              </form>
            </div>

            <div className="section-head"><h2>{t.storeAdmin.allProducts}</h2></div>
            {db.products.length === 0 ? (
              <div className="empty"><b>{t.storeAdmin.productsEmptyTitle}</b>{t.storeAdmin.productsEmptyText}</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>{t.storeAdmin.thProduct}</th><th>{t.storeAdmin.thCategory}</th><th>{t.storeAdmin.thPrice}</th><th>{t.storeAdmin.thStock}</th><th>{t.storeAdmin.thActions}</th></tr>
                    </thead>
                    <tbody>
                      {db.products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <Link href={`/store/${store.slug}/product/${p.id}`}>{p.name}</Link>
                            {p.description && <div className="muted" style={{ fontSize: 14 }}>{p.description.slice(0, 60)}</div>}
                          </td>
                          <td>{db.categories.find((c) => c.id === p.categoryId)?.name ?? "—"}</td>
                          <td>{takaFor(lang, p.price)}</td>
                          <td>
                            {p.stock > 0 ? (
                              <span className="badge">{numUnit(lang, p.stock)}</span>
                            ) : (
                              <span className="badge bad">{t.common.outOfStock}</span>
                            )}
                          </td>
                          <td>
                            <span className="row">
                              <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(p)}>{t.common.edit}</button>
                              <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteProduct(p)}>{t.common.del}</button>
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
            <div className="section-head"><h2>{t.storeAdmin.categoryFormTitle}</h2></div>
            <div className="card">
              <form onSubmit={submitCategory}>
                <label>{t.storeAdmin.categoryName}</label>
                <input name="name" required placeholder={t.storeAdmin.categoryNamePh} />
                <button className="btn mt" type="submit">{t.storeAdmin.categorySubmit}</button>
              </form>
            </div>
            <div className="section-head"><h2>{t.storeAdmin.allCategories}</h2></div>
            {db.categories.length === 0 ? (
              <div className="empty"><b>{t.storeAdmin.categoriesEmptyTitle}</b>{t.storeAdmin.categoriesEmptyText}</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>{t.storeAdmin.thName}</th><th>{t.storeAdmin.thProducts}</th><th>{t.storeAdmin.thActions}</th></tr></thead>
                    <tbody>
                      {db.categories.map((c) => (
                        <tr key={c.id}>
                          <td>{c.name}</td>
                          <td>{numUnit(lang, db.products.filter((p) => p.categoryId === c.id).length)}</td>
                          <td>
                            <button className="btn btn-danger btn-small" type="button" onClick={() => doDeleteCategory(c.id, c.name)}>{t.common.del}</button>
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
            <div className="section-head"><h2>{t.storeAdmin.ordersTitle}</h2></div>
            {db.orders.length === 0 ? (
              <div className="empty"><b>{t.storeAdmin.ordersEmptyTitle}</b>{t.storeAdmin.ordersEmptyText}</div>
            ) : (
              <div className="card">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>{t.storeAdmin.thOrderNo}</th><th>{t.storeAdmin.thCustomer}</th><th>{t.storeAdmin.thProductsCol}</th><th>{t.storeAdmin.thTotal}</th><th>{t.storeAdmin.thPayment}</th><th>{t.storeAdmin.thStatus}</th></tr>
                    </thead>
                    <tbody>
                      {db.orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <Link href={`/order/${o.orderNo}?phone=${encodeURIComponent(o.customerPhone)}`}>{o.orderNo}</Link>
                            <div className="muted" style={{ fontSize: 14 }}>{dateFor(lang, o.createdAt)}</div>
                          </td>
                          <td>
                            {o.customerName}
                            <div className="muted" style={{ fontSize: 14 }}>{o.customerPhone}</div>
                          </td>
                          <td>
                            {db.orderItems.filter((i) => i.orderId === o.id).map((i) => `${i.productName} × ${numFor(lang, i.qty)}`).join(", ")}
                          </td>
                          <td>{takaFor(lang, o.total)}</td>
                          <td>
                            {paymentMethodFor(lang, o.paymentMethod)}
                            {o.paymentMethod === "bkash" && o.bkashTrxId && (
                              <div className="muted" style={{ fontSize: 14 }}>TrxID: {o.bkashTrxId}</div>
                            )}
                          </td>
                          <td>
                            <select
                              value={o.status}
                              onChange={(e) => doOrderStatus(o.id, e.target.value)}
                              style={{ minHeight: 38, width: "auto" }}
                              aria-label={t.storeAdmin.statusAria(o.orderNo)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>{orderStatusFor(lang, st)}</option>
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
            <div className="section-head"><h2>{t.storeAdmin.settingsTitle}</h2></div>
            <div className="card">
              <form onSubmit={submitSettings}>
                <div className="form-grid">
                  <div>
                    <label>{t.storeAdmin.storeName}</label>
                    <input name="name" required defaultValue={store.name} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.phone}</label>
                    <input name="phone" defaultValue={store.phone} placeholder={t.storeAdmin.phonePh} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.bkashNumber}</label>
                    <input name="bkashNumber" defaultValue={store.bkashNumber} placeholder={t.storeAdmin.phonePh} />
                    <span className="field-hint">{t.storeAdmin.bkashHint}</span>
                  </div>
                  <div>
                    <label>{t.storeAdmin.deliveryCharge}</label>
                    <input name="deliveryCharge" type="number" min={0} defaultValue={store.deliveryCharge} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.address}</label>
                    <input name="address" defaultValue={store.address} placeholder={t.storeAdmin.addressPh} />
                  </div>
                  <div>
                    <label>{t.storeAdmin.description}</label>
                    <input name="description" defaultValue={store.description} placeholder={t.storeAdmin.storeDescriptionPh} />
                  </div>
                </div>
                <p className="muted">{t.storeAdmin.urlLabel} <b>/store/{store.slug}</b> · {t.storeAdmin.planLabel} <b>{planFor(lang, store.plan)}</b> · {t.storeAdmin.feeLabel} <b>{takaFor(lang, store.monthlyFee)}</b></p>
                <button className="btn mt" type="submit">{t.storeAdmin.settingsSubmit}</button>
              </form>
            </div>
          </>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
