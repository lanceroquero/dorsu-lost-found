import Link from "next/link";
import { prisma } from "@/lib/db";
import { MATCH_THRESHOLD } from "@/lib/matching";
import StatusBadge from "@/components/StatusBadge";

export default async function AdminMatches() {
  const matches = await prisma.match.findMany({
    orderBy: { match_id: "desc" },
    take: 100,
    include: {
      lost: { select: { report_id: true, item_name: true, status: true, user: { select: { full_name: true } } } },
      found: { select: { report_id: true, item_name: true, status: true } },
    },
  });

  return (
    <>
      <h1 className="text-2xl">Automatic matches</h1>
      <p className="text-sm text-gray-600">
        Matching is automatic (category, location, date and description; threshold {MATCH_THRESHOLD}%). The owner of the lost report is notified. This page is view-only.
      </p>
      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr>
            <th className="p-3">#</th><th className="p-3">Lost item</th><th className="p-3">Owner notified</th><th className="p-3">Found item</th><th className="p-3">Score</th><th className="p-3">Match</th><th className="p-3">Notification</th>
          </tr></thead>
          <tbody>
            {matches.map((m: any) => (
              <tr key={m.match_id} className="border-b last:border-0">
                <td className="p-3">{m.match_id}</td>
                <td className="p-3"><Link href={`/admin/reports/${m.lost.report_id}`} className="text-blue-600 underline">{m.lost.item_name}</Link></td>
                <td className="p-3">{m.lost.user.full_name}</td>
                <td className="p-3"><Link href={`/admin/reports/${m.found.report_id}`} className="text-blue-600 underline">{m.found.item_name}</Link></td>
                <td className="p-3 font-semibold">{Math.round(m.match_score)}%</td>
                <td className="p-3">{m.match_status}</td>
                <td className="p-3">{m.notification_status}</td>
              </tr>
            ))}
            {matches.length === 0 && <tr><td colSpan={7} className="p-4 text-gray-600">No matches yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
