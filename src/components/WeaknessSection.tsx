import TypeBadge from "./TypeBadge";
import { getTypeWeaknesses } from "@/lib/typeWeaknesses";

interface WeaknessSectionProps {
  types: string[];
}

export default function WeaknessSection({ types }: WeaknessSectionProps) {
  const weaknesses = getTypeWeaknesses(types);

  if (weaknesses.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <h2 className="text-sm font-bold text-[#333333] mb-3">Weaknesses</h2>
      <div className="flex flex-wrap gap-2">
        {weaknesses.map((weakness) => (
          <TypeBadge key={weakness} type={weakness} />
        ))}
      </div>
    </div>
  );
}
