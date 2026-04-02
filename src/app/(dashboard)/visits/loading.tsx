export default function VisitsLoading() {
  return (
    <div className="animate-fade-in">
      {/* Header skeleton */}
      <div className="flex justify-between items-center mb-6">
        <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-10 w-40 bg-blue-200 rounded-lg animate-pulse" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Filter bar skeleton */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3">
          <div className="h-10 w-56 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-10 w-32 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-10 w-32 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-10 w-32 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-10 w-32 bg-slate-100 rounded-lg animate-pulse" />
        </div>

        {/* Table skeleton */}
        <div className="p-4">
          {/* Table header */}
          <div className="flex gap-4 mb-4 pb-3 border-b border-slate-100">
            <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 flex-1 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
          </div>
          {/* Table rows */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3 border-b border-slate-50">
              <div className="h-4 w-28 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 flex-1 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-28 bg-slate-100 rounded animate-pulse" />
              <div className="h-5 w-20 bg-slate-100 rounded-full animate-pulse" />
              <div className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
