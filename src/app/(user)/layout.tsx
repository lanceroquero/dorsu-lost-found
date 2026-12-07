import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import NavBar from "@/components/NavBar";
import IdleTimer from "@/components/IdleTimer";
import ToastProvider from "@/components/Toast";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.match.count({
    where: { lost: { user_id: user.user_id }, notification_status: "Sent" },
  });

  const links = [
    { href: "/home", label: "Home" },
    { href: "/report", label: "Report item" },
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
      <NavBar links={links} name={user.full_name} badge={{ href: "/notifications", count: unread }} />
      <IdleTimer />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">{children}</main>
    </div>
    </ToastProvider>
  );
}
