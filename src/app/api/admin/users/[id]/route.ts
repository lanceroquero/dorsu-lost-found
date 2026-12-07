import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiAdmin, fail } from "@/lib/api";
import { logActivity } from "@/lib/log";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const admin = await apiAdmin();
  if (!admin) return fail("Admin only.", 403);
  const id = Number((await params).id);
  const { account_status } = await req.json();
  if (!["active", "suspended"].includes(account_status)) return fail("Invalid status.");
  if (id === admin.user_id) return fail("You cannot change your own account status.", 409);

  await prisma.user.update({ where: { user_id: id }, data: { account_status } });
  await logActivity(admin.user_id, `User #${id} ${account_status === "active" ? "activated" : "suspended"}`);
  return NextResponse.json({ ok: true });
}
