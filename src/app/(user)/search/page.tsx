import Link from "next/link";
import { prisma } from "@/lib/db";
import { reportsWithPhoto } from "@/lib/photos";
import { CATEGORIES } from "@/lib/constants";
import ItemCard from "@/components/ItemCard";

type SP = { page?: string; q?: string; type?: string; category?: string; location?: string; from?: string; to?: string };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const where: any = { status: { not: "Archived" } };

  if (sp.q?.trim()) {
    const q = sp.q.trim();
    where.OR = ["item_name", "description", "brand", "color"].map((f) => ({
      [f]: { contains: q, mode: "insensitive" },
    }));
  }
  if (sp.type === "lost" || sp.type === "found") where.item_type = sp.type;
  if (sp.category) where.category = sp.category;
  if (sp.location?.trim()) where.location = { contains: sp.location.trim(), mode: "insensitive" };
  const range: any = {};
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
      report_id: true, item_type: true, item_name: true, category: true,
      location: true, date_lost_found: true, status: true,
    },
  });
  const photos = await reportsWithPhoto(items.map((i: any) => i.report_id));

  const field = "rounded border p-2 w-full";
  const href = (n: number) => {
    const q = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => v && k !== "page" && q.set(k, String(v)));
    q.set("page", String(n));
    return `/search?${q.toString()}`;
  };

  return (
    <>
      <h1 className="text-2xl">Search items</h1>

      <form className="grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-3">
        <input name="q" defaultValue={sp.q} placeholder="Keyword (name, color, brand...)" className={field} />
        <select name="type" defaultValue={sp.type ?? ""} className={field}>
          <option value="">Lost and found</option>
          <option value="lost">Lost only</option>
          <option value="found">Found only</option>
        </select>
        <select name="category" defaultValue={sp.category ?? ""} className={field}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="location" defaultValue={sp.location} placeholder="Campus location" className={field} />
        <input type="date" name="from" defaultValue={sp.from} className={field} title="From date" />
        <input type="date" name="to" defaultValue={sp.to} className={field} title="To date" />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Search</button>
          <Link href="/search" className="rounded border px-4 py-2 hover:bg-gray-50">Clear</Link>
        </div>
      </form>

      <p className="text-sm text-gray-600">{total} result{total === 1 ? "" : "s"}</p>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-white p-8 text-center text-gray-600">
          <p className="font-medium">No items match your search.</p>
          <p className="mt-1 text-sm">Try fewer filters, or <Link href="/report" className="text-blue-600 underline">report your item</Link> so it can be matched when someone finds it.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r: any) => (
            <ItemCard key={r.report_id} item={r} hasPhoto={photos.has(r.report_id)} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)} className="rounded-lg border bg-white px-4 py-2 hover:bg-gray-50">Previous</Link> : <span />}
          <span className="text-gray-600">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(page + 1)} className="rounded-lg border bg-white px-4 py-2 hover:bg-gray-50">Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
