"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import FloatingField from "@/components/FloatingField";
import PasswordStrength from "@/components/PasswordStrength";
import { nameError, passwordError, validEmail } from "@/lib/validate";

const icon = "h-6 w-6";
const ROLES = [
  {
    value: "student",
    title: "Student",
    text: "Currently enrolled at DOrSU",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />
      </svg>
    ),
  },
  {
    value: "faculty",
    title: "Faculty",
    text: "Teaching staff and instructors",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M12 16v4M8 20h8" />
      </svg>
    ),
  },
  {
    value: "staff",
    title: "Staff",
    text: "Non-teaching personnel",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="10" r="2.5" /><path d="M8 17c.8-2 2.2-3 4-3s3.2 1 4 3" />
      </svg>
    ),
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState("student");
  const [f, setF] = useState({ full_name: "", email: "", password: "", confirm: "", agree: false });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [shaking, setShaking] = useState(false);

  const set = (k: string, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors = {
    full_name: nameError(f.full_name),
    email: validEmail(f.email.trim().toLowerCase()) ? null : "Enter a valid email address.",
    password: passwordError(f.password),
    confirm: f.confirm === f.password ? null : "Passwords do not match.",
    agree: f.agree ? null : "Please confirm to continue.",
  };
  const show = (k: keyof typeof errors) => (touched[k] && errors[k]) || null;
  const firstName = f.full_name.trim().split(" ")[0];

  // After success, show a short welcome and go to Home
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      router.push("/home");
      router.refresh();
    }, 1600);
    return () => clearTimeout(t);
  }, [done, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    setTouched({ full_name: true, email: true, password: true, confirm: true, agree: true });
    if (Object.values(errors).some(Boolean)) return setShaking(true);

    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: f.full_name, email: f.email, password: f.password, role }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setServerError(data.error || "Could not create your account. Please try again.");
      return setShaking(true);
    }
    setDone(true);
  }

  if (done) {
    return (
      <AuthShell headline="You're in." body="Your account is ready. Next, report something you lost or found, or browse what has already been turned in.">
        <div className="anim-step space-y-4 text-center" role="status">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700">
            <svg className="anim-pop h-8 w-8" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 10.5l4 4 8-9" />
            </svg>
          </span>
          <h2 className="text-3xl font-bold">Welcome, {firstName}</h2>
          <p className="text-gray-600">Taking you to your home page...</p>
          <button onClick={() => router.push("/home")} className="rounded-lg border px-4 py-2 hover:bg-gray-50">Go now</button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      headline="Join in under a minute."
      body="Make an account to report what you lost or found, get matched automatically, and follow your claims in one place."
    >
      {/* progress */}
      <ol className="mb-6 flex items-center gap-3 text-sm" aria-label="Progress">
        {["Your role", "Your account"].map((t, i) => {
          const n = i + 1;
          const active = step === n;
          const complete = step > n;
          return (
            <li key={t} className="flex flex-1 items-center gap-2">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${complete ? "bg-blue-600 text-white" : active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                {complete ? "✓" : n}
              </span>
              <span className={active || complete ? "font-medium" : "text-gray-500"}>{t}</span>
              {i === 0 && <span className={`h-0.5 flex-1 rounded transition-colors ${step === 2 ? "bg-blue-600" : "bg-gray-200"}`} />}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div key="s1" className="anim-step space-y-5">
          <div>
            <h2 className="text-3xl font-bold">Who are you?</h2>
            <p className="mt-1 text-sm text-gray-600">This helps the administrator know who is reporting.</p>
          </div>

          <div role="radiogroup" aria-label="Role" className="space-y-2.5">
            {ROLES.map((r) => {
              const on = role === r.value;
              return (
                <label
                  key={r.value}
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#5BAFF9] ${on ? "-translate-y-0.5 border-blue-600 bg-blue-50 shadow-md" : "border-gray-200 bg-white hover:border-gray-300"}`}
                >
                  <input type="radio" name="role" value={r.value} checked={on} onChange={() => setRole(r.value)} className="sr-only" />
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg transition-colors ${on ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>{r.svg}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{r.title}</span>
                    <span className="block text-sm text-gray-600">{r.text}</span>
                  </span>
                  <span className={`grid h-5 w-5 place-items-center rounded-full border-2 transition-colors ${on ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}>
                    {on && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </label>
              );
            })}
          </div>

          <button autoFocus onClick={() => setStep(2)} className="w-full rounded-lg bg-blue-600 p-3 font-medium text-white hover:bg-blue-700">
            Continue as {ROLES.find((r) => r.value === role)!.title.toLowerCase()}
          </button>
          <p className="text-sm text-gray-600">
            Already registered? <Link href="/login" className="font-medium text-blue-600 underline">Log in</Link>
          </p>
        </div>
      )}

      {step === 2 && (
        <div key="s2" className="anim-step">
        <form
          onSubmit={submit}
          noValidate
          onAnimationEnd={(e) => e.target === e.currentTarget && setShaking(false)}
          className={`space-y-4 ${shaking ? "anim-shake" : ""}`}
        >
          <div>
            <h2 className="text-3xl font-bold">{errors.full_name || !touched.full_name ? "Create your account" : `Almost there, ${firstName}.`}</h2>
            <p className="mt-1 text-sm text-gray-600">
              Registering as a <strong>{role}</strong>.{" "}
              <button type="button" onClick={() => setStep(1)} className="text-blue-600 underline">Change</button>
            </p>
          </div>

          {serverError && <p role="alert" className="anim-rise rounded-lg bg-red-100 p-3 text-sm text-red-700">{serverError}</p>}

          <FloatingField id="name" label="Full name" autoComplete="name" autoFocus maxLength={80} value={f.full_name} onChange={(v) => set("full_name", v)} onBlur={() => touch("full_name")} valid={!errors.full_name} error={show("full_name")} />
          <FloatingField id="email" label="Email" type="email" autoComplete="email" maxLength={120} value={f.email} onChange={(v) => set("email", v)} onBlur={() => touch("email")} valid={!errors.email} error={show("email")} />

          <div className="space-y-2">
            <FloatingField id="password" label="Password" type="password" autoComplete="new-password" value={f.password} onChange={(v) => set("password", v)} onBlur={() => touch("password")} error={f.password.length >= 8 && show("password")} />
            {f.password && <PasswordStrength password={f.password} />}
          </div>

          <div>
            <FloatingField id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={f.confirm} onChange={(v) => set("confirm", v)} onBlur={() => touch("confirm")} error={show("confirm")} />
            {f.confirm && !errors.confirm && <p className="anim-rise mt-1 text-sm text-green-700">✓ Passwords match</p>}
          </div>

          <div className="space-y-1">
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} onBlur={() => touch("agree")} className="mt-1 h-4 w-4 accent-[#1579E6]" />
              <span>I will only report and claim genuine items, and I understand an administrator verifies ownership before anything is released.</span>
            </label>
            {show("agree") && <p className="anim-rise text-sm text-red-600">{show("agree")}</p>}
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="rounded-lg border px-4 py-3 hover:bg-gray-50">Back</button>
            <button disabled={loading} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 p-3 font-medium text-white hover:bg-blue-700 disabled:opacity-70">
              {loading && (
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              )}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </div>
        </form>
        </div>
      )}
    </AuthShell>
  );
}
