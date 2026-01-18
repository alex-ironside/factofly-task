"use client";

import Link from "next/link";

interface PokemonNavigationProps {
  prevPokemon: { id: string; name: string; pokeApiId: number | null } | null;
  nextPokemon: { id: string; name: string; pokeApiId: number | null } | null;
}

export default function PokemonNavigation({
  prevPokemon,
  nextPokemon,
}: PokemonNavigationProps) {
  const formatPokemonLink = (
    pokemon: { id: string; name: string; pokeApiId: number | null } | null
  ) => {
    if (!pokemon) return null;

    const displayName =
      pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    const displayId = pokemon.pokeApiId
      ? `#${pokemon.pokeApiId.toString().padStart(4, "0")}`
      : "";

    return { displayName, displayId, id: pokemon.id };
  };

  const prev = formatPokemonLink(prevPokemon);
  const next = formatPokemonLink(nextPokemon);

  return (
    <div className="bg-[#F5F5F5] h-12 flex items-center justify-between px-6">
      <div className="flex-1 text-left">
        {prev ? (
          <Link
            href={`/pokemon/${prev.id}`}
            className="text-[#333333] hover:text-[#30A7D7] transition-colors"
          >
            ◀ {prev.displayId} {prev.displayName}
          </Link>
        ) : (
          <span className="text-gray-400">◀ No previous Pokemon</span>
        )}
      </div>
      <div className="flex-1 text-right">
        {next ? (
          <Link
            href={`/pokemon/${next.id}`}
            className="text-[#333333] hover:text-[#30A7D7] transition-colors"
          >
            {next.displayName} {next.displayId} ▶
          </Link>
        ) : (
          <span className="text-gray-400">No next Pokemon ▶</span>
        )}
      </div>
    </div>
  );
}
