import Link from "next/link";
import AnimatedNumber from "@/components/AnimatedNumber";
import { prisma } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";

export default async function AdminDashboard() {
  const [lost, found, open, pendingClaims, claimed, matches, users, logs] = await Promise.all([
    prisma.itemReport.count({ where: { item_type: "lost" } }),
    prisma.itemReport.count({ where: { item_type: "found" } }),
    prisma.itemReport.count({ where: { status: { in: ["Reported", "Under Review", "Claim Pending"] } } }),
    prisma.claim.count({ where: { claim_status: { in: ["Pending", "Pending Info"] } } }),
    prisma.itemReport.count({ where: { status: "Claimed" } }),
    prisma.match.count(),
    prisma.user.count(),
    prisma.activityLog.findMany({ orderBy: { action_date: "desc" }, take: 8, include: { user: { select: { full_name: true } } } }),
  ]);

  const cards = [
    { label: "Lost reports", value: lost, href: "/admin/reports?type=lost" },
    { label: "Found reports", value: found, href: "/admin/reports?type=found" },
    { label: "Open items", value: open, href: "/admin/reports" },
    { label: "Claims to review", value: pendingClaims, href: "/admin/claims?status=Pending" },
    { label: "Items claimed", value: claimed, href: "/admin/reports?status=Claimed" },
    { label: "Automatic matches", value: matches, href: "/admin/matches" },
    { label: "Users", value: users, href: "/admin/users" },
  ];

  return (
    <>
      <h1 className="text-2xl">Admin dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group rounded-lg border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md">
            <p className="text-3xl font-bold"><AnimatedNumber value={c.value} /></p>
            <p className="flex items-center justify-between text-sm text-gray-600">{c.label} <span aria-hidden className="text-gray-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-blue-600">›</span></p>
          </Link>
        ))}
      </div>

      <section className="rounded-lg bg-white p-4 shadow">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Recent activity</h2>
          <Link href="/admin/logs" className="text-sm text-blue-600 underline">All logs &amp; weekly summary</Link>
        </div>
        <ul className="divide-y text-sm">
          {logs.map((l) => (
            <li key={l.log_id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>{l.user.full_name}: {l.action}{l.report_id ? ` (item #${l.report_id})` : ""}</span>
              <span className="text-gray-500">{fmtDateTime(l.action_date)}</span>
            </li>
          ))}
          {logs.length === 0 && <li className="py-2 text-gray-600">No activity yet.</li>}
        </ul>
      </section>
    </>
  );
}
