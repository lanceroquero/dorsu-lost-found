import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import NavBar from "@/components/NavBar";
import IdleTimer from "@/components/IdleTimer";
import ToastProvider from "@/components/Toast";
import Ripple from "@/components/Ripple";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [unread, needInfo] = await Promise.all([
    prisma.match.count({ where: { lost: { user_id: user.user_id, status: { notIn: ["Claimed", "Archived"] } }, notification_status: "Sent" } }),
    prisma.claim.count({ where: { claimant_user_id: user.user_id, claim_status: "Pending Info" } }),
  ]);

  const links = [
    { href: "/home", label: "Home" },
    { href: "/report", label: "Report item", cta: true },
    { href: "/search", label: "Search" },
    { href: "/my-reports", label: "My reports" },
    { href: "/my-claims", label: "My claims" },
    { href: "/notifications", label: "Notifications" },
    { href: "/profile", label: "Profile" },
    ...(user.role === "admin" ? [{ href: "/admin/dashboard", label: "Admin" }] : []),
  ];

  return (
    <ToastProvider>
      <div className="min-h-screen">
        <NavBar links={links} name={user.full_name} badges={{ "/notifications": unread, "/my-claims": needInfo }} />
        <IdleTimer />
        <Ripple />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </div>
    </ToastProvider>
  );
}
