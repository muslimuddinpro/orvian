// সার্ভার কম্পোনেন্ট থেকে ভাষা পড়া (কুকি orvian-lang)।
// শুধু সার্ভার-সাইড ফাইল থেকে আমদানি করবেন — next/headers
// ক্লায়েন্ট কম্পোনেন্টে ব্যবহার করা যায় না।

import { cookies } from "next/headers";
import { dict, LANG_COOKIE, parseLang, type Dict, type Lang } from "./i18n";

export function getLang(): Lang {
  return parseLang(cookies().get(LANG_COOKIE)?.value);
}

export function getDict(): { lang: Lang; t: Dict } {
  const lang = getLang();
  return { lang, t: dict[lang] };
}
