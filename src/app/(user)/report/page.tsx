import ReportForm from "@/components/ReportForm";

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl">Report an item</h1>
      <ReportForm initial={{ item_type: type === "found" ? "found" : "lost" }} />
    </div>
  );
}
