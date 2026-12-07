import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import ReportForm from "@/components/ReportForm";
import { OPEN_STATUSES } from "@/lib/constants";
import { toInputDate } from "@/lib/format";

export default async function EditReport({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const r = await prisma.itemReport.findUnique({ where: { report_id: id } });
  if (!r || r.user_id !== user.user_id) notFound();
  if (!OPEN_STATUSES.includes(r.status)) redirect(`/my-reports/${id}`);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl">Edit report #{id}</h1>
      <ReportForm
        initial={{
          report_id: r.report_id,
          item_type: r.item_type,
          item_name: r.item_name,
          description: r.description,
          category: r.category,
          color: r.color,
          brand: r.brand,
          location: r.location,
          date_lost_found: toInputDate(r.date_lost_found),
        }}
      />
    </div>
  );
}
