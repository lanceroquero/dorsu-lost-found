import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import MarkRead from "@/components/MarkRead";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

export default async function NotificationsPage() {
  const user = await requireUser();

  const matches = await prisma.match.findMany({
    where: { lost: { user_id: user.user_id, status: { notIn: ["Claimed", "Archived"] } } },
    orderBy: { match_id: "desc" },
    take: 50,
    include: {
      lost: { select: { report_id: true, item_name: true } },
      found: { select: { report_id: true, item_name: true, location: true, date_lost_found: true } },
    },
  });
  const decided = await prisma.claim.findMany({
    where: { claimant_user_id: user.user_id, decision_date: { not: null } },
    orderBy: { decision_date: "desc" },
    take: 20,
    include: { report: { select: { item_name: true } } },
  });
  const hasUnread = matches.some((m) => m.notification_status === "Sent");

  return (
    <>
      <MarkRead hasUnread={hasUnread} />
      <h1 className="text-2xl">Notifications</h1>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Possible matches for your lost items</h2>
        {matches.length === 0 && <p className="text-sm text-gray-600">No matches yet.</p>}
        {matches.map((m) => (
          <Link key={m.match_id} href={`/items/${m.found.report_id}`} className={`block rounded-lg border p-3 hover:shadow ${m.notification_status === "Sent" ? "border-blue-400 bg-blue-50" : "bg-white"}`}>
            <p className="font-medium">
              A found item may match your lost “{m.lost.item_name}” ({Math.round(m.match_score)}% match)
            </p>
            <p className="text-sm text-gray-600">{m.found.item_name} · {m.found.location} · found {fmtDate(m.found.date_lost_found)}</p>
          </Link>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Claim decisions</h2>
        {decided.length === 0 && <p className="text-sm text-gray-600">No decisions yet.</p>}
        {decided.map((c) => (
          <Link key={c.claim_id} href={`/my-claims/${c.claim_id}`} className="flex items-center justify-between rounded-lg border bg-white p-3 hover:shadow">
            <span>Your claim for “{c.report.item_name}”</span>
            <StatusBadge status={c.claim_status} />
          </Link>
        ))}
      </section>
    </>
  );
}
