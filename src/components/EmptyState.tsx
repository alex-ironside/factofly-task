export default function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-16">
      <p className="text-lg font-medium text-gray-600">
        No Pokemon found
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Try adjusting your search or filters
      </p>
    </div>
  );
}
