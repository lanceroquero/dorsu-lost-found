import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import ClaimForm from "@/components/ClaimForm";
import { fmtDate } from "@/lib/format";

const messages: Record<string, string> = {
  Pending: "Your claim is waiting for administrator review.",
  Approved: "Your claim was approved. Please visit the Lost & Found office with a valid school ID to receive your item.",
  Rejected: "Your claim was rejected because the proof did not match the item.",
  "Pending Info": "The administrator needs more information. Please add more details below.",
};

export default async function ClaimDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const c = await prisma.claim.findUnique({
    where: { claim_id: id },
    include: { report: { select: { report_id: true, item_name: true, location: true, status: true } } },
  });
  if (!c || c.claimant_user_id !== user.user_id) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/my-claims" className="text-sm text-blue-600 underline">← My claims</Link>
      <div className="space-y-3 rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl">Claim #{c.claim_id}</h1>
          <StatusBadge status={c.claim_status} />
        </div>
        <p className="rounded bg-gray-50 p-3 text-sm">{messages[c.claim_status]}</p>
        <p>Item: <Link href={`/items/${c.report.report_id}`} className="text-blue-600 underline">{c.report.item_name}</Link> ({c.report.location})</p>
        <div>
          <p className="text-sm font-medium text-gray-500">Your proof</p>
          <p className="whitespace-pre-wrap">{c.proof_description}</p>
        </div>
        {c.proof_attachment && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/claims/${id}/photo`} alt="Proof" className="max-h-60 rounded border" />
        )}
        {c.decision_date && <p className="text-sm text-gray-500">Decision date: {fmtDate(c.decision_date)}</p>}
      </div>
      {c.claim_status === "Pending Info" && <ClaimForm claimId={id} />}
    </div>
  );
}
