import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });

export async function apiUser() {
  const user = await getSession();
  return user ?? null;
}

export async function apiAdmin() {
  const user = await getSession();
  return user && user.role === "admin" ? user : null;
}
