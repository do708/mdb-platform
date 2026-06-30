import { MDBSkeleton } from "@/components/ui/MDBComponents";

export default function DashboardLoading() {
  return (
    <div className="page-body space-y-6 animate-pulse">
      {/* Header */}
      <div className="space-y-2">
        <MDBSkeleton className="h-8 w-64" />
        <MDBSkeleton className="h-4 w-80" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-5">
            <MDBSkeleton className="h-4 w-24 mb-2" />
            <MDBSkeleton className="h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4">
            <MDBSkeleton className="h-5 w-40" />
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-3 border-b border-slate-100">
              <MDBSkeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <MDBSkeleton className="h-4 w-48" />
                <MDBSkeleton className="h-3 w-32" />
              </div>
              <MDBSkeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <MDBSkeleton className="h-5 w-24" />
            </div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 border-b border-slate-100">
                <MDBSkeleton className="h-2 w-2 rounded-full" />
                <div className="flex-1 space-y-1">
                  <MDBSkeleton className="h-4 w-36" />
                  <MDBSkeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
