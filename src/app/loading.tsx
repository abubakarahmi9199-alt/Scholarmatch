export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-56 rounded-xl animate-shimmer" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-4 w-24 rounded animate-shimmer" />
            <div className="mt-4 h-7 w-16 rounded animate-shimmer" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="h-5 w-40 rounded animate-shimmer" />
        <div className="mt-4 space-y-3">
          <div className="h-12 rounded-xl animate-shimmer" />
          <div className="h-12 rounded-xl animate-shimmer" />
          <div className="h-12 rounded-xl animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
