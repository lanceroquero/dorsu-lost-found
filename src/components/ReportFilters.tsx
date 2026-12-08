"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ITEM_STATUSES, statusLabel } from "@/lib/constants";

type Props = {
  q: string;
  type: string;
  status: string;
  count: number;
  children: React.ReactNode; // the results table (rendered on the server)
};

const build = (q: string, type: string, status: string) => {
  const p = new URLSearchParams();
  if (q.trim()) p.set("q", q.trim());
  if (type) p.set("type", type);
  if (status) p.set("status", status);
  const s = p.toString();
  return `/admin/reports${s ? `?${s}` : ""}`;
};

// Filters apply by themselves: typing is debounced, dropdowns apply immediately.
export default function ReportFilters({ q, type, status, count, children }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(q);
  const [t, setT] = useState(type);
  const [s, setS] = useState(status);
  const typing = useRef(false);

  useEffect(() => {
    const next = build(query, t, s);
    if (next === build(q, type, status)) return; // nothing changed
    const id = setTimeout(
      () => {
        typing.current = false;
        startTransition(() => router.replace(next, { scroll: false }));
      },
      typing.current ? 300 : 0
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, t, s]);

  const active = !!(query || t || s);
  const field = "p-2.5";

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <input
            value={query}
            onChange={(e) => {
              typing.current = true;
              setQuery(e.target.value);
            }}
            placeholder="Search item name"
            aria-label="Search item name"
            className={`${field} w-64 pr-9`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              title="Clear search"
              className="absolute inset-y-0 right-1 rounded px-2 text-gray-500 hover:text-gray-900"
            >
              ✕
            </button>
          )}
        </div>

        <select value={t} onChange={(e) => setT(e.target.value)} aria-label="Report type" className={field}>
          <option value="">Lost and found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>

        <select value={s} onChange={(e) => setS(e.target.value)} aria-label="Status" className={field}>
          <option value="">All statuses</option>
          {ITEM_STATUSES.map((x) => (
            <option key={x} value={x}>{statusLabel(x)}</option>
          ))}
        </select>

        {active && (
          <button type="button" onClick={() => { setQuery(""); setT(""); setS(""); }} className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">
            Clear filters
          </button>
        )}

        <span className="ml-auto text-sm text-gray-500" aria-live="polite">
          {pending ? "Updating..." : `${count} report${count === 1 ? "" : "s"}`}
        </span>
      </form>

      <div className={`transition-opacity duration-200 ${pending ? "opacity-50" : ""}`}>{children}</div>
    </>
  );
}
