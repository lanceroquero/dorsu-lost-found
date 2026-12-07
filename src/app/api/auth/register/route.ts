import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, createToken } from "@/lib/auth";
import { fail } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { emailDomainError } from "@/lib/policy";
import { logActivity } from "@/lib/log";
import { nameError, passwordError, validEmail } from "@/lib/validate";

export async function POST(req: Request) {
  const rl = rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) {
    return fail(`Too many sign-ups from this network. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.`, 429);
  }

  const b = await req.json();
  const full_name = String(b.full_name ?? "").trim().replace(/\s+/g, " ");
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");

  const problem =
    nameError(full_name) ||
    (!validEmail(email) ? "Enter a valid email address." : null) ||
    emailDomainError(email) ||
    passwordError(password);
  if (problem) return fail(problem);

  const exists = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (exists) return fail("That email is already registered. Try logging in instead.", 409);

  // Admin can never be chosen at sign-up; it is set manually in the database.
  const role = ["student", "faculty", "staff"].includes(b.role) ? b.role : "student";

  const user = await prisma.user.create({
    data: { full_name, email, password_hash: await hashPassword(password), role },
  });
  await logActivity(user.user_id, "Registered");

  // Sign the new user in right away
  const res = NextResponse.json({ user_id: user.user_id }, { status: 201 });
  res.cookies.set("token", createToken(user.user_id, user.role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60,
    path: "/",
  });
  return res;
}
