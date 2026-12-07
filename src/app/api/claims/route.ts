import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { OPEN_STATUSES } from "@/lib/constants";
import { logActivity } from "@/lib/log";
import { LIMITS } from "@/lib/validate";

export async function POST(req: Request) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);

  const b = await req.json();
  const report_id = Number(b.report_id);
  if (!b.proof_description?.trim() || b.proof_description.trim().length < 10) {
    return fail("Describe unique features of the item (at least 10 characters).");
  }
  if (b.proof_description.trim().length > LIMITS.proof) return fail(`Keep the description under ${LIMITS.proof} characters.`);
  if (b.proof_attachment && String(b.proof_attachment).length > 1_500_000) {
    return fail("Attachment is too large. Try a smaller image.");
  }

  const report = await prisma.itemReport.findUnique({ where: { report_id } });
  if (!report || report.item_type !== "found") return fail("Only found items can be claimed.", 404);
  if (report.user_id === user.user_id) return fail("You cannot claim your own found report.", 409);
  if (![...OPEN_STATUSES, "Claim Pending"].includes(report.status)) {
    return fail("This item is no longer available for claims.", 409);
  }

  const openCount = await prisma.claim.count({
    where: { claimant_user_id: user.user_id, claim_status: { in: ["Pending", "Pending Info"] } },
  });
  if (openCount >= 5) return fail("You have 5 claims waiting for review. Please wait for a decision before claiming more.", 429);

  const existing = await prisma.claim.findFirst({
    where: {
      report_id,
      claimant_user_id: user.user_id,
      claim_status: { in: ["Pending", "Pending Info"] },
    },
  });
  if (existing) return fail("You already have an open claim for this item.", 409);

  const claim = await prisma.claim.create({
    data: {
      report_id,
      claimant_user_id: user.user_id,
      proof_description: b.proof_description.trim(),
      proof_attachment: b.proof_attachment || null,
    },
  });
  await prisma.itemReport.update({ where: { report_id }, data: { status: "Claim Pending" } });
  await logActivity(user.user_id, "Submitted claim", report_id);

  return NextResponse.json({ claim_id: claim.claim_id }, { status: 201 });
}
