"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useFormState } from "react-dom";
import TopNav from "@/components/TopNav";
import { useLang } from "@/components/LanguageProvider";
import { loginAction, type ActionResult } from "@/lib/auth-actions";

// middleware ?next= দিয়ে পাঠালে লগইনের পর সেখানেই ফেরত যাওয়া হয়।
function NextField() {
  const params = useSearchParams();
  return <input type="hidden" name="next" value={params.get("next") ?? ""} />;
}

export default function LoginPage() {
  const [state, formAction] = useFormState<ActionResult, FormData>(loginAction, { ok: true });
  const { t } = useLang();
  // সার্ভার অ্যাকশন ইতিমধ্যে tr() দিয়ে বার্তা অনুবাদ করে; তবু
  // কোনো বার্তা বাংলায় এলে ক্লায়েন্ট-সাইড মানচিত্র দিয়ে ধরা হয়।
  const err = state.error
    ? (t.login.errors[state.error] ?? state.error)
    : "";

  return (
    <>
      <TopNav loggedIn={false} />
      <main className="container">
        <div className="page-head">
          <p className="crumb"><Link href="/">{t.common.home}</Link> / {t.login.crumbCurrent}</p>
          <h1 className="page-title">{t.login.title}</h1>
          <p className="page-sub">{t.login.sub}</p>
        </div>
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
          <form action={formAction}>
            <Suspense><NextField /></Suspense>
            <label>{t.login.username}</label>
            <input name="username" required autoComplete="username" placeholder={t.login.usernamePh} />
            <label>{t.login.password}</label>
            <input name="password" type="password" required autoComplete="current-password" placeholder={t.login.passwordPh} />
            {err && (
              <div className="toast mt" role="alert" style={{ background: "var(--red-soft)", color: "var(--red)", borderColor: "#fecaca", borderLeftColor: "var(--red)" }}>
                {err}
              </div>
            )}
            <button className="btn mt" type="submit" style={{ width: "100%" }}>{t.login.submit}</button>
          </form>
          <p className="muted" style={{ marginTop: 16, textAlign: "center" }}>
            {t.login.help}
          </p>
        </div>
      </main>
      <footer className="footer">Orvian</footer>
    </>
  );
}
