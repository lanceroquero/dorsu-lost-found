import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { logActivity } from "@/lib/log";
import { emailDomainError } from "@/lib/policy";
import { nameError, validEmail } from "@/lib/validate";

export async function PATCH(req: Request) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const b = await req.json();
  const full_name = String(b.full_name ?? "").trim().replace(/\s+/g, " ");
  const email = String(b.email ?? "").trim().toLowerCase();

  const problem = nameError(full_name) || (!validEmail(email) ? "Enter a valid email address." : null) || emailDomainError(email);
  if (problem) return fail(problem);

  const taken = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, NOT: { user_id: user.user_id } },
  });
  if (taken) return fail("That email is already used by another account.", 409);

  await prisma.user.update({ where: { user_id: user.user_id }, data: { full_name, email } });
  await logActivity(user.user_id, "Updated profile");
  return NextResponse.json({ ok: true });
}
