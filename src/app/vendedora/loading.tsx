import { CardSkeleton } from '@/components/ui';

export default function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <CardSkeleton tall />
        <CardSkeleton lines={5} />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} lines={1} />
        ))}
      </div>
      <CardSkeleton lines={6} />
    </div>
  );
}
