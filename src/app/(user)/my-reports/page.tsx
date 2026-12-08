import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import ClickRow from "@/components/ClickRow";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

export default async function MyReportsPage() {
  const user = await requireUser();
  const reports = await prisma.itemReport.findMany({
    where: { user_id: user.user_id },
    orderBy: { report_date: "desc" },
    select: { report_id: true, item_type: true, item_name: true, category: true, location: true, report_date: true, status: true },
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">My reports</h1>
        <Link href="/report" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">New report</Link>
      </div>
      {reports.length === 0 ? (
        <p className="text-gray-600">You have not submitted any reports yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50"><tr>
              <th className="p-3">#</th><th className="p-3">Type</th><th className="p-3">Item</th><th className="p-3">Location</th><th className="p-3">Reported</th><th className="p-3">Status</th><th className="w-8" />
            </tr></thead>
            <tbody>
              {reports.map((r) => (
                <ClickRow key={r.report_id} href={`/my-reports/${r.report_id}`}>
                  <td className="p-3">{r.report_id}</td>
                  <td className="p-3 capitalize">{r.item_type}</td>
                  <td className="p-3"><Link href={`/my-reports/${r.report_id}`} className="text-blue-600 underline">{r.item_name}</Link></td>
                  <td className="p-3">{r.location}</td>
                  <td className="p-3">{fmtDate(r.report_date)}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                </ClickRow>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
