export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="mb-4 aspect-square w-full rounded-lg bg-gray-200"></div>
        <div className="mb-2 h-3 w-12 rounded bg-gray-200"></div>
        <div className="mb-3 h-4 w-24 rounded bg-gray-200"></div>
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-full bg-gray-200"></div>
          <div className="h-6 w-16 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </div>
  );
}
