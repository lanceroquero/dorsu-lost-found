"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-sm space-y-3 text-center">
        <h1 className="text-2xl">Something went wrong</h1>
        <p className="text-gray-600">The page could not load. Check your connection and try again.</p>
        <button onClick={reset} className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">Try again</button>
      </div>
    </main>
  );
}
