"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("[dashboard/error]", error);
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="text-4xl mb-4">📊</div>
      <h2 className="text-xl font-semibold text-white mb-2">Dashboard unavailable</h2>
      <p className="text-gray-400 mb-6 text-center max-w-md">
        We could not load your dashboard. Please try again.
      </p>
      <button
        onClick={reset}
        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:opacity-90 transition-opacity"
      >
        Retry
      </button>
    </div>
  );
}