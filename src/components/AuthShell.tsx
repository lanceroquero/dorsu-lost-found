"use client";
import { useEffect, useRef, useState } from "react";

function CountUp({ to, delay = 1900, duration = 900 }: { to: number; delay?: number; duration?: number }) {
  const [n, setN] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? to
      : 0
  );
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [to, delay, duration]);
  return <>{n}</>;
}

function Brand({ className = "" }: { className?: string }) {
  return (
    <p className={`font-semibold tracking-tight ${className}`}>
      DOrSU <span className="text-[#5BAFF9]">Lost &amp; Found</span>
    </p>
  );
}

export default function AuthShell({
  children,
  headline = "Lost it on campus? Check here first.",
  body = "Report what you lost or found at Davao Oriental State University. Reports are matched automatically, and an administrator verifies ownership before any item is released.",
}: {
  children: React.ReactNode;
  headline?: string;
  body?: string;
}) {
  const panel = useRef<HTMLElement>(null);

  function move(e: React.PointerEvent) {
    const el = panel.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty("--px", `${(x * -22).toFixed(1)}px`);
    el.style.setProperty("--py", `${(y * -22).toFixed(1)}px`);
  }
  function leave() {
    const el = panel.current;
    if (!el) return;
    ["--rx", "--ry", "--px", "--py"].forEach((v) => el.style.removeProperty(v));
  }

  return (
    <main className="flex min-h-screen flex-col lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* compact brand bar on phones */}
      <header className="bg-[#0A1F44] px-5 py-3.5 text-white lg:hidden">
        <Brand />
      </header>

      <section
        ref={panel}
        onPointerMove={move}
        onPointerLeave={leave}
        className="relative hidden flex-col justify-between overflow-hidden bg-[#0A1F44] p-14 text-white lg:flex"
      >
        <svg aria-hidden className="parallax pointer-events-none absolute -right-24 -top-10 h-[520px] w-[520px] text-white/[0.07]" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M40 20h90l40 40v120H40z" />
          <circle cx="145" cy="45" r="9" />
        </svg>

        <Brand className="relative text-lg" />

        <div className="relative max-w-md space-y-4">
          <h1 className="text-5xl font-bold leading-tight">{headline}</h1>
          <p className="text-base leading-relaxed text-white/80">{body}</p>
        </div>

        {/* A lost report and a found report meet, and the system scores the match */}
        <div className="tilt relative mx-auto w-full max-w-sm select-none" aria-hidden>
          <div className="tag-card anim-from-left w-[88%] rounded-lg border-t-4 border-t-[#E5604F] bg-white p-3.5 pr-8 text-[#0A1F44] shadow-xl" style={{ animationDelay: "0.4s" }}>
            <p className="text-xs font-medium text-[#b3392f]">Lost</p>
            <p className="font-semibold">Black leather wallet</p>
            <p className="text-sm text-gray-600">Library, 2nd floor · Mar 3</p>
          </div>

          <svg className="mx-auto my-1 h-9 w-6 text-[#5BAFF9]" viewBox="0 0 24 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path className="anim-draw" pathLength={100} d="M12 2v32" style={{ animationDelay: "1.5s" }} />
          </svg>

          <div className="tag-card anim-from-right ml-auto w-[88%] rounded-lg border-t-4 border-t-[#5BAFF9] bg-white p-3.5 pr-8 text-[#0A1F44] shadow-xl" style={{ animationDelay: "0.9s" }}>
            <p className="text-xs font-medium text-[#1579E6]">Found</p>
            <p className="font-semibold">Black wallet</p>
            <p className="text-sm text-gray-600">Library, 2nd floor · Mar 4</p>
          </div>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="anim-pop block whitespace-nowrap rounded-full bg-[#5BAFF9] px-3.5 py-1.5 text-sm font-bold text-[#0A1F44] shadow-lg" style={{ animationDelay: "1.9s" }}>
              <CountUp to={92} />% match
            </span>
          </div>
        </div>

        <p className="relative text-sm text-white/60">ITP 133 · Systems Integration and Architecture</p>
      </section>

      <section className="flex flex-1 items-center justify-center p-6 lg:p-14">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </main>
  );
}
