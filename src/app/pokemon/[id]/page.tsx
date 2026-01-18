"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import PokemonNavigation from "@/components/PokemonNavigation";
import PokemonTitle from "@/components/PokemonTitle";
import PokemonInfoCard from "@/components/PokemonInfoCard";
import TypeSection from "@/components/TypeSection";
import WeaknessSection from "@/components/WeaknessSection";
import StatsChart from "@/components/StatsChart";
import EditPokemonModal from "@/components/EditPokemonModal";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import {
  fetchPokemonById,
  fetchPokemonDetails,
  fetchPokemonSpecies,
  fetchPokemon,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function PokemonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user } = useAuth();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const {
    data: pokemon,
    isLoading: isLoadingPokemon,
    error: pokemonError,
  } = useQuery({
    queryKey: ["pokemon", id],
    queryFn: () => fetchPokemonById(id),
  });

  const { data: pokemonDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ["pokemon-details", pokemon?.pokeApiId],
    queryFn: () => fetchPokemonDetails(pokemon!.pokeApiId!),
    enabled: !!pokemon?.pokeApiId,
  });

  const { data: pokemonSpecies, isLoading: isLoadingSpecies } = useQuery({
    queryKey: ["pokemon-species", pokemon?.pokeApiId],
    queryFn: () => fetchPokemonSpecies(pokemon!.pokeApiId!),
    enabled: !!pokemon?.pokeApiId,
  });

  const { data: allPokemon } = useQuery({
    queryKey: ["pokemon-nav"],
    queryFn: async () => {
      const response = await fetchPokemon({ page: 1, limit: 1000 });
      return response.data;
    },
    enabled: !!pokemon,
  });

  const getAdjacentPokemon = () => {
    if (!pokemon || !allPokemon) return { prev: null, next: null };

    const currentIndex = allPokemon.findIndex((p) => p.id === pokemon.id);
    if (currentIndex === -1) return { prev: null, next: null };

    if (pokemon.pokeApiId) {
      const prevByApiId = allPokemon.find(
        (p) => p.pokeApiId === pokemon.pokeApiId! - 1
      );
      const nextByApiId = allPokemon.find(
        (p) => p.pokeApiId === pokemon.pokeApiId! + 1
      );

      return {
        prev: prevByApiId || null,
        next: nextByApiId || null,
      };
    }

    return {
      prev: currentIndex > 0 ? allPokemon[currentIndex - 1] : null,
      next:
        currentIndex < allPokemon.length - 1
          ? allPokemon[currentIndex + 1]
          : null,
    };
  };

  const { prev: prevPokemon, next: nextPokemon } = getAdjacentPokemon();

  if (isLoadingPokemon) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="px-6 py-8">
          <div className="text-center text-gray-600">Loading Pokemon...</div>
        </div>
      </div>
    );
  }

  if (pokemonError || !pokemon) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="px-6 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-[#333333] mb-4">
              Pokemon not found
            </h1>
            <p className="text-gray-600 mb-6">
              The Pokemon you're looking for doesn't exist or has been removed.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2 bg-[#30A7D7] text-white rounded-md hover:bg-[#2a96c5]"
            >
              Back to Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isLoading = isLoadingDetails || isLoadingSpecies;
  const displayName =
    pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

  const height = pokemonDetails?.height ?? pokemon.height;
  const weight = pokemonDetails?.weight ?? pokemon.weight;
  const types = pokemonDetails?.types ?? [];
  const abilities = pokemonDetails?.abilities ?? [];
  const stats = pokemonDetails?.stats;
  const category = pokemonSpecies?.category;
  const description = pokemonSpecies?.description;
  const genderRate = pokemonSpecies?.genderRate;

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <PokemonNavigation prevPokemon={prevPokemon} nextPokemon={nextPokemon} />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <PokemonTitle name={pokemon.name} id={pokemon.pokeApiId} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="flex flex-col gap-8">
            <div className="flex items-center justify-center">
              <div className="relative w-full max-w-[300px] aspect-square bg-[#F2F2F2] rounded-lg p-4">
                {pokemon.imageUrl ? (
                  <Image
                    src={pokemon.imageUrl}
                    alt={pokemon.name}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
            </div>

            {stats && (
              <div className="w-full">
                <StatsChart stats={stats} />
              </div>
            )}
          </div>

          <div>
            {description && (
              <div className="mb-6">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {description}
                </p>
              </div>
            )}

            {pokemon.pokeApiId && (
              <div className="mb-6">
                <p className="text-sm font-medium text-[#333333] mb-2">
                  Versions:
                </p>
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                  <div className="w-8 h-8 rounded-full bg-red-500"></div>
                </div>
              </div>
            )}

            <PokemonInfoCard
              height={height}
              weight={weight}
              category={category}
              abilities={abilities}
              genderRate={genderRate}
            />

            <TypeSection types={types} />
            <WeaknessSection types={types} />
          </div>
        </div>

        {user && pokemon.isCustom && (
          <div className="flex gap-4 justify-center mb-8">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-6 py-2 border-2 border-[#30A7D7] text-[#30A7D7] rounded-md hover:bg-[#30A7D7] hover:text-white transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => setIsDeleteDialogOpen(true)}
              className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        )}

        {isLoading && (
          <div className="text-center text-gray-500 text-sm mb-4">
            Loading additional details...
          </div>
        )}
      </div>

      {pokemon && (
        <>
          <EditPokemonModal
            pokemon={pokemon}
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={() => {
              router.refresh();
            }}
          />
          <DeleteConfirmDialog
            pokemon={pokemon}
            isOpen={isDeleteDialogOpen}
            onClose={() => setIsDeleteDialogOpen(false)}
          />
        </>
      )}
    </div>
  );
}
