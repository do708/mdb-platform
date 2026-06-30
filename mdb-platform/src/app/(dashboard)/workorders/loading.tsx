import { MDBSkeleton } from "@/components/ui/MDBComponents";

export default function WorkOrdersLoading() {
  return (
    <div className="page-body space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <MDBSkeleton className="h-8 w-48" />
          <MDBSkeleton className="h-4 w-32" />
        </div>
        <MDBSkeleton className="h-9 w-36 rounded-lg" />
      </div>

      <div className="flex gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <MDBSkeleton key={i} className="h-9 w-40 rounded-lg" />
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 flex gap-8">
          {Array.from({ length: 7 }).map((_, i) => (
            <MDBSkeleton key={i} className="h-3 w-20" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-8 px-4 py-3.5 border-b border-slate-100">
            <MDBSkeleton className="h-5 w-28" />
            <MDBSkeleton className="h-5 w-24" />
            <MDBSkeleton className="h-4 w-40" />
            <MDBSkeleton className="h-5 w-20 rounded-full" />
            <MDBSkeleton className="h-5 w-16 rounded-full" />
            <div className="flex gap-1">
              <MDBSkeleton className="h-6 w-6 rounded-full" />
            </div>
            <MDBSkeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
