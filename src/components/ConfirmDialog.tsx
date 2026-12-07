"use client";
import { useEffect, useRef, useState } from "react";

type Tone = "primary" | "danger";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: Tone;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Native <dialog>: gives us focus trapping, Esc to close and a backdrop for free
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const confirmColor = tone === "danger" ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700";

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel();
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-lg p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="space-y-3 p-5">
        <h2 id="confirm-title" className="text-lg font-semibold">{title}</h2>
        <div className="text-sm leading-relaxed text-gray-600">{message}</div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} disabled={busy} className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:opacity-50">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} autoFocus className={`rounded-lg px-4 py-2 font-medium text-white disabled:opacity-60 ${confirmColor}`}>
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** A button that asks "are you sure?" before running onConfirm */
export function ConfirmButton({
  children,
  className,
  disabled,
  title,
  message,
  confirmLabel,
  tone,
  onConfirm,
}: {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  tone?: Tone;
  onConfirm: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => setOpen(true)}>
        {children}
      </button>
      <ConfirmDialog open={open} title={title} message={message} confirmLabel={confirmLabel} tone={tone} busy={busy} onConfirm={go} onCancel={() => setOpen(false)} />
    </>
  );
}
