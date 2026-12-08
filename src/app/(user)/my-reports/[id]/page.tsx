import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import ReportActions from "@/components/ReportActions";
import { OPEN_STATUSES, statusLabel } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import PhotoZoom from "@/components/PhotoZoom";

const NEXT: Record<string, Record<string, string>> = {
  lost: {
    Reported: "We are watching for found items that match. You will get a notification as soon as one is turned in.",
    "Under Review": "An administrator is looking at this report.",
    "Claim Pending": "Someone is claiming an item linked to this report. An administrator is reviewing it.",
    Claimed: "This item has been returned to you. Glad it worked out!",
    Archived: "This report is closed and no longer appears in search.",
  },
  found: {
    Reported: "Waiting for the owner. Nobody receives the item until an administrator verifies ownership.",
    "Under Review": "An administrator is looking at this report.",
    "Claim Pending": "Someone has claimed this item. An administrator is checking their proof.",
    Claimed: "This item was returned to its owner. Thank you for turning it in!",
    Archived: "This report is closed and no longer appears in search.",
  },
};

export default async function MyReportDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const r = await prisma.itemReport.findUnique({ where: { report_id: id } });
  if (!r || r.user_id !== user.user_id) notFound();

  const matches = r.item_type === "lost"
    ? await prisma.match.findMany({
        where: { lost_report_id: id },
        orderBy: { match_score: "desc" },
        include: { found: { select: { report_id: true, item_name: true, location: true, date_lost_found: true, status: true } } },
      })
    : [];
  const claims = r.item_type === "found"
    ? await prisma.claim.findMany({ where: { report_id: id }, include: { claimant: { select: { full_name: true } } } })
    : [];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/my-reports" className="text-sm text-blue-600 underline">← My reports</Link>
      <div className="space-y-3 rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl">{r.item_name}</h1>
          <StatusBadge status={r.status} />
        </div>
        <p className="text-xs font-semibold uppercase text-gray-500">{r.item_type} report #{r.report_id}</p>
        {r.photo_reference && (
          <PhotoZoom src={`/api/reports/${id}/photo`} alt={r.item_name} className="max-h-72" />
        )}
        <p className="whitespace-pre-wrap">{r.description}</p>
        <p className="text-sm text-gray-600">{r.category}{r.color ? ` · ${r.color}` : ""}{r.brand ? ` · ${r.brand}` : ""}</p>
        <p className="text-sm text-gray-600">{r.location} · {fmtDate(r.date_lost_found)}</p>
        <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
          <span className="font-medium">What happens next: </span>
          {NEXT[r.item_type]?.[r.status] ?? "An administrator will update this report."}
        </p>
        {OPEN_STATUSES.includes(r.status) ? (
          <ReportActions reportId={id} />
        ) : (
          <p className="text-xs text-gray-500">
            You can no longer edit or cancel this report because it is {statusLabel(r.status).toLowerCase()}.
          </p>
        )}
      </div>

      {r.item_type === "lost" && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Possible matches</h2>
          {matches.length === 0 ? (
            <p className="text-sm text-gray-600">No matches yet. We will notify you when a matching found item is reported.</p>
          ) : matches.map((m) => (
            <Link key={m.match_id} href={`/items/${m.found.report_id}`} className="flex items-center justify-between rounded-lg border bg-white p-3 hover:shadow">
              <div>
                <p className="font-medium">{m.found.item_name}</p>
                <p className="text-sm text-gray-600">{m.found.location} · found {fmtDate(m.found.date_lost_found)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{Math.round(m.match_score)}%</p>
                <StatusBadge status={m.found.status} />
              </div>
            </Link>
          ))}
        </section>
      )}

      {r.item_type === "found" && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Claims on this item</h2>
          {claims.length === 0 ? (
            <p className="text-sm text-gray-600">No one has claimed this item yet.</p>
          ) : claims.map((c) => (
            <div key={c.claim_id} className="flex items-center justify-between rounded-lg border bg-white p-3">
              <span>{c.claimant.full_name}</span>
              <StatusBadge status={c.claim_status} />
            </div>
          ))}
          <p className="text-xs text-gray-500">An administrator reviews all claims before an item is released.</p>
        </section>
      )}
    </div>
  );
}
