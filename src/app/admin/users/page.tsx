import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import StatusBadge from "@/components/StatusBadge";
import { UserToggle } from "@/components/AdminControls";

export default async function AdminUsers() {
  const me = await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { user_id: "asc" },
    select: { user_id: true, full_name: true, email: true, role: true, account_status: true, _count: { select: { reports: true, claims: true } } },
  });

  return (
    <>
      <h1 className="text-2xl">Users</h1>
      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50"><tr>
            <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Reports</th><th className="p-3">Claims</th><th className="p-3">Status</th><th className="p-3">Action</th>
          </tr></thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.user_id} className="border-b last:border-0">
                <td className="p-3">{u.full_name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 capitalize">{u.role}</td>
                <td className="p-3">{u._count.reports}</td>
                <td className="p-3">{u._count.claims}</td>
                <td className="p-3"><StatusBadge status={u.account_status} /></td>
                <td className="p-3">{u.user_id === me.user_id ? <span className="text-gray-400">you</span> : <UserToggle userId={u.user_id} name={u.full_name} status={u.account_status} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
