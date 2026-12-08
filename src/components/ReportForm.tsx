"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageInput from "@/components/ImageInput";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/Toast";
import { CATEGORIES } from "@/lib/constants";
import { LIMITS, reportError } from "@/lib/validate";
import { send } from "@/lib/client";

type Initial = {
  report_id?: number;
  item_type?: string;
  item_name?: string;
  description?: string;
  category?: string;
  color?: string | null;
  brand?: string | null;
  location?: string;
  date_lost_found?: string; // yyyy-mm-dd
};

const input = "w-full p-2.5";
const label = "mb-1 block text-sm font-medium";

export default function ReportForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const toast = useToast();
  const editing = !!initial?.report_id;
  const today = new Date().toISOString().slice(0, 10);
  const yearAgo = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    item_type: initial?.item_type ?? "lost",
    item_name: initial?.item_name ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? CATEGORIES[0],
    color: initial?.color ?? "",
    brand: initial?.brand ?? "",
    location: initial?.location ?? "",
    date_lost_found: initial?.date_lost_found ?? today,
  });
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const set = (k: string, v: string) => setForm({ ...form, [k]: v });
  const isLost = form.item_type === "lost";

  function review(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const problem = reportError(form);
    if (problem) return setError(problem);
    if (editing) save();
    else setConfirm(true); // ask before creating a new report
  }

  async function save() {
    setLoading(true);
    const { ok, data } = editing
      ? await send(`/api/reports/${initial!.report_id}`, "PATCH", form)
      : await send("/api/reports", "POST", { ...form, photo_reference: photo });
    setLoading(false);
    setConfirm(false);
    if (!ok) return setError((data.error as string) || "Something went wrong.");

    if (editing) {
      toast("Changes saved.");
      router.push(`/my-reports/${initial!.report_id}`);
    } else {
      router.push(`/report/done?id=${data.report_id}&matches=${data.matches}&type=${form.item_type}`);
    }
    router.refresh();
  }

  return (
    <>
      <form onSubmit={review} noValidate className="space-y-5 rounded-lg bg-white p-6 shadow">
        {error && <p role="alert" className="rounded bg-red-100 p-3 text-sm text-red-700">{error}</p>}

        {!editing && (
          <div role="radiogroup" aria-label="Report type" className="grid grid-cols-2 gap-3">
            {[
              { v: "lost", t: "I lost something" },
              { v: "found", t: "I found something" },
            ].map((o) => (
              <label key={o.v} className={`cursor-pointer rounded-lg border-2 p-3 text-center font-medium ${form.item_type === o.v ? (o.v === "lost" ? "border-[#b3392f] bg-red-50 text-[#b3392f]" : "border-blue-600 bg-blue-50 text-blue-700") : "border-gray-200 hover:border-gray-300"}`}>
                <input type="radio" name="item_type" className="sr-only" checked={form.item_type === o.v} onChange={() => set("item_type", o.v)} />
                {o.t}
              </label>
            ))}
          </div>
        )}

        <div>
          <label htmlFor="item_name" className={label}>Item name</label>
          <input id="item_name" className={input} placeholder="e.g. Black leather wallet" maxLength={LIMITS.itemName} value={form.item_name} onChange={(e) => set("item_name", e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className={label}>Category</label>
            <select id="category" className={input} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="date" className={label}>{isLost ? "Date lost" : "Date found"}</label>
            <input id="date" type="date" min={yearAgo} max={today} className={input} value={form.date_lost_found} onChange={(e) => set("date_lost_found", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="color" className={label}>Color <span className="font-normal text-gray-500">(optional)</span></label>
            <input id="color" className={input} maxLength={LIMITS.small} value={form.color} onChange={(e) => set("color", e.target.value)} />
          </div>
          <div>
            <label htmlFor="brand" className={label}>Brand <span className="font-normal text-gray-500">(optional)</span></label>
            <input id="brand" className={input} maxLength={LIMITS.small} value={form.brand} onChange={(e) => set("brand", e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="location" className={label}>{isLost ? "Where did you lose it?" : "Where did you find it?"}</label>
          <input id="location" className={input} placeholder="e.g. Library, 2nd floor" maxLength={LIMITS.location} value={form.location} onChange={(e) => set("location", e.target.value)} />
          <p className="mt-1 text-xs text-gray-500">
            {isLost ? "The more exact the place, the better the match." : "If you handed it to security or an office, say so in the description."}
          </p>
        </div>

        <div>
          <label htmlFor="description" className={label}>Description</label>
          <textarea id="description" className={input} rows={4} maxLength={LIMITS.description} placeholder="Marks, stickers, contents, damage... the more specific, the better the match." value={form.description} onChange={(e) => set("description", e.target.value)} />
          <p className="mt-1 text-right text-xs text-gray-500">{form.description.length}/{LIMITS.description}</p>
        </div>

        {!editing && <ImageInput label="Photo (optional, but it helps)" onChange={setPhoto} />}

        <button disabled={loading} className="w-full rounded bg-blue-600 p-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Saving..." : editing ? "Save changes" : "Review and submit"}
        </button>
      </form>

      <ConfirmDialog
        open={confirm}
        title={`Submit this ${form.item_type} report?`}
        message={
          isLost
            ? "We will compare it with found items and notify you of possible matches."
            : "It will be visible to other users. The owner has to prove it is theirs and an administrator approves before it is released."
        }
        confirmLabel="Submit report"
        busy={loading}
        onConfirm={save}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}
