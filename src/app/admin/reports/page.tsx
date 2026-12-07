import Link from "next/link";
import { prisma } from "@/lib/db";
import { ITEM_STATUSES } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

export default async function AdminReports({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const where: any = {};
  if (sp.type === "lost" || sp.type === "found") where.item_type = sp.type;
  if (sp.status) where.status = sp.status;
  if (sp.q?.trim()) where.item_name = { contains: sp.q.trim(), mode: "insensitive" };

  const reports = await prisma.itemReport.findMany({
    where,
    orderBy: { report_id: "desc" },
    take: 100,
    select: {
      report_id: true, item_type: true, item_name: true, category: true, location: true,
      report_date: true, status: true, user: { select: { full_name: true } },
    },
  });

  const f = "rounded border p-2";
  return (
    <>
      <h1 className="text-2xl">Reports</h1>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Item name" className={f} />
        <select name="type" defaultValue={sp.type ?? ""} className={f}>
          <option value="">Lost and found</option><option value="lost">Lost</option><option value="found">Found</option>
        </select>
        <select name="status" defaultValue={sp.status ?? ""} className={f}>
          <option value="">All statuses</option>
          {ITEM_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Filter</button>
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr>
            <th className="p-3">#</th><th className="p-3">Type</th><th className="p-3">Item</th><th className="p-3">Reporter</th><th className="p-3">Location</th><th className="p-3">Reported</th><th className="p-3">Status</th>
          </tr></thead>
          <tbody>
            {reports.map((r: any) => (
              <tr key={r.report_id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="p-3">{r.report_id}</td>
                <td className="p-3 capitalize">{r.item_type}</td>
                <td className="p-3"><Link href={`/admin/reports/${r.report_id}`} className="text-blue-600 underline">{r.item_name}</Link></td>
                <td className="p-3">{r.user.full_name}</td>
                <td className="p-3">{r.location}</td>
                <td className="p-3">{fmtDate(r.report_date)}</td>
                <td className="p-3"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
            {reports.length === 0 && <tr><td colSpan={7} className="p-4 text-gray-600">No reports found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
