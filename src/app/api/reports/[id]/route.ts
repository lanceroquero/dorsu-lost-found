import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { CATEGORIES, OPEN_STATUSES } from "@/lib/constants";
import { logActivity } from "@/lib/log";
import { reportError } from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

// Edit own report (only while it is still open)
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const id = Number((await params).id);

  const report = await prisma.itemReport.findUnique({ where: { report_id: id } });
  if (!report || report.user_id !== user.user_id) return fail("Report not found.", 404);
  if (!OPEN_STATUSES.includes(report.status)) return fail("This report can no longer be edited.", 409);

  const b = await req.json();
  if (!(CATEGORIES as readonly string[]).includes(b.category)) return fail("Choose a category.");
  const problem = reportError(b);
  if (problem) return fail(problem);
  const date = new Date(b.date_lost_found);

  await prisma.itemReport.update({
    where: { report_id: id },
    data: {
      item_name: b.item_name.trim(),
      description: b.description.trim(),
      category: b.category,
      color: b.color?.trim() || null,
      brand: b.brand?.trim() || null,
      location: b.location.trim(),
      date_lost_found: date,
    },
  });
  await logActivity(user.user_id, "Edited report", id);
  return NextResponse.json({ ok: true });
}

// Cancel own report (sets it to Archived)
export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const id = Number((await params).id);

  const report = await prisma.itemReport.findUnique({ where: { report_id: id } });
  if (!report || report.user_id !== user.user_id) return fail("Report not found.", 404);
  if (!OPEN_STATUSES.includes(report.status)) return fail("This report can no longer be cancelled.", 409);

  await prisma.itemReport.update({ where: { report_id: id }, data: { status: "Archived" } });
  await logActivity(user.user_id, "Cancelled report", id);
  return NextResponse.json({ ok: true });
}
