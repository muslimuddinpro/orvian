// সার্ভার অ্যাকশনের বার্তা অনুবাদ: বাংলা বার্তাই চাবি, English-এ
// মানচিত্র lib/i18n.ts-এর dict.en.actionErrors-এ থাকে।
// ভাষা orvian-lang কুকি থেকে পড়া হয়; বাংলা হলে বা চাবি না মিললে
// মূল বাংলা বার্তাটাই ফেরত যায় — তাই অচেনা ত্রুটি হারায় না।

import { cookies } from "next/headers";
import { dict, LANG_COOKIE, parseLang } from "./i18n";

export function tr(bn: string): string {
  try {
    const lang = parseLang(cookies().get(LANG_COOKIE)?.value);
    if (lang === "bn") return bn;
    const exact = dict.en.actionErrors[bn];
    if (exact) return exact;
    // স্টকের বার্তায় পণ্যের নাম ও সংখ্যা গতিশীল থাকে — প্যাটার্নে মেলানো হয়।
    const stock = /^“(.+)”-এর স্টক যথেষ্ট নেই \(আছে (\d+)টি\)।$/.exec(bn);
    if (stock) return `Not enough stock for “${stock[1]}” (only ${stock[2]} in stock).`;
    return bn;
  } catch {
    return bn;
  }
}
