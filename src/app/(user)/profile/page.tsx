import { requireUser } from "@/lib/session";
import ProfileForms from "@/components/ProfileForms";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <>
      <h1 className="text-2xl">Profile</h1>
      <p className="text-sm text-gray-600">Role: <span className="capitalize">{user.role}</span></p>
      <ProfileForms full_name={user.full_name} email={user.email} />
    </>
  );
}
