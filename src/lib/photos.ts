import { prisma } from "@/lib/db";

/** Which of these reports have a photo? (avoids loading base64 data into lists) */
export async function reportsWithPhoto(ids: number[]) {
  if (!ids.length) return new Set<number>();
  const rows = await prisma.itemReport.findMany({
    where: { report_id: { in: ids }, photo_reference: { not: null } },
    select: { report_id: true },
  });
  return new Set<number>(rows.map((r: { report_id: number }) => r.report_id));
}

export function dataUrlToResponse(dataUrl: string | null) {
  const m = dataUrl?.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/i);
  if (!m) return new Response("No photo", { status: 404 });
  return new Response(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=3600" },
  });
}
