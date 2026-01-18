"use client";

import { Pokemon } from "@/lib/api";
import PokemonCard from "./PokemonCard";
import LoadingSkeleton from "./LoadingSkeleton";
import EmptyState from "./EmptyState";

interface PokemonGridProps {
  pokemon: Pokemon[];
  isLoading: boolean;
}

export default function PokemonGrid({ pokemon, isLoading }: PokemonGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 px-6 py-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <LoadingSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (pokemon.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 px-6 py-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 px-6 py-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {pokemon.map((p) => (
        <PokemonCard key={p.id} pokemon={p} />
      ))}
    </div>
  );
}
