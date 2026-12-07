import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import { StatusSelect } from "@/components/AdminControls";
import { fmtDate, fmtDateTime } from "@/lib/format";

export default async function AdminReportDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const r = await prisma.itemReport.findUnique({
    where: { report_id: id },
    include: {
      user: { select: { full_name: true, email: true, role: true } },
      claims: { include: { claimant: { select: { full_name: true } } }, orderBy: { claim_id: "desc" } },
      logs: { orderBy: { action_date: "desc" }, take: 15, include: { user: { select: { full_name: true } } } },
    },
  });
  if (!r) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/admin/reports" className="text-sm text-blue-600 underline">← Reports</Link>
      <div className="space-y-3 rounded-lg bg-white p-6 shadow">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl">{r.item_name}</h1>
          <StatusBadge status={r.status} />
        </div>
        <p className="text-xs font-semibold uppercase text-gray-500">{r.item_type} report #{r.report_id}</p>
        {r.photo_reference && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/reports/${id}/photo`} alt={r.item_name} className="max-h-72 rounded border" />
        )}
        <p className="whitespace-pre-wrap">{r.description}</p>
        <p className="text-sm text-gray-600">{r.category}{r.color ? ` · ${r.color}` : ""}{r.brand ? ` · ${r.brand}` : ""}</p>
        <p className="text-sm text-gray-600">{r.location} · {fmtDate(r.date_lost_found)} · reported {fmtDate(r.report_date)}</p>
        <p className="text-sm">Reporter: {r.user.full_name} ({r.user.email}, {r.user.role})</p>
        <StatusSelect reportId={id} current={r.status} />
      </div>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-2 font-semibold">Claims</h2>
        {r.claims.length === 0 ? <p className="text-sm text-gray-600">No claims.</p> : r.claims.map((c: any) => (
          <Link key={c.claim_id} href={`/admin/claims/${c.claim_id}`} className="flex items-center justify-between border-b py-2 last:border-0 hover:bg-gray-50">
            <span>Claim #{c.claim_id} by {c.claimant.full_name}</span>
            <StatusBadge status={c.claim_status} />
          </Link>
        ))}
      </section>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-2 font-semibold">History</h2>
        <ul className="divide-y text-sm">
          {r.logs.map((l: any) => (
            <li key={l.log_id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>{l.user.full_name}: {l.action}</span>
              <span className="text-gray-500">{fmtDateTime(l.action_date)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
