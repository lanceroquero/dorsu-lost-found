"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

export default function NavBar({
  links,
  name,
  badges = {},
}: {
  links: { href: string; label: string; cta?: boolean }[];
  name: string;
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-20 bg-[#0A1F44] text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5">
        <span className="whitespace-nowrap font-semibold tracking-tight">
          DOrSU <span className="text-[#5BAFF9]">Lost &amp; Found</span>
        </span>

        <nav className="flex flex-1 gap-1 overflow-x-auto text-sm" aria-label="Main">
          {links.map((l) => {
            const count = badges[l.href] ?? 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active(l.href) ? "page" : undefined}
                className={`whitespace-nowrap px-3 py-1.5 transition-all duration-200 ${
                  l.cta
                    ? "mr-1 rounded-full bg-[#5BAFF9] px-4 font-semibold text-[#0A1F44] shadow-[0_4px_14px_-4px_rgba(91,175,249,0.8)] hover:-translate-y-px hover:bg-[#B9DEFF]"
                    : `rounded-full ${active(l.href) ? "bg-white/15 font-medium" : "text-white/75 hover:bg-white/10 hover:text-white"}`
                }`}
              >
                {l.cta && <span aria-hidden className="mr-1">+</span>}
                {l.label}
                {count > 0 && (
                  <span className="anim-pop ml-1.5 inline-block rounded-full bg-[#5BAFF9] px-1.5 text-xs font-semibold text-[#0A1F44]">{count}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <span className="hidden whitespace-nowrap text-sm text-white/70 md:inline">{name}</span>
        <LogoutButton />
      </div>
    </header>
  );
}
