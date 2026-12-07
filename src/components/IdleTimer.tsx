"use client";
import { useEffect, useState } from "react";

const LIMIT = 15 * 60 * 1000; // NFR-07: 15 minutes of inactivity
const WARN = 60 * 1000; // warn one minute before
const REFRESH_EVERY = 60 * 1000;

export default function IdleTimer() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    let warnTimer: ReturnType<typeof setTimeout>;
    let tick: ReturnType<typeof setInterval> | undefined;
    let deadline = Date.now() + LIMIT;
    let lastRefresh = Date.now();

    async function expire() {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login?expired=1";
    }

    function startWarning() {
      const update = () => {
        const left = Math.ceil((deadline - Date.now()) / 1000);
        if (left <= 0) {
          clearInterval(tick);
          expire();
        } else setSecondsLeft(left);
      };
      update();
      tick = setInterval(update, 1000);
    }

    function activity() {
      deadline = Date.now() + LIMIT;
      clearTimeout(warnTimer);
      clearInterval(tick);
      setSecondsLeft(null);
      warnTimer = setTimeout(startWarning, LIMIT - WARN);

      if (Date.now() - lastRefresh > REFRESH_EVERY) {
        lastRefresh = Date.now();
        fetch("/api/auth/refresh", { method: "POST" }).then((r) => {
          if (r.status === 401) window.location.href = "/login?expired=1";
        });
      }
    }

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, activity, { passive: true }));
    activity();

    return () => {
      clearTimeout(warnTimer);
      clearInterval(tick);
      events.forEach((e) => window.removeEventListener(e, activity));
    };
  }, []);

  if (secondsLeft === null) return null;

  return (
    <div role="alert" className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[min(92vw,28rem)] items-center justify-between gap-3 rounded-lg bg-yellow-100 px-4 py-3 text-sm text-yellow-900 shadow-lg">
      <span>You will be logged out in {secondsLeft}s because you have been inactive.</span>
      <button className="whitespace-nowrap rounded-lg bg-yellow-900 px-3 py-1.5 text-white">Stay logged in</button>
    </div>
  );
}
