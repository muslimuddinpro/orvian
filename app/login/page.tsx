"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useFormState } from "react-dom";
import TopNav from "@/components/TopNav";
import { loginAction, type ActionResult } from "@/lib/auth-actions";

// middleware ?next= দিয়ে পাঠালে লগইনের পর সেখানেই ফেরত যাওয়া হয়।
function NextField() {
  const params = useSearchParams();
  return <input type="hidden" name="next" value={params.get("next") ?? ""} />;
}

export default function LoginPage() {
  const [state, formAction] = useFormState<ActionResult, FormData>(loginAction, { ok: true });

  return (
    <>
      <TopNav loggedIn={false} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">হোম</Link> / লগইন</p>
          <h1 className="page-title">লগইন করুন</h1>
          <p className="page-sub">সুপার অ্যাডমিন বা স্টোর অ্যাডমিন — আপনার ইউজারনেম ও পাসওয়ার্ড দিন।</p>
        </div>
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <form action={formAction}>
            <Suspense><NextField /></Suspense>
            <label>ইউজারনেম</label>
            <input name="username" required autoComplete="username" placeholder="ইউজারনেম" />
            <label>পাসওয়ার্ড</label>
            <input name="password" type="password" required autoComplete="current-password" placeholder="পাসওয়ার্ড" />
            {state.error && (
              <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
                {state.error}
              </div>
            )}
            <button className="btn mt" type="submit" style={{ width: "100%" }}>লগইন</button>
          </form>
          <p className="muted" style={{ marginTop: 16, textAlign: "center" }}>
            লগইন করতে সমস্যা হলে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।
          </p>
        </div>
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
