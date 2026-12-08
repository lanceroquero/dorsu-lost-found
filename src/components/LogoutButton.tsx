"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      className="whitespace-nowrap rounded-full border border-white/40 px-4 py-1.5 text-sm text-white transition-all duration-200 hover:-translate-y-px hover:bg-white hover:text-[#0A1F44]"
    >
      Log out
    </button>
  );
}
