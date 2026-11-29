import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orvian — সিঙ্গেল-স্টোর ইকমার্স SaaS",
  description: "প্রত্যেক দোকানের নিজের অনলাইন দোকান — পণ্য, অর্ডার, ক্যাশ অন ডেলিভারি ও বিকাশ পেমেন্ট, এক জায়গায়।",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
