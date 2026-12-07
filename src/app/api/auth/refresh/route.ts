import { NextResponse } from "next/server";
import { createToken } from "@/lib/auth";
import { getSession } from "@/lib/session";

// Called by the idle timer while the user is active (NFR-07: 15 min of INACTIVITY)
export async function POST() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Session expired." }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("token", createToken(user.user_id, user.role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60,
    path: "/",
  });
  return res;
}
