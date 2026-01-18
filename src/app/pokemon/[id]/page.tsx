"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useApolloClient } from "@apollo/client/react";
import { useQuery as useTanStackQuery } from "@tanstack/react-query";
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
  fetchPokemonDetails,
  fetchPokemonSpecies,
  Pokemon,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { GET_POKEMON, GET_POKEMONS } from "@/graphql/operations";

interface GetPokemonsQueryResult {
  pokemons: {
    data: Pokemon[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

interface GetPokemonQueryResult {
  pokemon: Pokemon | null;
}

export default function PokemonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user } = useAuth();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);

  const {
    data: pokemonData,
    loading: isLoadingPokemon,
    error: pokemonError,
  } = useQuery<GetPokemonQueryResult>(GET_POKEMON, {
    variables: { id },
  });

  const pokemon = pokemonData?.pokemon;

  const { data: pokemonDetails, isLoading: isLoadingDetails } = useTanStackQuery({
    queryKey: ["pokemon-details", pokemon?.pokeApiId],
    queryFn: () => fetchPokemonDetails(pokemon!.pokeApiId!),
    enabled: !!pokemon?.pokeApiId,
  });

  const { data: pokemonSpecies, isLoading: isLoadingSpecies } = useTanStackQuery({
    queryKey: ["pokemon-species", pokemon?.pokeApiId],
    queryFn: () => fetchPokemonSpecies(pokemon!.pokeApiId!),
    enabled: !!pokemon?.pokeApiId,
  });

  const client = useApolloClient();
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);

  useEffect(() => {
    if (!pokemon) return;

    const fetchAllPages = async () => {
      const allResults: Pokemon[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        // Note to reviewer: this would be better done as a request that gets surrounding items in db.
        // but out of scope for now
        try {
          const result = await client.query<GetPokemonsQueryResult>({
            query: GET_POKEMONS,
            variables: {
              page,
              limit: 50,
              sortBy: "name",
              sortOrder: "asc",
            },
            fetchPolicy: "network-only",
          });

          const data = result.data?.pokemons?.data || [];
          allResults.push(...data);

          if (data.length < 50 || page >= 100) {
            hasMore = false;
          } else {
            page++;
          }
        } catch (error) {
          console.error("Error fetching pokemon for navigation:", error);
          hasMore = false;
        }
      }

      setAllPokemon(allResults);
    };

    fetchAllPages();
  }, [pokemon, client]);

  const getAdjacentPokemon = () => {
    if (!pokemon || !allPokemon) return { prev: null, next: null };

    if (pokemon.pokeApiId) {
      const sortedByApiId = [...allPokemon]
        .filter((p) => p.pokeApiId !== null)
        .sort((a, b) => (a.pokeApiId || 0) - (b.pokeApiId || 0));

      const currentIndex = sortedByApiId.findIndex((p) => p.id === pokemon.id);

      if (currentIndex === -1) {
        return { prev: null, next: null };
      }

      return {
        prev: currentIndex > 0 ? sortedByApiId[currentIndex - 1] : null,
        next:
          currentIndex < sortedByApiId.length - 1
            ? sortedByApiId[currentIndex + 1]
            : null,
      };
    }

    const customPokemon = allPokemon.filter((p) => p.pokeApiId === null);
    const currentIndex = customPokemon.findIndex((p) => p.id === pokemon.id);

    if (currentIndex === -1) {
      return { prev: null, next: null };
    }

    return {
      prev: currentIndex > 0 ? customPokemon[currentIndex - 1] : null,
      next:
        currentIndex < customPokemon.length - 1
          ? customPokemon[currentIndex + 1]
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

  const height = pokemonDetails?.height ?? pokemon.height;
  const weight = pokemonDetails?.weight ?? pokemon.weight;
  const types = pokemonDetails?.types ?? [];
  const abilities = pokemonDetails?.abilities ?? [];
  const stats = pokemonDetails?.stats;
  const category = pokemonSpecies?.category;
  const description = pokemonSpecies?.description;
  const genderRate = pokemonSpecies?.genderRate;
  const versionSprites = pokemonDetails?.versionSprites ?? [];

  const getImageUrl = (): string | null => {
    if (selectedVersion) {
      const versionSprite = versionSprites.find(
        (v) => v.sprite === selectedVersion
      );
      return versionSprite?.sprite || pokemon.imageUrl;
    }
    return pokemon.imageUrl;
  };

  const imageUrl = getImageUrl();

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
                {imageUrl ? (
                  <Image
                    src={imageUrl}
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

            {pokemon.pokeApiId && versionSprites.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-medium text-[#333333] mb-2">
                  Versions:
                </p>
                <div className="flex flex-wrap gap-2">
                  {versionSprites.map((version) => (
                    <button
                      key={version.sprite}
                      onClick={() =>
                        setSelectedVersion(
                          selectedVersion === version.sprite
                            ? null
                            : version.sprite
                        )
                      }
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        selectedVersion === version.sprite
                          ? "bg-[#30A7D7] text-white"
                          : "bg-gray-200 text-[#333333] hover:bg-gray-300"
                      }`}
                      title={`${version.name} (${version.generation})`}
                    >
                      {version.name}
                    </button>
                  ))}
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
