"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import TopNav from "@/components/TopNav";
import { useLang } from "@/components/LanguageProvider";

export default function TrackPage() {
  const router = useRouter();
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const { t } = useLang();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const no = orderNo.trim().toUpperCase();
    const ph = phone.trim();
    if (!no || !ph) { setErr(t.track.error); return; }
    router.push(`/order/${encodeURIComponent(no)}?phone=${encodeURIComponent(ph)}`);
  };

  return (
    <>
      <TopNav loggedIn={false} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.track.crumbCurrent}</p>
          <h1 className="page-title">{t.track.title}</h1>
          <p className="page-sub">{t.track.sub}</p>
        </div>
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <form onSubmit={submit}>
            <label>{t.track.orderNo}</label>
            <input value={orderNo} onChange={(e) => setOrderNo(e.target.value)} required placeholder={t.track.orderNoPh} />
            <label>{t.track.phone}</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder={t.track.phonePh} />
            {err && (
              <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
                {err}
              </div>
            )}
            <button className="btn mt" type="submit" style={{ width: "100%" }}>{t.track.submit}</button>
          </form>
        </div>
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
