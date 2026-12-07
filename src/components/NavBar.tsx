"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

export default function NavBar({
  links,
  name,
  badge,
}: {
  links: { href: string; label: string }[];
  name: string;
  badge?: { href: string; count: number };
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-20 bg-[#1e3a8a] text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5">
        <span className="whitespace-nowrap font-semibold tracking-tight">
          DOrSU <span className="text-[#93c5fd]">Lost &amp; Found</span>
        </span>

        <nav className="flex flex-1 gap-1 overflow-x-auto text-sm" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${active(l.href) ? "bg-white/15 font-medium" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              {l.label}
              {badge && l.href === badge.href && badge.count > 0 && (
                <span className="ml-1.5 rounded-full bg-[#93c5fd] px-1.5 text-xs font-semibold text-[#0f172a]">{badge.count}</span>
              )}
            </Link>
          ))}
        </nav>

        <span className="hidden whitespace-nowrap text-sm text-white/70 md:inline">{name}</span>
        <LogoutButton />
      </div>
    </header>
  );
}
