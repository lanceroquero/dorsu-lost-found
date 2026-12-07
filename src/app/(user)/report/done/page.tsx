import Link from "next/link";

export default async function DonePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; matches?: string; type?: string }>;
}) {
  const { id, matches, type } = await searchParams;
  const n = Number(matches) || 0;

  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-lg bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-green-700">Report submitted</h1>
      <p>Your {type === "found" ? "found" : "lost"} item report (#{id}) has been recorded.</p>
      {n > 0 && (
        <p className="rounded bg-yellow-100 p-3 text-yellow-900">
          The system found {n} possible match{n > 1 ? "es" : ""}. {type === "lost"
            ? <>See them under <Link href="/my-reports" className="underline">My reports</Link>.</>
            : "The owner of the matching lost report has been notified."}
        </p>
      )}
      <div className="flex gap-3">
        <Link href={`/my-reports/${id}`} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">View report</Link>
        <Link href="/report" className="rounded border px-4 py-2 hover:bg-gray-50">Report another</Link>
      </div>
    </div>
  );
}
