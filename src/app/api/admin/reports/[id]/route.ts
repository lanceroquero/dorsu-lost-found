import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiAdmin, fail } from "@/lib/api";
import { ITEM_STATUSES } from "@/lib/constants";
import { logActivity } from "@/lib/log";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const admin = await apiAdmin();
  if (!admin) return fail("Admin only.", 403);
  const id = Number((await params).id);
  const { status } = await req.json();
  if (!(ITEM_STATUSES as readonly string[]).includes(status)) return fail("Invalid status.");

  const report = await prisma.itemReport.findUnique({ where: { report_id: id } });
  if (!report) return fail("Report not found.", 404);

  await prisma.itemReport.update({ where: { report_id: id }, data: { status } });
  await logActivity(admin.user_id, `Status changed to ${status}`, id);
  return NextResponse.json({ ok: true });
}
