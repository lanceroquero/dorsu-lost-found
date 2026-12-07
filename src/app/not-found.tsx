import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-sm space-y-3 text-center">
        <h1 className="text-2xl">We could not find that page</h1>
        <p className="text-gray-600">The item or page may have been removed, or you may not have access to it.</p>
        <Link href="/home" className="inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">Go to home</Link>
      </div>
    </main>
  );
}
