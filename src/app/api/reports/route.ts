import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { runMatching } from "@/lib/matching";
import { logActivity } from "@/lib/log";
import { reportError } from "@/lib/validate";

export async function POST(req: Request) {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);

  const b = await req.json();
  if (b.item_type !== "lost" && b.item_type !== "found") return fail("Choose lost or found.");
  if (!(CATEGORIES as readonly string[]).includes(b.category)) return fail("Choose a category.");
  const problem = reportError(b);
  if (problem) return fail(problem);
  if (b.photo_reference && String(b.photo_reference).length > 1_500_000) {
    return fail("Photo is too large. Try a smaller image.");
  }

  // Restrictions: no flooding, no accidental duplicates
  const hourAgo = new Date(Date.now() - 3600000);
  const recent = await prisma.itemReport.count({ where: { user_id: user.user_id, report_date: { gte: hourAgo } } });
  if (recent >= 10) return fail("You have submitted 10 reports in the last hour. Please wait before sending more.", 429);

  const name = b.item_name.trim();
  const dup = await prisma.itemReport.findFirst({
    where: {
      user_id: user.user_id,
      item_type: b.item_type,
      item_name: { equals: name, mode: "insensitive" },
      status: { not: "Archived" },
      report_date: { gte: new Date(Date.now() - 86400000) },
    },
  });
  if (dup) return fail(`You already reported “${name}” in the last 24 hours (report #${dup.report_id}).`, 409);

  const report = await prisma.itemReport.create({
    data: {
      user_id: user.user_id,
      item_type: b.item_type,
      item_name: name,
      description: b.description.trim(),
      category: b.category,
      color: b.color?.trim() || null,
      brand: b.brand?.trim() || null,
      location: b.location.trim(),
      date_lost_found: new Date(b.date_lost_found),
      photo_reference: b.photo_reference || null,
    },
  });

  await logActivity(user.user_id, `Submitted ${b.item_type} report`, report.report_id);
  const matches = await runMatching(report);

  return NextResponse.json({ report_id: report.report_id, matches }, { status: 201 });
}
