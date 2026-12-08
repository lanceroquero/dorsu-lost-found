"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toast";
import { send } from "@/lib/client";
import { ITEM_STATUSES, statusLabel } from "@/lib/constants";

export function StatusSelect({ reportId, current }: { reportId: number; current: string }) {
  const router = useRouter();
  const toast = useToast();
  const [value, setValue] = useState(current);

  async function save() {
    const { ok, data } = await send(`/api/admin/reports/${reportId}`, "PATCH", { status: value });
    if (!ok) return toast((data.error as string) || "Failed.", "error");
    toast(`Status changed to ${statusLabel(value)}.`);
    router.refresh();
  }

  const risky = value === "Claimed" || value === "Archived";
  const btn = "rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-40";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select value={value} onChange={(e) => setValue(e.target.value)} className="p-2.5" aria-label="Item status">
        {ITEM_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
      </select>
      {risky ? (
        <ConfirmButton
          className={btn}
          disabled={value === current}
          title={`Mark this item as ${statusLabel(value).toLowerCase()}?`}
          message={value === "Claimed" ? "Use this only when the item was handed to its owner." : "Archived items disappear from search for users."}
          confirmLabel={`Mark ${statusLabel(value).toLowerCase()}`}
          onConfirm={save}
        >
          Update status
        </ConfirmButton>
      ) : (
        <button onClick={save} disabled={value === current} className={btn}>Update status</button>
      )}
    </div>
  );
}

export function ClaimDecision({ claimId, current }: { claimId: number; current: string }) {
  const router = useRouter();
  const toast = useToast();

  if (current === "Approved") {
    return <p className="text-sm text-green-700">This claim is approved and the item is released.</p>;
  }

  async function decide(decision: string) {
    const { ok, data } = await send(`/api/admin/claims/${claimId}`, "PATCH", { decision });
    if (!ok) return toast((data.error as string) || "Failed.", "error");
    toast(`Claim marked ${decision}.`);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <ConfirmButton
        className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"
        title="Approve this claim?"
        message="The item will be marked Claimed, other open claims on it are rejected, and the claimant is told to collect it. Check the proof against the item first."
        confirmLabel="Approve claim"
        onConfirm={() => decide("Approved")}
      >
        Approve
      </ConfirmButton>
      <ConfirmButton
        className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
        title="Reject this claim?"
        message="The claimant will see the claim as rejected. If no other claims are open, the item becomes available again."
        confirmLabel="Reject claim"
        tone="danger"
        onConfirm={() => decide("Rejected")}
      >
        Reject
      </ConfirmButton>
      <ConfirmButton
        className="rounded-lg border border-orange-400 px-4 py-2 font-medium text-orange-800 hover:bg-orange-50"
        title="Ask for more information?"
        message="The claimant will be asked to add more proof before you decide."
        confirmLabel="Request info"
        onConfirm={() => decide("Pending Info")}
        disabled={current === "Pending Info"}
      >
        Ask for more info
      </ConfirmButton>
    </div>
  );
}

export function UserToggle({ userId, name, status }: { userId: number; name: string; status: string }) {
  const router = useRouter();
  const toast = useToast();
  const suspending = status === "active";

  async function toggle() {
    const { ok, data } = await send(`/api/admin/users/${userId}`, "PATCH", {
      account_status: suspending ? "suspended" : "active",
    });
    if (!ok) return toast((data.error as string) || "Failed.", "error");
    toast(`${name} ${suspending ? "suspended" : "activated"}.`);
    router.refresh();
  }

  return (
    <ConfirmButton
      className={`rounded-lg px-3 py-1 text-sm text-white ${suspending ? "bg-red-600 hover:bg-red-700" : "bg-green-700 hover:bg-green-800"}`}
      title={suspending ? `Suspend ${name}?` : `Activate ${name}?`}
      message={suspending ? "They will not be able to log in until you activate the account again." : "They will be able to log in again."}
      confirmLabel={suspending ? "Suspend" : "Activate"}
      tone={suspending ? "danger" : "primary"}
      onConfirm={toggle}
    >
      {suspending ? "Suspend" : "Activate"}
    </ConfirmButton>
  );
}
