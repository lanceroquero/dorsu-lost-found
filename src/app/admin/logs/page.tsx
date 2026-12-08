import { prisma } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";

export default async function AdminLogs() {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 7);

  const [lost, found, matches, approved, rejected, claimedItems, logs] = await Promise.all([
    prisma.itemReport.count({ where: { item_type: "lost", report_date: { gte: since } } }),
    prisma.itemReport.count({ where: { item_type: "found", report_date: { gte: since } } }),
    prisma.match.count({ where: { lost: { report_date: { gte: since } } } }),
    prisma.claim.count({ where: { claim_status: "Approved", decision_date: { gte: since } } }),
    prisma.claim.count({ where: { claim_status: "Rejected", decision_date: { gte: since } } }),
    prisma.itemReport.count({ where: { status: "Claimed" } }),
    prisma.activityLog.findMany({
      orderBy: { action_date: "desc" },
      take: 100,
      include: { user: { select: { full_name: true } } },
    }),
  ]);
  const pending = await prisma.claim.count({ where: { claim_status: { in: ["Pending", "Pending Info"] } } });

  const summary = [
    ["Lost reports (7 days)", lost],
    ["Found reports (7 days)", found],
    ["Matches created", matches],
    ["Claims approved", approved],
    ["Claims rejected", rejected],
    ["Claims still open", pending],
    ["Items claimed (all time)", claimedItems],
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl">Activity logs</h1>
        <div className="flex gap-2 text-sm">
          <a href="/api/admin/export?days=7" className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">Export last 7 days (CSV)</a>
          <a href="/api/admin/export?days=30" className="rounded border bg-white px-3 py-2 hover:bg-gray-50">Last 30 days</a>
        </div>
      </div>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 font-semibold">Weekly summary</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map(([label, value]) => (
            <div key={label as string} className="rounded border p-3">
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-gray-600">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr>
            <th className="p-3">When</th><th className="p-3">User</th><th className="p-3">Action</th><th className="p-3">Item #</th>
          </tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.log_id} className="border-b last:border-0">
                <td className="p-3 whitespace-nowrap">{fmtDateTime(l.action_date)}</td>
                <td className="p-3">{l.user.full_name}</td>
                <td className="p-3">{l.action}</td>
                <td className="p-3">{l.report_id ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
