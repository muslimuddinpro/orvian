// Orvian — অথেনটিকেশন সার্ভার অ্যাকশন।
// পাসওয়ার্ড bcryptjs দিয়ে হ্যাশ হয় (১২ রাউন্ড)। সেশন JWT (jose, HS256),
// httpOnly কুকিতে ৭ দিনের জন্য থাকে। কোথাও হার্ডকোড করা / ডিফল্ট
// পাসওয়ার্ড নেই। সুপার অ্যাডমিন অ্যাকাউন্ট শুধু ব্যাকএন্ড থেকে (ডেটাবেসে
// সরাসরি) তৈরি করা হয় — ওয়েবসাইটে এর কোনো পাবলিক ফরম বা লিংক নেই, যাতে
// কেউ নিজে থেকে অ্যাকাউন্ট বানাতে না পারে।

"use server";

import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  sql, getAuthSecret,
  SESSION_COOKIE, SESSION_DAYS, type Role,
} from "./db";
import { tr } from "./action-i18n";

export interface ActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

const HOME_BY_ROLE: Record<Role, string> = {
  super_admin: "/super-admin",
  store_admin: "/store-admin",
};

async function createSessionCookie(user: {
  id: string; username: string; name: string; role: Role;
  storeId: string | null;
}): Promise<string | null> {
  const secret = getAuthSecret();
  if (!secret) return null;
  const token = await new SignJWT({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    storeId: user.storeId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(new TextEncoder().encode(secret));
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return token;
}

export async function loginAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { ok: false, error: tr("ইউজারনেম ও পাসওয়ার্ড দুটোই দিন।") };
  if (!getAuthSecret()) {
    return { ok: false, error: tr("সার্ভারে AUTH_SECRET সেট করা হয়নি — লগইন করা যাচ্ছে না।") };
  }
  let role: Role;
  try {
    const r = await sql`SELECT * FROM users WHERE username = ${username} LIMIT 1`;
    const u = r.rows[0];
    if (!u) return { ok: false, error: tr("ভুল ইউজারনেম বা পাসওয়ার্ড।") };
    const match = await bcrypt.compare(password, String(u.password_hash));
    if (!match) return { ok: false, error: tr("ভুল ইউজারনেম বা পাসওয়ার্ড।") };
    role = u.role as Role;
    // বন্ধ দোকানের ব্যবহারকারী (সুপার অ্যাডমিন ছাড়া) লগইন করতে পারবে না
    if (role !== "super_admin" && u.store_id) {
      const s = await sql`SELECT status FROM stores WHERE id = ${String(u.store_id)} LIMIT 1`;
      if (s.rows[0] && String(s.rows[0].status) === "suspended") {
        return { ok: false, error: tr("এই দোকানটি বর্তমানে বন্ধ আছে। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।") };
      }
    }
    await createSessionCookie({
      id: String(u.id),
      username: String(u.username),
      name: String(u.name ?? ""),
      role,
      storeId: u.store_id ? String(u.store_id) : null,
    });
  } catch {
    return { ok: false, error: tr("ডেটাবেসের সাথে সংযোগ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।") };
  }
  // লগইন পেজে ?next= থাকলে সেখানে ফেরত যাওয়া হয় — শুধু নিজের রোলের
  // প্যানেলের ভেতরের পাথ হলেই; নইলে নিজের প্যানেলের হোমে।
  const home = HOME_BY_ROLE[role] ?? "/";
  const next = String(formData.get("next") ?? "");
  if (next === home || next.startsWith(home + "/")) redirect(next);
  redirect(home);
}

export async function logoutAction(): Promise<void> {
  // লগইনের সময় কুকিতে যে অ্যাট্রিবিউট দেওয়া হয়েছিল, মুছতেও ঠিক সেগুলোই
  // দিতে হয় — নইলে প্রোডাকশনে secure কুকি মুছে না।
  cookies().set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  redirect("/login");
}
