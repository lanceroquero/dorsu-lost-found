import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPassword, createToken } from "@/lib/auth";
import { fail } from "@/lib/api";
import { logActivity } from "@/lib/log";
import { clearFails, clientIp, lockRemaining, recordFail } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const b = await req.json();
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const key = `login:${clientIp(req)}|${email}`;

  const locked = lockRemaining(key);
  if (locked > 0) {
    return fail(`Too many failed attempts. Try again in ${Math.ceil(locked / 60)} minute(s).`, 429);
  }

  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (!user || !(await checkPassword(password, user.password_hash))) {
    const left = recordFail(key);
    if (user) await logActivity(user.user_id, "Failed login attempt");
    return fail(
      left > 0
        ? `Invalid email or password. ${left} attempt${left === 1 ? "" : "s"} left before a short lock.`
        : "Too many failed attempts. Try again in 5 minutes.",
      left > 0 ? 401 : 429
    );
  }
  if (user.account_status !== "active") {
    return fail("This account is suspended. Please contact the administrator.", 403);
  }

  clearFails(key);
  await logActivity(user.user_id, "Logged in");

  const res = NextResponse.json({ role: user.role, full_name: user.full_name });
  res.cookies.set("token", createToken(user.user_id, user.role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60,
    path: "/",
  });
  return res;
}
