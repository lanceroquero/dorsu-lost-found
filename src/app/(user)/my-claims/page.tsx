import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import ClickRow from "@/components/ClickRow";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

export default async function MyClaimsPage() {
  const user = await requireUser();
  const claims = await prisma.claim.findMany({
    where: { claimant_user_id: user.user_id },
    orderBy: { claim_id: "desc" },
    select: {
      claim_id: true, claim_status: true, decision_date: true,
      report: { select: { report_id: true, item_name: true, location: true } },
    },
  });

  return (
    <>
      <h1 className="text-2xl">My claims</h1>
      {claims.length === 0 ? (
        <p className="text-gray-600">You have not submitted any claims. Find your item through <Link href="/search" className="text-blue-600 underline">Search</Link>.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50"><tr>
              <th className="p-3">Claim</th><th className="p-3">Item</th><th className="p-3">Decision date</th><th className="p-3">Status</th><th className="w-8" />
            </tr></thead>
            <tbody>
              {claims.map((c) => (
                <ClickRow key={c.claim_id} href={`/my-claims/${c.claim_id}`}>
                  <td className="p-3"><Link href={`/my-claims/${c.claim_id}`} className="text-blue-600 underline">#{c.claim_id}</Link></td>
                  <td className="p-3">{c.report.item_name} <span className="text-gray-500">({c.report.location})</span></td>
                  <td className="p-3">{c.decision_date ? fmtDate(c.decision_date) : "—"}</td>
                  <td className="p-3"><StatusBadge status={c.claim_status} /></td>
                </ClickRow>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
