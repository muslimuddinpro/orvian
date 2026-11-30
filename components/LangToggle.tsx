// বাংলা | English টগল পিল — ডেস্কটপ নেভিগেশন ও মোবাইল মেনু, দুই
// জায়গাতেই একই কম্পোনেন্ট ব্যবহৃত হয়।
"use client";
import { useLang } from "./LanguageProvider";

export default function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label="Language / ভাষা">
      <button
        type="button"
        className={lang === "bn" ? "on" : ""}
        aria-pressed={lang === "bn"}
        onClick={() => setLang("bn")}
      >
        বাংলা
      </button>
      <button
        type="button"
        className={lang === "en" ? "on" : ""}
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
      >
        English
      </button>
    </div>
  );
}
