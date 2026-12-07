import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/api";
import { dataUrlToResponse } from "@/lib/photos";

// Proof attachments are private: only the claimant or an admin may view them
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return new Response("Please log in", { status: 401 });
  const id = Number((await params).id);
  const c = await prisma.claim.findUnique({ where: { claim_id: id } });
  if (!c || (c.claimant_user_id !== user.user_id && user.role !== "admin")) {
    return new Response("Not found", { status: 404 });
  }
  return dataUrlToResponse(c.proof_attachment);
}
