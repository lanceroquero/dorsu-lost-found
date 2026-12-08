"use client";
import { useRouter } from "next/navigation";

// A table row you can click anywhere (with a chevron that nudges on hover).
// Links and buttons inside the row still work on their own.
export default function ClickRow({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <tr
      className="click-row border-b last:border-0"
      title="Click to open"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        router.push(href);
      }}
    >
      {children}
      <td className="w-8 pr-3 text-right" aria-hidden>
        <span className="chev text-lg">›</span>
      </td>
    </tr>
  );
}
