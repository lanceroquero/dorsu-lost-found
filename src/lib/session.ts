import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readToken } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Returns the logged-in user (fresh from the database) or null. */
export async function getSession() {
  const token = (await cookies()).get("token")?.value;
  const payload = token ? readToken(token) : null;
  if (!payload) return null;
  const user = await prisma.user.findUnique({ where: { user_id: payload.user_id } });
  if (!user || user.account_status !== "active") return null;
  return user;
}

export async function requireUser() {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/home");
  return user;
}
