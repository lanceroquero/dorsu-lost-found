import { prisma } from "@/lib/db";
import { apiAdmin } from "@/lib/api";

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

// Weekly activity export (FR-10): ?days=7 (default)
export async function GET(req: Request) {
  const admin = await apiAdmin();
  if (!admin) return new Response("Admin only", { status: 403 });

  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 7));
  const since = new Date(Date.now() - days * 86400000);

  const logs = await prisma.activityLog.findMany({
    where: { action_date: { gte: since } },
    orderBy: { action_date: "desc" },
    include: { user: true },
  });

  const rows = [
    ["log_id", "date", "user", "email", "report_id", "action"].join(","),
    ...logs.map((l: any) =>
      [l.log_id, l.action_date.toISOString(), esc(l.user.full_name), esc(l.user.email), l.report_id ?? "", esc(l.action)].join(",")
    ),
  ];

  return new Response(rows.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dorsu-activity-last-${days}-days.csv"`,
    },
  });
}
