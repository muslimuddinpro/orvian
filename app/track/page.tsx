"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import TopNav from "@/components/TopNav";

export default function TrackPage() {
  const router = useRouter();
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const no = orderNo.trim().toUpperCase();
    const ph = phone.trim();
    if (!no || !ph) { setErr("অর্ডার নম্বর ও ফোন নম্বর দুটোই দিন।"); return; }
    router.push(`/order/${encodeURIComponent(no)}?phone=${encodeURIComponent(ph)}`);
  };

  return (
    <>
      <TopNav loggedIn={false} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / অর্ডার ট্র্যাক</p>
          <h1 className="page-title">অর্ডার ট্র্যাক করুন</h1>
          <p className="page-sub">অর্ডারের সময় পাওয়া অর্ডার নম্বর ও আপনার ফোন নম্বর দিন।</p>
        </div>
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <form onSubmit={submit}>
            <label>অর্ডার নম্বর</label>
            <input value={orderNo} onChange={(e) => setOrderNo(e.target.value)} required placeholder="যেমন: ORD-AB12CD" />
            <label>ফোন নম্বর</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="অর্ডারের সময় দেওয়া ফোন নম্বর" />
            {err && (
              <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
                {err}
              </div>
            )}
            <button className="btn mt" type="submit" style={{ width: "100%" }}>অর্ডার দেখুন</button>
          </form>
        </div>
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
