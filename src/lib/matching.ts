import { prisma } from "@/lib/db";
import { OPEN_STATUSES } from "@/lib/constants";

type R = {
  report_id: number;
  user_id: number;
  item_type: string;
  item_name: string;
  description: string;
  category: string;
  color: string | null;
  brand: string | null;
  location: string;
  date_lost_found: Date;
};

export const MATCH_THRESHOLD = 50; // out of 100

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["the", "a", "an", "of", "and", "with", "in", "on", "at", "my", "is", "it", "to", "for"]);
const tokens = (s: string) => new Set(norm(s).split(" ").filter((w) => w.length > 1 && !STOP.has(w)));

function jaccard(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  a.forEach((t) => b.has(t) && inter++);
  return inter / (a.size + b.size - inter);
}

/** Score 0-100 for how well a lost report and a found report match. */
export function scoreMatch(lost: R, found: R) {
  // Category is required (FR-05)
  if (lost.category !== found.category) return 0;
  let score = 40;

  // Location: exact = 25, overlapping words = partial
  const la = norm(lost.location);
  const lb = norm(found.location);
  if (la === lb) score += 25;
  else if (la.includes(lb) || lb.includes(la)) score += 18;
  else score += Math.round(25 * jaccard(tokens(la), tokens(lb)));

  // Date: found on/after lost is best. Full points within 1 day, fading to 0 at 14 days.
  const days = Math.abs(found.date_lost_found.getTime() - lost.date_lost_found.getTime()) / 86400000;
  const foundBeforeLost = found.date_lost_found < lost.date_lost_found && days > 1;
  if (!foundBeforeLost) score += Math.round(15 * Math.max(0, 1 - days / 14));

  // Description similarity (name, description, color, brand)
  const text = (r: R) => `${r.item_name} ${r.description} ${r.color ?? ""} ${r.brand ?? ""}`;
  score += Math.round(20 * Math.min(1, jaccard(tokens(text(lost)), tokens(text(found))) * 2.5));

  return Math.min(100, score);
}

/**
 * Compare a newly submitted report with the opposite type (FR-05) and create
 * Match rows above the threshold. The owner of the LOST report is notified (FR-06).
 */
export async function runMatching(report: R) {
  const others = await prisma.itemReport.findMany({
    where: {
      item_type: report.item_type === "lost" ? "found" : "lost",
      category: report.category,
      status: { in: OPEN_STATUSES },
      NOT: { user_id: report.user_id },
    },
  });

  let created = 0;
  for (const other of others) {
    const lost = report.item_type === "lost" ? report : (other as R);
    const found = report.item_type === "found" ? report : (other as R);
    const score = scoreMatch(lost, found);
    if (score < MATCH_THRESHOLD) continue;

    const exists = await prisma.match.findFirst({
      where: { lost_report_id: lost.report_id, found_report_id: found.report_id },
    });
    if (exists) continue;

    await prisma.match.create({
      data: {
        lost_report_id: lost.report_id,
        found_report_id: found.report_id,
        match_score: score,
        match_status: "Potential",
        notification_status: "Sent",
      },
    });
    created++;
  }
  return created;
}
