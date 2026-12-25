import { NextResponse } from "next/server";

export async function POST() {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_TEST_CHECKOUT !== "true") {
    return NextResponse.json({ error: "Test checkout is disabled." }, { status: 403 });
  }

  return NextResponse.json({ ok: true, test: true });
}
