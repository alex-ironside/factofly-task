import TypeBadge from "./TypeBadge";

interface TypeSectionProps {
  types: string[];
}

export default function TypeSection({ types }: TypeSectionProps) {
  if (types.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <h2 className="text-sm font-bold text-[#333333] mb-3">Type</h2>
      <div className="flex flex-wrap gap-2">
        {types.map((type) => (
          <TypeBadge key={type} type={type} />
        ))}
      </div>
    </div>
  );
}
