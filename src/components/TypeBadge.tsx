import { getTypeColor } from "@/lib/typeColors";

interface TypeBadgeProps {
  type: string;
}

export default function TypeBadge({ type }: TypeBadgeProps) {
  const color = getTypeColor(type);

  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase text-white"
      style={{ backgroundColor: color }}
    >
      {type}
    </span>
  );
}
