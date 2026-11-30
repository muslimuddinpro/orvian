import Link from "next/link";
import TopNav from "@/components/TopNav";
import { numFor, takaFor, dateFor, orderStatusFor, paymentMethodFor } from "@/lib/i18n";
import { getDict } from "@/lib/lang-server";
import { getOrderByNo } from "@/lib/actions";
import { getSession } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: { orderNo: string };
  searchParams: { phone?: string };
}) {
  const [order, me] = await Promise.all([
    getOrderByNo(params.orderNo, searchParams.phone ?? ""),
    getSession(),
  ]);
  const { lang, t } = getDict();

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.orderPage.crumbCurrent}</p>
          <h1 className="page-title">{t.orderPage.titlePrefix} {params.orderNo.toUpperCase()}</h1>
        </div>
        {!order ? (
          <div className="empty">
            <b>{t.orderPage.notFoundTitle}</b>
            {t.orderPage.notFoundText}{" "}
            <Link href="/track">{t.orderPage.tryAgain}</Link>{t.orderPage.notFoundEnd}
          </div>
        ) : (
          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ marginTop: 0 }}>{t.orderPage.statusTitle}</h2>
              <p>
                <span className="badge info" style={{ fontSize: 16, padding: "6px 14px" }}>
                  {orderStatusFor(lang, order.status)}
                </span>
              </p>
              <p className="muted">{t.orderPage.storeLabel}: {order.storeName} · {t.orderPage.dateLabel}: {dateFor(lang, order.createdAt)}</p>
              <h3>{t.orderPage.customerTitle}</h3>
              <p>
                {order.customerName}<br />
                {order.customerPhone}<br />
                {order.customerAddress}
              </p>
              <h3>{t.orderPage.paymentTitle}</h3>
              <p>
                {paymentMethodFor(lang, order.paymentMethod)}
                {order.paymentMethod === "bkash" && order.bkashTrxId && (
                  <> · TrxID: {order.bkashTrxId}</>
                )}
              </p>
            </div>
            <div className="card">
              <h2 style={{ marginTop: 0 }}>{t.orderPage.itemsTitle}</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>{t.common.thProduct}</th><th>{t.common.thPrice}</th><th>{t.common.thQty}</th><th>{t.common.thTotal}</th></tr></thead>
                  <tbody>
                    {order.items.map((i, idx) => (
                      <tr key={idx}>
                        <td>{i.productName}</td>
                        <td>{takaFor(lang, i.price)}</td>
                        <td>{numFor(lang, i.qty)}</td>
                        <td>{takaFor(lang, i.price * i.qty)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: 12 }}>
                {t.common.subtotal}: <b>{takaFor(lang, order.subtotal)}</b>
                {" · "}{t.common.deliveryCharge}: <b>{takaFor(lang, order.deliveryCharge)}</b>
                {" · "}{t.common.grandTotal}: <b>{takaFor(lang, order.total)}</b>
              </p>
              <Link className="btn btn-ghost" href="/track">{t.orderPage.trackAnother}</Link>
            </div>
          </div>
        )}
      </main>
      <footer className="footer">{t.common.footer}</footer>
    </>
  );
}
