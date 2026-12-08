"use client";
import { useEffect } from "react";

const TARGET =
  'button.bg-blue-600:not([class*="p-6"]), a.bg-blue-600:not([class*="p-6"]), ' +
  ':is(button, a)[class*="hover:bg-gray-50"][class*="px-"], ' +
  ':is(button, a)[class*="bg-red-600"], :is(button, a)[class*="bg-green-700"]';

// Adds a ripple where you click any solid or outline button.
export default function Ripple() {
  useEffect(() => {
    function down(e: PointerEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(TARGET);
      if (!el || (el as HTMLButtonElement).disabled) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      el.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    }
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, []);
  return null;
}
