import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { reportsWithPhoto } from "@/lib/photos";
import { CATEGORIES } from "@/lib/constants";
import ItemCard from "@/components/ItemCard";
import { Prisma } from "@prisma/client";

type SP = { page?: string; q?: string; type?: string; category?: string; location?: string; from?: string; to?: string };

const TABS = [
  { value: "found", label: "Found items", hint: "Lost something? Look here first." },
  { value: "lost", label: "Lost items", hint: "Found something? See if someone is looking for it." },
  { value: "all", label: "All", hint: "Everything still waiting to be claimed." },
  { value: "claimed", label: "Claimed items", hint: "Items already returned to their owners. These can no longer be claimed." },
];

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const type = sp.type === "lost" || sp.type === "all" || sp.type === "claimed" ? sp.type : "found";
  // Returned items live in their own tab so they do not clutter the main results
  const where: Prisma.ItemReportWhereInput = {
    status: type === "claimed" ? "Claimed" : { notIn: ["Archived", "Claimed"] },
  };

  if (sp.q?.trim()) {
    const q = sp.q.trim();
    where.OR = ["item_name", "description", "brand", "color"].map((f) => ({
      [f]: { contains: q, mode: "insensitive" },
    }));
  }
  if (type === "lost" || type === "found") where.item_type = type;
  if (sp.category) where.category = sp.category;
  if (sp.location?.trim()) where.location = { contains: sp.location.trim(), mode: "insensitive" };
  const range: Prisma.DateTimeFilter = {};
  if (sp.from) range.gte = new Date(sp.from);
  if (sp.to) range.lte = new Date(sp.to);
  if (range.gte || range.lte) where.date_lost_found = range;

  const PAGE = 24;
  const page = Math.max(1, Number(sp.page) || 1);
  const total = await prisma.itemReport.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const items = await prisma.itemReport.findMany({
    where,
    orderBy: { report_date: "desc" },
    skip: (page - 1) * PAGE,
    take: PAGE,
    select: {
      report_id: true, user_id: true, item_type: true, item_name: true, category: true,
      location: true, date_lost_found: true, status: true,
    },
  });
  const photos = await reportsWithPhoto(items.map((i) => i.report_id));

  // in the Claimed tab, mark the items this user got back
  const mineClaimed =
    type === "claimed"
      ? new Set<number>(
          (
            await prisma.claim.findMany({
              where: { claimant_user_id: user.user_id, claim_status: "Approved" },
              select: { report_id: true },
            })
          ).map((c: { report_id: number }) => c.report_id)
        )
      : new Set<number>();

  // keep the other filters when switching tab or page
  const href = (over: Record<string, string>) => {
    const q = new URLSearchParams();
    Object.entries({ ...sp, ...over }).forEach(([k, v]) => v && q.set(k, String(v)));
    return `/search?${q.toString()}`;
  };
  const hasFilters = !!(sp.q || sp.category || sp.location || sp.from || sp.to);
  const field = "w-full p-2";

  return (
    <>
      <h1 className="text-2xl">Search items</h1>

      <div className="space-y-2">
        <div className="inline-flex rounded-lg bg-gray-100 p-1" role="tablist" aria-label="Item type">
          {TABS.map((t) => (
            <Link
              key={t.value}
              href={href({ type: t.value, page: "" })}
              role="tab"
              aria-selected={type === t.value}
              className={`rounded-md px-4 py-1.5 text-sm transition-all duration-200 ${type === t.value ? "bg-white font-medium shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <p className="text-sm text-gray-600">{TABS.find((t) => t.value === type)!.hint}</p>
      </div>

      <form className="grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-3">
        <input type="hidden" name="type" value={type} />
        <input name="q" defaultValue={sp.q} placeholder="Keyword (name, color, brand...)" className={field} />
        <select name="category" defaultValue={sp.category ?? ""} className={field}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="location" defaultValue={sp.location} placeholder="Campus location" className={field} />
        <div>
          <label className="mb-0.5 block text-xs text-gray-500">From date</label>
          <input type="date" name="from" defaultValue={sp.from} className={field} />
        </div>
        <div>
          <label className="mb-0.5 block text-xs text-gray-500">To date</label>
          <input type="date" name="to" defaultValue={sp.to} className={field} />
        </div>
        <div className="flex items-end gap-2">
          <button className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700">Search</button>
          {hasFilters && <Link href={href({ q: "", category: "", location: "", from: "", to: "", page: "" })} className="rounded-lg border px-4 py-2 hover:bg-gray-50">Clear filters</Link>}
        </div>
      </form>

      <p className="text-sm text-gray-600">{total} result{total === 1 ? "" : "s"}</p>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-white p-8 text-center text-gray-600">
          <p className="font-medium">{type === "claimed" ? "No items have been returned yet." : "Nothing matches your search."}</p>
          <p className="mt-1 text-sm">
            {hasFilters ? "Try removing some filters. " : ""}
            {type === "claimed" ? "Once an administrator approves a claim, the item appears here." : type === "found" ? <>Not found yet? <Link href="/report?type=lost" className="text-blue-600 underline">Report your lost item</Link> and we will notify you if a match is turned in.</> : <><Link href="/report" className="text-blue-600 underline">Report an item</Link> so it can be matched.</>}
          </p>
        </div>
      ) : (
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => (
            <ItemCard key={r.report_id} item={r} hasPhoto={photos.has(r.report_id)} mine={r.user_id === user.user_id} claimedByMe={mineClaimed.has(r.report_id)} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href({ page: String(page - 1) })} className="rounded-lg border bg-white px-4 py-2 transition-colors hover:bg-gray-50">Previous</Link> : <span />}
          <span className="text-gray-600">Page {page} of {pages}</span>
          {page < pages ? <Link href={href({ page: String(page + 1) })} className="rounded-lg border bg-white px-4 py-2 transition-colors hover:bg-gray-50">Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
