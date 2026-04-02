export default function DashboardLoading() {
  return (
    <div className="animate-fade-in">
      {/* Page title skeleton */}
      <div className="h-8 w-48 bg-slate-200 rounded-lg mb-6 animate-pulse" />

      {/* Content area skeleton */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="space-y-4">
          <div className="h-5 w-3/4 bg-slate-200 rounded animate-pulse" />
          <div className="h-5 w-1/2 bg-slate-200 rounded animate-pulse" />
          <div className="h-5 w-2/3 bg-slate-200 rounded animate-pulse" />

          {/* Table-like skeleton rows */}
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
                <div className="h-4 flex-1 bg-slate-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-slate-100 rounded animate-pulse" />
                <div className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
