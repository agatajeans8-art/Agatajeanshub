import { CardSkeleton, Skeleton } from '@/components/ui';

export default function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Skeleton className="h-8 w-40 rounded-pill" />
        <Skeleton className="h-8 w-48 rounded-pill" />
      </div>
      <div className="grid grid-cols-12 gap-4">
        <CardSkeleton tall className="col-span-12 lg:col-span-5 xl:col-span-4" />
        <CardSkeleton lines={5} className="col-span-12 lg:col-span-7 xl:col-span-4" />
        <CardSkeleton lines={5} className="col-span-12 xl:col-span-4" />
        <div className="col-span-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} lines={1} />
          ))}
        </div>
        <CardSkeleton tall className="col-span-12 xl:col-span-7" />
        <CardSkeleton tall className="col-span-12 xl:col-span-5" />
      </div>
    </div>
  );
}
