// TEMPORARY one-time endpoint — creates the first Super Admin.
// Protected by AUTH_SECRET (x-admin-secret header). The caller supplies a
// precomputed bcrypt hash; the plaintext password never travels here.
// REMOVE after use; it must never ship in the final code.
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { uid } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "AUTH_SECRET missing" }, { status: 500 });
  }
  if (req.headers.get("x-admin-secret") !== secret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim();
    const passwordHash = String(body.passwordHash ?? "").trim();
    const name = String(body.name ?? "").trim() || "Orvian Admin";
    if (!username || !passwordHash.startsWith("$2b$")) {
      return NextResponse.json({ ok: false, error: "Bad input" }, { status: 400 });
    }
    const id = uid();
    await sql`INSERT INTO users (id, username, password_hash, role, store_id, name) VALUES (${id}, ${username}, ${passwordHash}, 'super_admin', NULL, ${name})`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Failed" },
      { status: 500 }
    );
  }
}
