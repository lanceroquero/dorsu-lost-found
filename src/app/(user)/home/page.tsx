import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { reportsWithPhoto } from "@/lib/photos";
import ItemCard from "@/components/ItemCard";

export default async function HomePage() {
  const user = await requireUser();

  const [myReports, myClaims, unread, recent] = await Promise.all([
    prisma.itemReport.count({ where: { user_id: user.user_id } }),
    prisma.claim.count({ where: { claimant_user_id: user.user_id } }),
    prisma.match.count({ where: { lost: { user_id: user.user_id }, notification_status: "Sent" } }),
    prisma.itemReport.findMany({
      where: { item_type: "found", status: { in: ["Reported", "Under Review"] } },
      orderBy: { report_date: "desc" },
      take: 6,
      select: { report_id: true, item_type: true, item_name: true, category: true, location: true, date_lost_found: true, status: true },
    }),
  ]);
  const photos = await reportsWithPhoto(recent.map((r: { report_id: number }) => r.report_id));
  const firstName = user.full_name.split(" ")[0];

  const small = [
    { href: "/my-reports", title: "My reports", value: myReports },
    { href: "/my-claims", title: "My claims", value: myClaims },
    { href: "/notifications", title: "New matches", value: unread },
  ];

  return (
    <>
      <h1 className="text-3xl">Hi, {firstName}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/report?type=lost" className="rounded-lg border-2 border-[#b3392f]/30 bg-white p-6 hover:border-[#b3392f]">
          <p className="text-xl font-semibold text-[#b3392f]">I lost something</p>
          <p className="mt-1 text-sm text-gray-600">Describe it and we will tell you if a matching item is found.</p>
        </Link>
        <Link href="/report?type=found" className="rounded-lg bg-blue-600 p-6 text-white hover:bg-blue-700">
          <p className="text-xl font-semibold">I found something</p>
          <p className="mt-1 text-sm text-white/80">Report it so the owner can claim it.</p>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {small.map((t) => (
          <Link key={t.href} href={t.href} className="rounded-lg border bg-white p-4 hover:border-blue-400">
            <p className={`text-2xl font-bold ${t.title === "New matches" && t.value > 0 ? "text-[#a87a1c]" : ""}`}>{t.value}</p>
            <p className="text-sm text-gray-600">{t.title}</p>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 className="text-lg font-semibold">Recently found</h2>
          <Link href="/search?type=found" className="text-sm text-blue-600 underline">Browse all</Link>
        </div>
        {recent.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-white p-8 text-center text-gray-600">
            Nothing has been reported as found yet. If you find something on campus, report it so the owner can claim it.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((r: any) => (
              <ItemCard key={r.report_id} item={r} hasPhoto={photos.has(r.report_id)} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
