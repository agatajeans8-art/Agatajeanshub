import { CardSkeleton, Skeleton } from '@/components/ui';

export default function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <div className="flex justify-between">
        <Skeleton className="h-9 w-72 rounded-pill" />
        <Skeleton className="h-10 w-36 rounded-pill" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex w-72 flex-none flex-col gap-2 rounded-lg bg-sunken p-2">
            <Skeleton className="h-6 w-32" />
            {Array.from({ length: 3 }).map((__, j) => (
              <CardSkeleton key={j} lines={2} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
