import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { dict, LANG_COOKIE, parseLang } from "@/lib/i18n";
import { LanguageProvider } from "@/components/LanguageProvider";

// কুকি (orvian-lang) দেখে প্রথম রেন্ডারেই সঠিক ভাষার শিরোনাম দেওয়া হয়।
export async function generateMetadata(): Promise<Metadata> {
  const lang = parseLang(cookies().get(LANG_COOKIE)?.value);
  return {
    title: dict[lang].meta.title,
    description: dict[lang].meta.description,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = parseLang(cookies().get(LANG_COOKIE)?.value);
  return (
    <html lang={lang} className={lang === "en" ? "lang-en" : undefined}>
      <body>
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
