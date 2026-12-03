import { CardSkeleton, Skeleton } from '@/components/ui';

export default function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <div className="flex justify-between gap-3">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-40 rounded-pill" />
      </div>
      <CardSkeleton lines={10} />
    </div>
  );
}
