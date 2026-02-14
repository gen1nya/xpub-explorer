function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-800 ${className ?? ""}`} />;
}

export default function Loading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* AccountSummary skeleton */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-5 w-16 rounded" />
        </div>
        <div className="mb-4">
          <Skeleton className="h-3 w-24 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-3 w-16 mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>

      {/* AddressMap skeleton */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <Skeleton className="h-6 w-32 mb-2" />
        <Skeleton className="h-3 w-64 mb-4" />
        <div className="space-y-4">
          <div>
            <Skeleton className="h-4 w-48 mb-2" />
            <div className="border border-gray-800 rounded-lg p-3">
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: 20 }).map((_, i) => (
                  <Skeleton key={i} className="w-4 h-4 rounded-sm" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs + TransactionList skeleton */}
      <div>
        <div className="flex gap-1 border-b border-gray-800 mb-6">
          <Skeleton className="h-9 w-28 rounded" />
          <Skeleton className="h-9 w-24 rounded" />
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="border border-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
