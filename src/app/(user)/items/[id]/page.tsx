import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import ClaimForm from "@/components/ClaimForm";
import { fmtDate } from "@/lib/format";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const item = await prisma.itemReport.findUnique({
    where: { report_id: id },
    select: {
      report_id: true, user_id: true, item_type: true, item_name: true, description: true,
      category: true, color: true, brand: true, location: true, date_lost_found: true,
      report_date: true, status: true, photo_reference: true,
    },
  });
  if (!item || (item.status === "Archived" && item.user_id !== user.user_id && user.role !== "admin")) notFound();

  const isOwner = item.user_id === user.user_id;
  const myOpenClaim = await prisma.claim.findFirst({
    where: { report_id: id, claimant_user_id: user.user_id, claim_status: { in: ["Pending", "Pending Info"] } },
  });
  const canClaim =
    item.item_type === "found" && !isOwner && ["Reported", "Under Review", "Claim Pending"].includes(item.status) && !myOpenClaim;

  const rows: [string, string | null][] = [
    ["Category", item.category],
    ["Color", item.color],
    ["Brand", item.brand],
    [item.item_type === "lost" ? "Where it was lost" : "Found at / stored at", item.location],
    [item.item_type === "lost" ? "Date lost" : "Date found", fmtDate(item.date_lost_found)],
    ["Reported on", fmtDate(item.report_date)],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/search" className="text-sm text-blue-600 underline">← Back to search</Link>
      <div className="space-y-4 rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between gap-2">
          <h1 className="text-2xl">{item.item_name}</h1>
          <div className="text-right">
            <p className={`text-xs font-semibold uppercase ${item.item_type === "lost" ? "text-red-600" : "text-green-600"}`}>{item.item_type}</p>
            <StatusBadge status={item.status} />
          </div>
        </div>
        {item.photo_reference && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/reports/${id}/photo`} alt={item.item_name} className="max-h-72 rounded border" />
        )}
        <p className="whitespace-pre-wrap">{item.description}</p>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-gray-500">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {isOwner && <Link href={`/my-reports/${id}`} className="inline-block rounded border px-4 py-2 hover:bg-gray-50">Manage my report</Link>}
        {myOpenClaim && <p className="rounded bg-yellow-100 p-3 text-sm">You already have a claim for this item. <Link href={`/my-claims/${myOpenClaim.claim_id}`} className="underline">View claim</Link></p>}
        {item.item_type === "lost" && !isOwner && (
          <p className="rounded bg-blue-50 p-3 text-sm">Did you find this item? <Link href="/report" className="underline">Submit a found-item report</Link> and the owner will be notified if it matches.</p>
        )}
      </div>
      {canClaim && <ClaimForm reportId={id} />}
    </div>
  );
}
