import Link from "next/link";
import TopNav from "@/components/TopNav";
import { IconShop } from "@/components/icons";
import { getActiveStores, getSession } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function StoresPage() {
  const [stores, me] = await Promise.all([getActiveStores(), getSession()]);
  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / দোকানগুলো</p>
          <h1 className="page-title">আমাদের দোকানগুলো</h1>
          <p className="page-sub">পছন্দের দোকানে ঢুকে পণ্য দেখুন ও অর্ডার করুন।</p>
        </div>
        {stores.length === 0 ? (
          <div className="empty">
            <b>এখনো কোনো দোকান খোলা হয়নি</b>
            প্রথম দোকানটি শীঘ্রই আসছে — পরে আবার দেখুন।
          </div>
        ) : (
          <div className="grid grid-3">
            {stores.map((s) => (
              <Link className="card panel-card" key={s.id} href={`/store/${s.slug}`}>
                <span className="panel-icon"><IconShop /></span>
                <h3>{s.name}</h3>
                <p className="muted">{s.description || "অনলাইন দোকান"}</p>
                <span className="go">দোকানে যান →</span>
              </Link>
            ))}
          </div>
        )}
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
