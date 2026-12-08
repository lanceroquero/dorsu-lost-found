import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate } from "@/lib/format";

type Item = {
  report_id: number;
  item_type: string;
  item_name: string;
  category: string;
  location: string;
  date_lost_found: Date;
  status: string;
};

// Tag-style card: a colored top edge says lost (red) or found (green)
export default function ItemCard({ item, hasPhoto, mine = false, claimedByMe = false }: { item: Item; hasPhoto: boolean; mine?: boolean; claimedByMe?: boolean }) {
  const lost = item.item_type === "lost";
  return (
    <Link
      href={`/items/${item.report_id}`}
      className={`tag-hole group relative block overflow-hidden rounded-lg border border-t-4 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${lost ? "border-t-[#b3392f]" : "border-t-[#1579E6]"}`}
    >
      {hasPhoto ? (
        <div className="h-36 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/reports/${item.report_id}/photo`} alt={item.item_name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        </div>
      ) : (
        <div className="grid h-36 place-items-center bg-gray-100 px-4 text-center text-sm text-gray-500">{item.category}</div>
      )}
      <div className="space-y-1.5 p-3">
        <p className="flex items-center gap-2 text-xs font-medium">
          <span className={lost ? "text-[#b3392f]" : "text-[#1579E6]"}>{lost ? "Lost" : "Found"}</span>
          {claimedByMe ? (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-800">You claimed this</span>
          ) : (
            mine && <span className="rounded-full bg-[#5BAFF9]/20 px-2 py-0.5 text-[#0D3E7C]">Yours</span>
          )}
        </p>
        <p className="font-semibold leading-snug">{item.item_name}</p>
        <p className="text-sm text-gray-600">{item.location}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-gray-500">{fmtDate(item.date_lost_found)}</span>
          <StatusBadge status={item.status} />
        </div>
        <p className="border-t pt-2 text-sm font-medium text-blue-700">
          View details <span aria-hidden className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
        </p>
      </div>
    </Link>
  );
}
