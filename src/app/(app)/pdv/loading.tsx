import { CardSkeleton } from '@/components/ui';

export default function Loading() {
  return (
    <div aria-busy="true" className="grid gap-4 lg:grid-cols-5">
      <div className="flex flex-col gap-4 lg:col-span-3">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={6} tall />
      </div>
      <div className="flex flex-col gap-4 lg:col-span-2">
        <CardSkeleton lines={1} />
        <CardSkeleton lines={5} tall />
      </div>
    </div>
  );
}
