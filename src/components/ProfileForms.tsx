"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PasswordInput from "@/components/PasswordInput";
import PasswordStrength from "@/components/PasswordStrength";
import { useToast } from "@/components/Toast";
import { send } from "@/lib/client";
import { nameError, passwordError, validEmail } from "@/lib/validate";

export default function ProfileForms({ full_name, email }: { full_name: string; email: string }) {
  const router = useRouter();
  const toast = useToast();
  const [p, setP] = useState({ full_name, email });
  const [pErr, setPErr] = useState("");
  const [pw, setPw] = useState({ current_password: "", new_password: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [busy, setBusy] = useState(false);

  const dirty = p.full_name !== full_name || p.email !== email;

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setPErr("");
    const problem = nameError(p.full_name) || (validEmail(p.email.trim().toLowerCase()) ? null : "Enter a valid email address.");
    if (problem) return setPErr(problem);
    setBusy(true);
    const { ok, data } = await send("/api/profile", "PATCH", p);
    setBusy(false);
    if (!ok) return setPErr((data.error as string) || "Failed.");
    toast("Profile updated.");
    router.refresh();
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr("");
    const problem =
      (!pw.current_password ? "Enter your current password." : null) ||
      passwordError(pw.new_password) ||
      (pw.new_password !== pw.confirm ? "The new passwords do not match." : null);
    if (problem) return setPwErr(problem);
    setBusy(true);
    const { ok, data } = await send("/api/profile/password", "POST", {
      current_password: pw.current_password,
      new_password: pw.new_password,
    });
    setBusy(false);
    if (!ok) return setPwErr((data.error as string) || "Failed.");
    toast("Password changed.");
    setPw({ current_password: "", new_password: "", confirm: "" });
  }

  const label = "mb-1 block text-sm font-medium";
  const alert = (m: string) => m && <p role="alert" className="rounded bg-red-100 p-3 text-sm text-red-700">{m}</p>;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={saveProfile} noValidate className="space-y-4 rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold">Your details</h2>
        {alert(pErr)}
        <div>
          <label htmlFor="pname" className={label}>Full name</label>
          <input id="pname" className="w-full p-2.5" maxLength={80} value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="pemail" className={label}>Email</label>
          <input id="pemail" type="email" className="w-full p-2.5" maxLength={120} value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} />
        </div>
        <button disabled={!dirty || busy} className="rounded bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-40">Save changes</button>
      </form>

      <form onSubmit={savePassword} noValidate className="space-y-4 rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold">Change password</h2>
        {alert(pwErr)}
        <div>
          <label htmlFor="cur" className={label}>Current password</label>
          <PasswordInput id="cur" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label htmlFor="new" className={label}>New password</label>
          <PasswordInput id="new" autoComplete="new-password" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
          <PasswordStrength password={pw.new_password} />
        </div>
        <div>
          <label htmlFor="conf" className={label}>Confirm new password</label>
          <PasswordInput id="conf" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
        </div>
        <button disabled={busy} className="rounded bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-40">Change password</button>
      </form>
    </div>
  );
}
