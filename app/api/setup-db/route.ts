// POST /api/setup-db — ডেটাবেসের টেবিল তৈরি করে (lib/schema.sql)।
// সুরক্ষা: x-setup-secret হেডারে SETUP_SECRET env var-এর মান দিতে হয়।
// ভুল / অনুপস্থিত সিক্রেটে 401। ডেটাবেস তৈরি হওয়ার পর একবারই চালাতে হয়;
// স্কিমায় IF NOT EXISTS আছে বলে আবার চালালেও ক্ষতি নেই।

import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { SCHEMA_SQL } from "@/lib/schema-sql";
import { tr } from "@/lib/action-i18n";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.SETUP_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: tr("SETUP_SECRET সার্ভারে সেট করা হয়নি।") },
      { status: 500 }
    );
  }
  const provided = req.headers.get("x-setup-secret");
  if (provided !== secret) {
    return NextResponse.json({ ok: false, error: tr("অননুমোদিত।") }, { status: 401 });
  }
  try {
    await sql.query(SCHEMA_SQL);
    return NextResponse.json({ ok: true, message: tr("ডেটাবেসের টেবিল তৈরি হয়েছে।") });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : tr("টেবিল তৈরি করা যায়নি।") },
      { status: 500 }
    );
  }
}
