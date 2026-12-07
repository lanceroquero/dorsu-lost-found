import { prisma } from "@/lib/db";

export async function logActivity(user_id: number, action: string, report_id?: number | null) {
  await prisma.activityLog.create({
    data: { user_id, action, report_id: report_id ?? null },
  });
}
