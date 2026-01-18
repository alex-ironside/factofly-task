"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { Pokemon, fetchPokemonTypes } from "@/lib/api";
import TypeBadge from "./TypeBadge";

interface PokemonCardProps {
  pokemon: Pokemon;
}

export default function PokemonCard({ pokemon }: PokemonCardProps) {
  const [imageError, setImageError] = useState(false);

  const { data: types = ["Normal"] } = useQuery({
    queryKey: ["pokemon-types", pokemon.pokeApiId],
    queryFn: () => fetchPokemonTypes(pokemon.pokeApiId!),
    enabled: !!pokemon.pokeApiId,
    staleTime: Infinity,
  });

  const displayId = pokemon.pokeApiId
    ? `#${pokemon.pokeApiId.toString().padStart(4, "0")}`
    : "#????";

  const displayName =
    pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div className="group cursor-pointer rounded-lg bg-white p-4 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg">
        <div className="mb-4 flex aspect-square items-center justify-center rounded-lg bg-[#F2F2F2] p-4">
          {pokemon.imageUrl && !imageError ? (
            <div className="relative h-full w-full">
              <Image
                src={pokemon.imageUrl}
                alt={pokemon.name}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                onError={() => setImageError(true)}
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg text-gray-400">
              No Image
            </div>
          )}
        </div>
        <div className="mb-1 text-xs text-[#919191] font-bold">{displayId}</div>
        <h3 className="mb-3 text-xl font-semibold text-[#313131]">
          {displayName}
        </h3>
        <div className="flex flex-wrap gap-2">
          {types.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
      </div>
    </Link>
  );
}
