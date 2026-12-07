import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import { ClaimDecision } from "@/components/AdminControls";
import { fmtDate } from "@/lib/format";

export default async function AdminClaimReview({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const c = await prisma.claim.findUnique({
    where: { claim_id: id },
    include: {
      claimant: { select: { full_name: true, email: true, role: true } },
      report: {
        select: {
          report_id: true, item_name: true, description: true, category: true, color: true,
          brand: true, location: true, date_lost_found: true, status: true, photo_reference: true,
        },
      },
    },
  });
  if (!c) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link href="/admin/claims" className="text-sm text-blue-600 underline">← Claims</Link>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl">Claim #{c.claim_id}</h1>
        <StatusBadge status={c.claim_status} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-2 rounded-lg bg-white p-4 shadow">
          <h2 className="font-semibold">Found item on record</h2>
          {c.report.photo_reference && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/reports/${c.report.report_id}/photo`} alt={c.report.item_name} className="max-h-56 rounded border" />
          )}
          <p className="font-medium">{c.report.item_name} <StatusBadge status={c.report.status} /></p>
          <p className="whitespace-pre-wrap text-sm">{c.report.description}</p>
          <p className="text-sm text-gray-600">{c.report.category}{c.report.color ? ` · ${c.report.color}` : ""}{c.report.brand ? ` · ${c.report.brand}` : ""}</p>
          <p className="text-sm text-gray-600">{c.report.location} · found {fmtDate(c.report.date_lost_found)}</p>
          <Link href={`/admin/reports/${c.report.report_id}`} className="text-sm text-blue-600 underline">Open report</Link>
        </section>

        <section className="space-y-2 rounded-lg bg-white p-4 shadow">
          <h2 className="font-semibold">Claimant&apos;s proof</h2>
          <p className="text-sm">{c.claimant.full_name} ({c.claimant.email}, {c.claimant.role})</p>
          <p className="whitespace-pre-wrap">{c.proof_description}</p>
          {c.proof_attachment && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/claims/${id}/photo`} alt="Proof attachment" className="max-h-56 rounded border" />
          )}
          {c.decision_date && <p className="text-sm text-gray-500">Last decision: {fmtDate(c.decision_date)}</p>}
        </section>
      </div>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-2 font-semibold">Decision</h2>
        <ClaimDecision claimId={id} current={c.claim_status} />
        <p className="mt-2 text-xs text-gray-500">Approving marks the item as Claimed and rejects other open claims on it. Verify the proof against the item before approving.</p>
      </section>
    </div>
  );
}
