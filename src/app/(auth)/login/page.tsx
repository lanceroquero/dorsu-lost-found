"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import FloatingField from "@/components/FloatingField";
import { validEmail } from "@/lib/validate";

const KEY = "dorsu_remembered_email";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem(KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [shaking, setShaking] = useState(false);
  const [expired] = useState(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("expired") === "1"
  );

  const emailOk = validEmail(email.trim().toLowerCase());

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setEmailTouched(true);
    if (!emailOk || !password) {
      setError(!emailOk ? "Enter a valid email address." : "Enter your password.");
      return setShaking(true);
    }

    setState("loading");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setState("idle");
      setError(data.error || "Login failed. Please try again.");
      return setShaking(true);
    }

    try {
      if (remember) localStorage.setItem(KEY, email.trim());
      else localStorage.removeItem(KEY);
    } catch {}

    setState("success");
    setTimeout(() => {
      router.push(data.role === "admin" ? "/admin/dashboard" : "/home");
      router.refresh();
    }, 650);
  }

  return (
    <AuthShell>
      <form
        onSubmit={handleSubmit}
        noValidate
        onAnimationEnd={(e) => e.target === e.currentTarget && setShaking(false)}
        className={`space-y-5 ${shaking ? "anim-shake" : ""}`}
      >
        <div>
          <h2 className="text-3xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-600">Log in to report, search and claim items.</p>
        </div>

        {expired && !error && (
          <p role="status" className="rounded-lg bg-yellow-100 p-3 text-sm text-yellow-900">
            You were logged out after 15 minutes of inactivity. Please log in again.
          </p>
        )}
        {error && <p role="alert" className="anim-rise rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}

        <FloatingField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          onBlur={() => setEmailTouched(true)}
          valid={emailOk}
          error={emailTouched && email.length > 0 && !emailOk && "Enter a valid email address."}
        />
        <FloatingField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#1579E6]" />
          Remember my email on this device
        </label>

        <button
          disabled={state !== "idle"}
          className={`flex w-full items-center justify-center gap-2 rounded-lg p-3 font-medium text-white transition-colors ${state === "success" ? "bg-green-700" : "bg-blue-600 hover:bg-blue-700"} disabled:cursor-default`}
        >
          {state === "loading" && (
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {state === "success" && (
            <svg className="anim-pop h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 10.5l4 4 8-9" />
            </svg>
          )}
          {state === "idle" ? "Log in" : state === "loading" ? "Checking..." : "Welcome back"}
        </button>

        <p className="text-sm text-gray-600">
          New to DOrSU Lost &amp; Found?{" "}
          <Link href="/register" className="font-medium text-blue-600 underline">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
