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

// Tag-style card: a colored top edge says lost (red) or found (blue)
export default function ItemCard({ item, hasPhoto }: { item: Item; hasPhoto: boolean }) {
  const lost = item.item_type === "lost";
  return (
    <Link
      href={`/items/${item.report_id}`}
      className={`tag-hole relative block overflow-hidden rounded-lg border border-t-4 bg-white shadow-sm hover:shadow-md ${lost ? "border-t-[#b3392f]" : "border-t-[#1d4ed8]"}`}
    >
      {hasPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/reports/${item.report_id}/photo`} alt={item.item_name} className="h-36 w-full object-cover" />
      ) : (
        <div className="grid h-36 place-items-center bg-gray-100 px-4 text-center text-sm text-gray-500">{item.category}</div>
      )}
      <div className="space-y-1.5 p-3">
        <p className={`text-xs font-medium ${lost ? "text-[#b3392f]" : "text-[#1d4ed8]"}`}>{lost ? "Lost" : "Found"}</p>
        <p className="font-semibold leading-snug">{item.item_name}</p>
        <p className="text-sm text-gray-600">{item.location}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-gray-500">{fmtDate(item.date_lost_found)}</span>
          <StatusBadge status={item.status} />
        </div>
      </div>
    </Link>
  );
}
