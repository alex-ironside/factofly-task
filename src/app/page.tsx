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
import { AdvancedFilters } from "@/components/SearchSection";

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const urlSearchQuery = searchParams.get("name") || "";
  const urlSortBy = (searchParams.get("sortBy") as SortOption) || "name-asc";
  const urlMinHeight = searchParams.get("minHeight")
    ? parseInt(searchParams.get("minHeight")!, 10)
    : undefined;
  const urlMaxHeight = searchParams.get("maxHeight")
    ? parseInt(searchParams.get("maxHeight")!, 10)
    : undefined;
  const urlMinWeight = searchParams.get("minWeight")
    ? parseInt(searchParams.get("minWeight")!, 10)
    : undefined;
  const urlMaxWeight = searchParams.get("maxWeight")
    ? parseInt(searchParams.get("maxWeight")!, 10)
    : undefined;

  const trimmedQuery = urlSearchQuery.trim();
  const numberMatch = trimmedQuery.match(/^#?(\d+)$/);
  const isNumberSearch = !!numberMatch;
  const pokeApiId = numberMatch ? parseInt(numberMatch[1], 10) : null;

  const {
    data: pokemon = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "pokemon",
      trimmedQuery,
      urlSortBy,
      urlMinHeight,
      urlMaxHeight,
      urlMinWeight,
      urlMaxWeight,
    ],
    queryFn: async () => {
      const filterParams = {
        minHeight: urlMinHeight,
        maxHeight: urlMaxHeight,
        minWeight: urlMinWeight,
        maxWeight: urlMaxWeight,
      };

      if (isNumberSearch && pokeApiId) {
        const data = await fetchPokemon({
          page: 1,
          limit: 200,
          sortBy: urlSortBy,
          ...filterParams,
        });
        return data.data.filter((p) => p.pokeApiId === pokeApiId);
      } else if (trimmedQuery) {
        const data = await fetchPokemon({
          page: 1,
          limit: 20,
          sortBy: urlSortBy,
          name: trimmedQuery,
          ...filterParams,
        });
        return data.data;
      } else {
        const data = await fetchPokemon({
          page: 1,
          limit: 20,
          sortBy: urlSortBy,
          ...filterParams,
        });
        return data.data;
      }
    },
  });

  const updateUrl = (
    name: string,
    sort: SortOption,
    filters?: AdvancedFilters
  ) => {
    const params = new URLSearchParams();
    if (name.trim()) {
      params.set("name", name.trim());
    }
    if (sort !== "name-asc") {
      params.set("sortBy", sort);
    }
    if (filters?.minHeight !== undefined) {
      params.set("minHeight", filters.minHeight.toString());
    }
    if (filters?.maxHeight !== undefined) {
      params.set("maxHeight", filters.maxHeight.toString());
    }
    if (filters?.minWeight !== undefined) {
      params.set("minWeight", filters.minWeight.toString());
    }
    if (filters?.maxWeight !== undefined) {
      params.set("maxWeight", filters.maxWeight.toString());
    }
    const newUrl = params.toString() ? `?${params.toString()}` : "/";
    router.replace(newUrl, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    updateUrl(value, urlSortBy, {
      minHeight: urlMinHeight,
      maxHeight: urlMaxHeight,
      minWeight: urlMinWeight,
      maxWeight: urlMaxWeight,
    });
  };

  const handleSearch = () => {
    updateUrl(urlSearchQuery, urlSortBy, {
      minHeight: urlMinHeight,
      maxHeight: urlMaxHeight,
      minWeight: urlMinWeight,
      maxWeight: urlMaxWeight,
    });
  };

  const handleSortChange = (sort: SortOption) => {
    updateUrl(urlSearchQuery, sort, {
      minHeight: urlMinHeight,
      maxHeight: urlMaxHeight,
      minWeight: urlMinWeight,
      maxWeight: urlMaxWeight,
    });
  };

  const handleFilterChange = (filters: AdvancedFilters) => {
    updateUrl(urlSearchQuery, urlSortBy, filters);
  };

  const { mutate: handleSurpriseMe } = useMutation({
    mutationFn: async () => {
      const randomPokemon = await fetchRandomPokemon();
      updateUrl(randomPokemon.name, urlSortBy, {
        minHeight: urlMinHeight,
        maxHeight: urlMaxHeight,
        minWeight: urlMinWeight,
        maxWeight: urlMaxWeight,
      });
    },
  });

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <SearchSection
        searchQuery={urlSearchQuery}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        minHeight={urlMinHeight}
        maxHeight={urlMaxHeight}
        minWeight={urlMinWeight}
        maxWeight={urlMaxWeight}
        onFilterChange={handleFilterChange}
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
