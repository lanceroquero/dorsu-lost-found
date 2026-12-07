import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { logActivity } from "@/lib/log";

type Ctx = { params: Promise<{ id: string }> };

// Claimant adds more proof after the admin set the claim to "Pending Info"
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const id = Number((await params).id);

  const claim = await prisma.claim.findUnique({ where: { claim_id: id } });
  if (!claim || claim.claimant_user_id !== user.user_id) return fail("Claim not found.", 404);
  if (claim.claim_status !== "Pending Info") return fail("This claim is not waiting for more information.", 409);

  const b = await req.json();
  if (!b.proof_description?.trim() || b.proof_description.trim().length < 10) {
    return fail("Describe unique features of the item (at least 10 characters).");
  }
  if (b.proof_attachment && String(b.proof_attachment).length > 1_500_000) {
    return fail("Attachment is too large.");
  }

  await prisma.claim.update({
    where: { claim_id: id },
    data: {
      proof_description: b.proof_description.trim(),
      proof_attachment: b.proof_attachment || claim.proof_attachment,
      claim_status: "Pending",
    },
  });
  await logActivity(user.user_id, "Updated claim proof", claim.report_id);
  return NextResponse.json({ ok: true });
}
