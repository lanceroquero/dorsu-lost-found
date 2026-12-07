import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { checkPassword, hashPassword } from "@/lib/auth";
import { logActivity } from "@/lib/log";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { passwordError } from "@/lib/validate";

export async function POST(req: Request) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);

  const rl = rateLimit(`pw:${user.user_id}:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) return fail("Too many attempts. Try again in a few minutes.", 429);

  const { current_password, new_password } = await req.json();
  if (!(await checkPassword(String(current_password ?? ""), user.password_hash))) {
    return fail("Current password is incorrect.", 403);
  }
  const problem = passwordError(String(new_password ?? ""));
  if (problem) return fail(problem);
  if (new_password === current_password) return fail("Your new password must be different from the current one.");

  await prisma.user.update({
    where: { user_id: user.user_id },
    data: { password_hash: await hashPassword(new_password) },
  });
  await logActivity(user.user_id, "Changed password");
  return NextResponse.json({ ok: true });
}
