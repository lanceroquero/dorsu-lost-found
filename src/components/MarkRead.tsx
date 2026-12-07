"use client";
import { useEffect } from "react";
import { send } from "@/lib/client";

// Marks match notifications as read after the page is shown
export default function MarkRead({ hasUnread }: { hasUnread: boolean }) {
  useEffect(() => {
    if (hasUnread) send("/api/notifications", "POST");
  }, [hasUnread]);
  return null;
}
