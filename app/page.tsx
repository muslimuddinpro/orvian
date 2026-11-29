import Link from "next/link";
import TopNav from "@/components/TopNav";
import Faq from "@/components/Faq";
import { IconShop, IconBox, IconCart, IconWallet } from "@/components/icons";
import { getPublicCounts, getActiveStores, getSession } from "@/lib/db";
import { bnNum } from "@/lib/store";

export const dynamic = "force-dynamic";

const PRICING = [
  { name: "বেসিক", fee: 500, desc: "ছোট দোকানের শুরু করার জন্য", features: ["৫০টি পণ্য", "অর্ডার ব্যবস্থাপনা", "ক্যাশ অন ডেলিভারি"] },
  { name: "স্ট্যান্ডার্ড", fee: 1000, desc: "চলমান দোকানের জন্য সবচেয়ে জনপ্রিয়", features: ["সীমাহীন পণ্য", "বিকাশ পেমেন্ট যাচাই", "ক্যাটাগরি ও স্টক ব্যবস্থাপনা"] },
  { name: "প্রিমিয়াম", fee: 2000, desc: "বড় দোকান ও বেশি অর্ডারের জন্য", features: ["স্ট্যান্ডার্ডের সবকিছু", "অগ্রাধিকার সহায়তা", "বিক্রির প্রতিবেদন"] },
];

export default async function Home() {
  const [counts, stores, me] = await Promise.all([
    getPublicCounts(),
    getActiveStores(),
    getSession(),
  ]);

  return (
    <>
      <TopNav loggedIn={!!me} />
      <main className="container">
        <section className="hero">
          <div>
            <p className="hero-kicker">সিঙ্গেল-স্টোর ইকমার্স SaaS</p>
            <h1>প্রত্যেক দোকানের নিজের অনলাইন দোকান</h1>
            <p>
              Orvian-এ আপনার দোকানের নিজের ঠিকানা, নিজের পণ্য, নিজের অর্ডার —
              ক্যাশ অন ডেলিভারি ও বিকাশ পেমেন্টসহ। কোনো মার্কেটপ্লেস নয়, আপনার দোকানই আপনার।
            </p>
            <div className="row">
              <Link className="btn btn-lg" href="/stores">দোকান দেখুন</Link>
              <Link className="btn btn-ghost btn-lg" href="/login">লগইন</Link>
            </div>
          </div>
          <div className="hero-preview" aria-label="Orvian-এর এক নজর">
            <div className="hero-preview-head"><b>Orvian</b><span>এক নজরে</span></div>
            <div className="hero-preview-stats">
              <div className="hero-preview-stat"><b>{bnNum(counts.stores)}</b><span>দোকান</span></div>
              <div className="hero-preview-stat"><b>{bnNum(counts.products)}</b><span>পণ্য</span></div>
              <div className="hero-preview-stat"><b>{bnNum(counts.orders)}</b><span>অর্ডার</span></div>
            </div>
            <div className="hero-preview-row"><span>পণ্য যোগ করুন</span><span>সহজ ফরমে</span></div>
            <div className="hero-preview-row"><span>অর্ডার পান</span><span>সরাসরি প্যানেলে</span></div>
            <div className="hero-preview-row"><span>পেমেন্ট নিন</span><span>বিকাশ বা ক্যাশে</span></div>
          </div>
        </section>

        <div className="grid grid-3 mt">
          <div className="card stat-card"><div className="stat-num">{bnNum(counts.stores)}</div><div className="stat-label">দোকান</div></div>
          <div className="card stat-card"><div className="stat-num">{bnNum(counts.products)}</div><div className="stat-label">পণ্য</div></div>
          <div className="card stat-card stat-accent"><div className="stat-num">{bnNum(counts.orders)}</div><div className="stat-label">অর্ডার</div></div>
        </div>

        <h2>যা যা পাবেন</h2>
        <div className="grid grid-4">
          <div className="card why-card">
            <span className="panel-icon"><IconShop /></span>
            <h3>নিজের দোকান</h3>
            <p className="muted">আপনার দোকানের নিজের ঠিকানা — /store/আপনার-দোকান। নিজের নাম, বিবরণ ও ডেলিভারি চার্জ।</p>
          </div>
          <div className="card why-card">
            <span className="panel-icon"><IconBox /></span>
            <h3>পণ্য ব্যবস্থাপনা</h3>
            <p className="muted">ক্যাটাগরি, দাম, স্টক ও ছবিসহ পণ্য যোগ করুন; স্টক শেষ হলে পণ্য নিজে থেকেই ‘স্টক নেই’ দেখায়।</p>
          </div>
          <div className="card why-card">
            <span className="panel-icon"><IconCart /></span>
            <h3>অর্ডার ব্যবস্থাপনা</h3>
            <p className="muted">অর্ডার এলে প্যানেলেই দেখুন, অবস্থা বদলান — অপেক্ষমাণ থেকে ডেলিভারি সম্পন্ন পর্যন্ত।</p>
          </div>
          <div className="card why-card">
            <span className="panel-icon"><IconWallet /></span>
            <h3>বিকাশ ও ক্যাশ অন ডেলিভারি</h3>
            <p className="muted">ক্রেতা বিকাশে পাঠিয়ে TrxID দেন, অথবা পণ্য হাতে পেয়ে নগদে দেন — দুটোই চলে।</p>
          </div>
        </div>

        <h2>কীভাবে শুরু করবেন</h2>
        <ol className="steps">
          <li><div><b>দোকান খুলুন</b>সুপার অ্যাডমিনের সাথে যোগাযোগ করে আপনার দোকান তৈরি করুন ও স্টোর অ্যাডমিন লগইন নিন।</div></li>
          <li><div><b>পণ্য যোগ করুন</b>স্টোর অ্যাডমিন প্যানেলে ক্যাটাগরি বানিয়ে পণ্য, দাম ও স্টক যোগ করুন।</div></li>
          <li><div><b>অর্ডার পান</b>ক্রেতারা আপনার দোকান থেকে অর্ডার করবেন — আপনি প্যানেলে দেখে ডেলিভারি দেবেন।</div></li>
        </ol>

        <h2>আমাদের দোকানগুলো</h2>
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

        <h2>প্রাইসিং</h2>
        <div className="grid grid-3">
          {PRICING.map((t) => (
            <div className={`card pricing-tier ${t.name === "স্ট্যান্ডার্ড" ? "active" : ""}`} key={t.name}>
              <h3>{t.name}</h3>
              <p className="pricing-range">{t.desc}</p>
              <p className="pricing-rate"><b>{bnNum(t.fee)}</b> টাকা<span> / মাস</span></p>
              <ul className="tour-bullets" style={{ marginTop: 12 }}>
                {t.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12 }}>প্রাইসিং শীঘ্রই চূড়ান্ত হবে — উপরের অঙ্কগুলো আপাতত পরিকল্পনা হিসেবে দেখানো হয়েছে।</p>

        <h2>সচরাচর জিজ্ঞাসা</h2>
        <Faq />

        <section className="final-cta">
          <h2>আপনার দোকান অনলাইনে আনতে প্রস্তুত?</h2>
          <p>আজই দোকান খুলুন — পণ্য যোগ করুন, অর্ডার পান, আর বিকাশ বা ক্যাশে পেমেন্ট নিন।</p>
          <Link className="btn btn-lg" href="/stores">দোকান দেখুন</Link>
        </section>
      </main>
      <footer className="footer">Orvian — প্রত্যেক দোকানের নিজের অনলাইন দোকান</footer>
    </>
  );
}
