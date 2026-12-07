import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { apiUser, fail } from "@/lib/api";

// Mark all of the user's match notifications as read
export async function POST() {
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  await prisma.match.updateMany({
    where: { lost: { user_id: user.user_id }, notification_status: "Sent" },
    data: { notification_status: "Read" },
  });
  return NextResponse.json({ ok: true });
}
