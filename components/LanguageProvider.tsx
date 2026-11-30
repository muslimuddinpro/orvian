// ভাষা বাছাইয়ের প্রোভাইডার (ক্লায়েন্ট) — পছন্দ কুকি (orvian-lang) ও
// localStorage — দুই জায়গাতেই থাকে, যাতে পেজ রিলোডেও বজায় থাকে।
// সার্ভার প্রথম রেন্ডারে কুকি দেখে সঠিক ভাষা দেয়; বদলালে router.refresh()
// দিয়ে সার্ভার-রেন্ডার করা অংশও নতুন ভাষায় আবার রেন্ডার করা হয়।
"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { dict, LANG_COOKIE, parseLang, type Dict, type Lang } from "@/lib/i18n";

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useRouter();

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      try {
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
        localStorage.setItem(LANG_COOKIE, next);
      } catch {
        // স্টোরেজ না থাকলেও কুকি সেট হয়ে গেছে
      }
      document.documentElement.lang = next;
      document.documentElement.classList.toggle("lang-en", next === "en");
      // কুকি সেট হয়ে গেছে বলে সার্ভার এবার নতুন ভাষাই দেবে।
      router.refresh();
    },
    [router]
  );

  // কুকি মুছে গিয়ে থাকলে localStorage-এর পছন্দটাই নেওয়া হয়।
  useEffect(() => {
    try {
      const stored = parseLang(localStorage.getItem(LANG_COOKIE));
      if (stored !== initialLang) setLang(stored);
    } catch {
      // স্টোরেজ না থাকলে কিছু করার নেই
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<LangContextValue>(
    () => ({ lang, setLang, t: dict[lang] }),
    [lang, setLang]
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
