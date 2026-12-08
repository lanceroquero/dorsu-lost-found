import Link from "next/link";
import { prisma } from "@/lib/db";
import ReportFilters from "@/components/ReportFilters";
import ClickRow from "@/components/ClickRow";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";
import { Prisma } from "@prisma/client";

export default async function AdminReports({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const type = sp.type === "lost" || sp.type === "found" ? sp.type : "";
  const status = sp.status ?? "";

  const where: Prisma.ItemReportWhereInput = {};
  if (type) where.item_type = type;
  if (status) where.status = status;
  if (q) where.item_name = { contains: q, mode: "insensitive" };

  const reports = await prisma.itemReport.findMany({
    where,
    orderBy: { report_id: "desc" },
    take: 100,
    select: {
      report_id: true, item_type: true, item_name: true, category: true, location: true,
      report_date: true, status: true, user: { select: { full_name: true } },
    },
  });

  return (
    <>
      <h1 className="text-2xl">Reports</h1>

      <ReportFilters q={q} type={type} status={status} count={reports.length}>
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50"><tr>
              <th className="p-3">#</th><th className="p-3">Type</th><th className="p-3">Item</th><th className="p-3">Reporter</th><th className="p-3">Location</th><th className="p-3">Reported</th><th className="p-3">Status</th><th className="w-8" />
            </tr></thead>
            <tbody>
              {reports.map((r) => (
                <ClickRow key={r.report_id} href={`/admin/reports/${r.report_id}`}>
                  <td className="p-3">{r.report_id}</td>
                  <td className="p-3 capitalize">{r.item_type}</td>
                  <td className="p-3"><Link href={`/admin/reports/${r.report_id}`} className="text-blue-600 underline">{r.item_name}</Link></td>
                  <td className="p-3">{r.user.full_name}</td>
                  <td className="p-3">{r.location}</td>
                  <td className="p-3">{fmtDate(r.report_date)}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                </ClickRow>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={8} className="p-6 text-center text-gray-600">No reports match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </ReportFilters>
    </>
  );
}
