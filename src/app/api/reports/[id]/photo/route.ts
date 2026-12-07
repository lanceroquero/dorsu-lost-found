import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/api";
import { dataUrlToResponse } from "@/lib/photos";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await apiUser())) return new Response("Please log in", { status: 401 });
  const id = Number((await params).id);
  const r = await prisma.itemReport.findUnique({ where: { report_id: id }, select: { photo_reference: true } });
  return dataUrlToResponse(r?.photo_reference ?? null);
}
