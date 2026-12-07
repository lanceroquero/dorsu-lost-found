"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageInput from "@/components/ImageInput";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toast";
import { LIMITS } from "@/lib/validate";
import { send } from "@/lib/client";

// New claim (reportId) or adding more proof to an existing claim (claimId)
export default function ClaimForm({ reportId, claimId }: { reportId?: number; claimId?: number }) {
  const router = useRouter();
  const toast = useToast();
  const [proof, setProof] = useState("");
  const [file, setFile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  function review(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (proof.trim().length < 10) return setError("Describe unique features of the item (at least 10 characters).");
    setConfirm(true);
  }

  async function submit() {
    setLoading(true);
    const { ok, data } = claimId
      ? await send(`/api/claims/${claimId}`, "PATCH", { proof_description: proof, proof_attachment: file })
      : await send("/api/claims", "POST", { report_id: reportId, proof_description: proof, proof_attachment: file });
    setLoading(false);
    setConfirm(false);
    if (!ok) return setError((data.error as string) || "Could not submit.");
    toast(claimId ? "Extra proof sent for review." : "Claim submitted. An administrator will review it.");
    router.push("/my-claims");
    router.refresh();
  }

  return (
    <>
      <form onSubmit={review} noValidate className="space-y-3 rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold">{claimId ? "Add more proof" : "Is this yours? Submit a claim"}</h2>
        <p className="text-sm text-gray-600">
          Describe details only the owner would know (contents, marks, serial number, lock screen). An administrator verifies this before the item is released.
        </p>
        {error && <p role="alert" className="rounded bg-red-100 p-3 text-sm text-red-700">{error}</p>}
        <div>
          <textarea className="w-full p-2.5" rows={4} maxLength={LIMITS.proof} value={proof} onChange={(e) => setProof(e.target.value)} placeholder="Unique identifying features..." aria-label="Proof of ownership" />
          <p className="mt-1 text-right text-xs text-gray-500">{proof.length}/{LIMITS.proof}</p>
        </div>
        <ImageInput label="Supporting photo (receipt, a photo of you with the item...)" onChange={setFile} />
        <button disabled={loading} className="rounded bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {claimId ? "Send extra proof" : "Review and submit"}
        </button>
      </form>

      <ConfirmDialog
        open={confirm}
        title={claimId ? "Send this extra proof?" : "Submit this claim?"}
        message="Only claim items that are really yours. False claims can lead to your account being suspended."
        confirmLabel={claimId ? "Send proof" : "Submit claim"}
        busy={loading}
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}
