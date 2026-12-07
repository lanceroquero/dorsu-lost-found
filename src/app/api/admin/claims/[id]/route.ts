import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiAdmin, fail } from "@/lib/api";
import { logActivity } from "@/lib/log";

type Ctx = { params: Promise<{ id: string }> };

// Decision: Approved / Rejected / Pending Info (FR-08). Admin only.
export async function PATCH(req: Request, { params }: Ctx) {
  const admin = await apiAdmin();
  if (!admin) return fail("Admin only.", 403);
  const id = Number((await params).id);
  const { decision } = await req.json();
  if (!["Approved", "Rejected", "Pending Info"].includes(decision)) return fail("Invalid decision.");

  const claim = await prisma.claim.findUnique({ where: { claim_id: id } });
  if (!claim) return fail("Claim not found.", 404);
  if (claim.claim_status === "Approved") return fail("This claim was already approved.", 409);

  await prisma.claim.update({
    where: { claim_id: id },
    data: { claim_status: decision, decision_date: new Date() },
  });

  if (decision === "Approved") {
    // Approving a claim sets the item to Claimed; other open claims are rejected
    await prisma.itemReport.update({ where: { report_id: claim.report_id }, data: { status: "Claimed" } });
    await prisma.claim.updateMany({
      where: {
        report_id: claim.report_id,
        claim_id: { not: id },
        claim_status: { in: ["Pending", "Pending Info"] },
      },
      data: { claim_status: "Rejected", decision_date: new Date() },
    });
  } else if (decision === "Rejected") {
    const open = await prisma.claim.count({
      where: { report_id: claim.report_id, claim_status: { in: ["Pending", "Pending Info"] } },
    });
    if (open === 0) {
      await prisma.itemReport.update({ where: { report_id: claim.report_id }, data: { status: "Reported" } });
    }
  }

  await logActivity(admin.user_id, `Claim #${id} ${decision}`, claim.report_id);
  return NextResponse.json({ ok: true });
}
