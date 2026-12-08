import Link from "next/link";
import { prisma } from "@/lib/db";
import { CLAIM_STATUSES, statusLabel } from "@/lib/constants";
import ClickRow from "@/components/ClickRow";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

export default async function AdminClaims({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const claims = await prisma.claim.findMany({
    where: status ? { claim_status: status } : {},
    orderBy: { claim_id: "desc" },
    take: 100,
    select: {
      claim_id: true, claim_status: true, decision_date: true,
      report: { select: { item_name: true } },
      claimant: { select: { full_name: true } },
    },
  });

  return (
    <>
      <h1 className="text-2xl">Claims</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/admin/claims" className={`rounded border px-3 py-1 ${!status ? "bg-blue-600 text-white" : "bg-white"}`}>All</Link>
        {CLAIM_STATUSES.map((s) => (
          <Link key={s} href={`/admin/claims?status=${encodeURIComponent(s)}`} className={`rounded border px-3 py-1 ${status === s ? "bg-blue-600 text-white" : "bg-white"}`}>{statusLabel(s)}</Link>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr>
            <th className="p-3">Claim</th><th className="p-3">Item</th><th className="p-3">Claimant</th><th className="p-3">Decision date</th><th className="p-3">Status</th><th className="w-8" />
          </tr></thead>
          <tbody>
            {claims.map((c) => (
              <ClickRow key={c.claim_id} href={`/admin/claims/${c.claim_id}`}>
                <td className="p-3"><Link href={`/admin/claims/${c.claim_id}`} className="text-blue-600 underline">#{c.claim_id}</Link></td>
                <td className="p-3">{c.report.item_name}</td>
                <td className="p-3">{c.claimant.full_name}</td>
                <td className="p-3">{c.decision_date ? fmtDate(c.decision_date) : "—"}</td>
                <td className="p-3"><StatusBadge status={c.claim_status} /></td>
              </ClickRow>
            ))}
            {claims.length === 0 && <tr><td colSpan={6} className="p-4 text-gray-600">No claims.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
