export const CATEGORIES = [
  "Bag / Backpack",
  "Wallet / Purse",
  "ID / Cards",
  "Phone / Gadget",
  "Laptop / Tablet",
  "Keys",
  "Clothing",
  "Umbrella / Bottle",
  "Books / Notes",
  "Jewelry / Accessories",
  "Other",
] as const;

export const ITEM_STATUSES = [
  "Reported",
  "Under Review",
  "Claim Pending",
  "Claimed",
  "Archived",
] as const;

export const CLAIM_STATUSES = ["Pending", "Approved", "Rejected", "Pending Info"] as const;

// Statuses where an item can still be matched / claimed
export const OPEN_STATUSES = ["Reported", "Under Review"];

export const statusColor: Record<string, string> = {
  Reported: "bg-blue-100 text-blue-800",
  "Under Review": "bg-yellow-100 text-yellow-800",
  "Claim Pending": "bg-orange-100 text-orange-800",
  Claimed: "bg-green-100 text-green-800",
  Archived: "bg-gray-200 text-gray-700",
  Pending: "bg-yellow-100 text-yellow-800",
  Approved: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  "Pending Info": "bg-orange-100 text-orange-800",
  active: "bg-green-100 text-green-800",
  suspended: "bg-red-100 text-red-800",
};

// Plain-language names shown to people (the database keeps the original values)
const LABELS: Record<string, string> = {
  Reported: "Open",
  "Under Review": "Under review",
  "Claim Pending": "Claim in review",
  Claimed: "Returned to owner",
  Archived: "Closed",
  Pending: "Waiting for review",
  Approved: "Approved",
  Rejected: "Rejected",
  "Pending Info": "More info needed",
  active: "Active",
  suspended: "Suspended",
};
export const statusLabel = (s: string) => LABELS[s] ?? s;
