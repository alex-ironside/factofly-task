"use client";

import { Suspense, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import SearchSection from "@/components/SearchSection";
import ActionBar from "@/components/ActionBar";
import PokemonGrid from "@/components/PokemonGrid";
import CreatePokemonModal from "@/components/CreatePokemonModal";
import { fetchPokemon, fetchRandomPokemon, SortOption } from "@/lib/api";

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const urlSearchQuery = searchParams.get("name") || "";
  const urlSortBy = (searchParams.get("sortBy") as SortOption) || "name-asc";

  const trimmedQuery = urlSearchQuery.trim();
  const numberMatch = trimmedQuery.match(/^#?(\d+)$/);
  const isNumberSearch = !!numberMatch;
  const pokeApiId = numberMatch ? parseInt(numberMatch[1], 10) : null;

  const {
    data: pokemon = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["pokemon", trimmedQuery, urlSortBy],
    queryFn: async () => {
      if (isNumberSearch && pokeApiId) {
        const data = await fetchPokemon({
          page: 1,
          limit: 200,
          sortBy: urlSortBy,
        });
        return data.data.filter((p) => p.pokeApiId === pokeApiId);
      } else if (trimmedQuery) {
        const data = await fetchPokemon({
          page: 1,
          limit: 20,
          sortBy: urlSortBy,
          name: trimmedQuery,
        });
        return data.data;
      } else {
        const data = await fetchPokemon({
          page: 1,
          limit: 20,
          sortBy: urlSortBy,
        });
        return data.data;
      }
    },
  });

  const updateUrl = (name: string, sort: SortOption) => {
    const params = new URLSearchParams();
    if (name.trim()) {
      params.set("name", name.trim());
    }
    if (sort !== "name-asc") {
      params.set("sortBy", sort);
    }
    const newUrl = params.toString() ? `?${params.toString()}` : "/";
    router.replace(newUrl, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    updateUrl(value, urlSortBy);
  };

  const handleSearch = () => {
    updateUrl(urlSearchQuery, urlSortBy);
  };

  const handleSortChange = (sort: SortOption) => {
    updateUrl(urlSearchQuery, sort);
  };

  const { mutate: handleSurpriseMe } = useMutation({
    mutationFn: async () => {
      const randomPokemon = await fetchRandomPokemon();
      updateUrl(randomPokemon.name, urlSortBy);
    },
  });

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <SearchSection
        searchQuery={urlSearchQuery}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
      />
      <ActionBar
        onSurpriseMe={handleSurpriseMe}
        sortBy={urlSortBy}
        onSortChange={handleSortChange}
        onAddPokemon={() => setIsCreateModalOpen(true)}
      />
      <CreatePokemonModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      {error && (
        <div className="px-6 py-4">
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-800">
            <p className="font-medium">Error</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : String(error)}
            </p>
          </div>
        </div>
      )}
      <PokemonGrid pokemon={pokemon} isLoading={isLoading} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white">
          <Header />
          <div className="px-6 py-8">
            <div className="text-center text-gray-600">Loading...</div>
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
