import Link from "next/link";
import TopNav from "@/components/TopNav";
import { bnNum, taka, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/store";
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

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / অর্ডার</p>
          <h1 className="page-title">অর্ডার {params.orderNo.toUpperCase()}</h1>
        </div>
        {!order ? (
          <div className="empty">
            <b>অর্ডার পাওয়া যায়নি</b>
            অর্ডার নম্বর ও ফোন নম্বর ঠিক আছে কি না দেখুন, অথবা{" "}
            <Link href="/track">আবার চেষ্টা করুন</Link>।
          </div>
        ) : (
          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ marginTop: 0 }}>অর্ডারের অবস্থা</h2>
              <p>
                <span className="badge info" style={{ fontSize: 16, padding: "6px 14px" }}>
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </p>
              <p className="muted">দোকান: {order.storeName} · তারিখ: {bnNum(order.createdAt)}</p>
              <h3>ক্রেতা</h3>
              <p>
                {order.customerName}<br />
                {order.customerPhone}<br />
                {order.customerAddress}
              </p>
              <h3>পেমেন্ট</h3>
              <p>
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                {order.paymentMethod === "bkash" && order.bkashTrxId && (
                  <> · TrxID: {order.bkashTrxId}</>
                )}
              </p>
            </div>
            <div className="card">
              <h2 style={{ marginTop: 0 }}>অর্ডারের পণ্য</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>পণ্য</th><th>দাম</th><th>পরিমাণ</th><th>মোট</th></tr></thead>
                  <tbody>
                    {order.items.map((i, idx) => (
                      <tr key={idx}>
                        <td>{i.productName}</td>
                        <td>{taka(i.price)}</td>
                        <td>{bnNum(i.qty)}</td>
                        <td>{taka(i.price * i.qty)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: 12 }}>
                পণ্যের মোট: <b>{taka(order.subtotal)}</b>
                {" · "}ডেলিভারি চার্জ: <b>{taka(order.deliveryCharge)}</b>
                {" · "}সর্বমোট: <b>{taka(order.total)}</b>
              </p>
              <Link className="btn btn-ghost" href="/track">আরেকটি অর্ডার ট্র্যাক করুন</Link>
            </div>
          </div>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
