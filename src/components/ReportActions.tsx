"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toast";
import { send } from "@/lib/client";

export default function ReportActions({ reportId }: { reportId: number }) {
  const router = useRouter();
  const toast = useToast();

  async function cancel() {
    const { ok, data } = await send(`/api/reports/${reportId}`, "DELETE");
    if (!ok) return toast((data.error as string) || "Could not cancel.", "error");
    toast("Report cancelled.", "info");
    router.push("/my-reports");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link href={`/my-reports/${reportId}/edit`} className="rounded-lg border px-4 py-2 hover:bg-gray-50">Edit</Link>
      <ConfirmButton
        className="rounded-lg border border-red-300 px-4 py-2 text-red-700 hover:bg-red-50"
        title="Cancel this report?"
        message="The report will be archived and removed from search. You cannot undo this."
        confirmLabel="Cancel report"
        tone="danger"
        onConfirm={cancel}
      >
        Cancel report
      </ConfirmButton>
    </div>
  );
}
