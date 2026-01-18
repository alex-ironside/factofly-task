interface PokemonTitleProps {
  name: string;
  id: number | null;
}

export default function PokemonTitle({ name, id }: PokemonTitleProps) {
  const displayName = name.charAt(0).toUpperCase() + name.slice(1);
  const displayId = id ? `#${id.toString().padStart(4, "0")}` : "#????";

  return (
    <div className="text-center py-6">
      <h1 className="text-4xl font-bold text-[#333333] mb-2">
        {displayName} {displayId}
      </h1>
    </div>
  );
}
