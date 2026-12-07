import { requireAdmin } from "@/lib/session";
import NavBar from "@/components/NavBar";
import IdleTimer from "@/components/IdleTimer";
import ToastProvider from "@/components/Toast";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const links = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/reports", label: "Reports" },
    { href: "/admin/matches", label: "Matches" },
    { href: "/admin/claims", label: "Claims" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/logs", label: "Activity logs" },
    { href: "/home", label: "User area" },
  ];
  return (
    <ToastProvider>
    <div className="min-h-screen">
      <NavBar links={links} name={`${admin.full_name} (admin)`} />
      <IdleTimer />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">{children}</main>
    </div>
    </ToastProvider>
  );
}
