// Orvian — রুট সুরক্ষা (Edge middleware)।
// /super-admin: সুপার অ্যাডমিন; /store-admin: স্টোর অ্যাডমিন।
// বৈধ সেশন ছাড়া /login-এ পাঠায়, আর রোল না মিললে ব্যবহারকারীর
// নিজের প্যানেলে পাঠায়।

import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "orvian-session";

const PANEL_ROLE: Record<string, string> = {
  "/super-admin": "super_admin",
  "/store-admin": "store_admin",
};

const HOME_BY_ROLE: Record<string, string> = {
  super_admin: "/super-admin",
  store_admin: "/store-admin",
};

async function readSession(req: NextRequest): Promise<{ role: string } | null> {
  const secret = process.env.AUTH_SECRET;
  // lib/db.ts-এর getAuthSecret()-এর মতোই: ১৬ অক্ষরের কম হলে সেশন অবৈধ
  if (!secret || secret.length < 16) return null;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    if (typeof payload.role !== "string") return null;
    return { role: payload.role };
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await readSession(req);

  // লগইন পেজ: ইতিমধ্যে লগইন থাকলে নিজের প্যানেলে পাঠান
  if (pathname === "/login") {
    if (session && HOME_BY_ROLE[session.role]) {
      return NextResponse.redirect(new URL(HOME_BY_ROLE[session.role], req.url));
    }
    return NextResponse.next();
  }

  // সুরক্ষিত প্যানেল
  const needed = Object.keys(PANEL_ROLE).find((p) => pathname === p || pathname.startsWith(p + "/"));
  if (needed) {
    if (!session) {
      const url = new URL("/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (session.role !== PANEL_ROLE[needed]) {
      const home = HOME_BY_ROLE[session.role] ?? "/login";
      return NextResponse.redirect(new URL(home, req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/super-admin/:path*", "/store-admin/:path*"],
};
