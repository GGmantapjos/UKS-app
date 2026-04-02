export default function DashboardPageLoading() {
  return (
    <div className="animate-fade-in">
      {/* Title skeleton */}
      <div className="h-8 w-40 bg-slate-200 rounded-lg mb-6 animate-pulse" />

      {/* Welcome card skeleton */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <div className="h-6 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="h-4 w-48 bg-slate-100 rounded animate-pulse mt-2" />
      </div>

      {/* Stats cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
              <div className="h-8 w-12 bg-slate-200 rounded animate-pulse mt-2" />
            </div>
            <div className="h-12 w-12 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>

      {/* Chart + Recent visits skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="h-6 w-56 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="h-48 bg-slate-100 rounded-lg animate-pulse" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="h-6 w-40 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between pb-4 border-b border-slate-50 last:border-0">
                <div>
                  <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
                  <div className="h-3 w-36 bg-slate-100 rounded animate-pulse mt-1" />
                </div>
                <div className="h-5 w-16 bg-slate-100 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
