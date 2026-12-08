import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import ClaimForm from "@/components/ClaimForm";
import { fmtDate } from "@/lib/format";
import { statusLabel } from "@/lib/constants";
import PhotoZoom from "@/components/PhotoZoom";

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

  // Did the system match this found item to one of MY lost reports?
  const myMatch =
    item.item_type === "found" && !isOwner
      ? await prisma.match.findFirst({
          where: { found_report_id: id, lost: { user_id: user.user_id } },
          orderBy: { match_score: "desc" },
          include: { lost: { select: { item_name: true } } },
        })
      : null;
  const unavailable = item.item_type === "found" && !isOwner && !canClaim && !myOpenClaim;

  const rows: [string, string | null][] = [
    ["Category", item.category],
    ["Color", item.color],
    ["Brand", item.brand],
    [item.item_type === "lost" ? "Where it was lost" : "Where it was found", item.location],
    [item.item_type === "lost" ? "Date lost" : "Date found", fmtDate(item.date_lost_found)],
    ["Reported on", fmtDate(item.report_date)],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/search" className="text-sm text-blue-600 underline">← Back to search</Link>
      {myMatch && (
        <p className="anim-rise rounded-lg border border-[#5BAFF9] bg-[#5BAFF9]/10 p-3 text-sm">
          <strong>This may be your item.</strong> The system matched it to your lost &ldquo;{myMatch.lost.item_name}&rdquo; ({Math.round(myMatch.match_score)}% match). If it is yours, submit a claim below.
        </p>
      )}
      <div className="space-y-4 rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between gap-2">
          <h1 className="text-2xl">{item.item_name}</h1>
          <div className="text-right">
            <p className={`text-xs font-semibold uppercase ${item.item_type === "lost" ? "text-red-600" : "text-green-600"}`}>{item.item_type}</p>
            <StatusBadge status={item.status} />
          </div>
        </div>
        {item.photo_reference && (
          <PhotoZoom src={`/api/reports/${id}/photo`} alt={item.item_name} className="max-h-72" />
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
      {unavailable && (
        <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
          This item is <strong>{statusLabel(item.status).toLowerCase()}</strong>, so it cannot be claimed right now.
        </p>
      )}
      {canClaim && (
        <>
          <ol className="grid gap-2 text-sm sm:grid-cols-3">
            {["Describe details only the owner would know", "An administrator checks your proof", "Collect it with your school ID once approved"].map((t, i) => (
              <li key={t} className="flex gap-2 rounded-lg bg-white p-3 shadow">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <ClaimForm reportId={id} />
        </>
      )}
    </div>
  );
}
