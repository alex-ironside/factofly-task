"use client";

import { Suspense, useState } from "react";
import { useQuery, useApolloClient } from "@apollo/client/react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import SearchSection from "@/components/SearchSection";
import ActionBar from "@/components/ActionBar";
import PokemonGrid from "@/components/PokemonGrid";
import CreatePokemonModal from "@/components/CreatePokemonModal";
import { SortOption, Pokemon } from "@/lib/api";
import { AdvancedFilters } from "@/components/SearchSection";
import { GET_POKEMONS } from "@/graphql/operations";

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

  const convertSortOption = (
    sortOption: SortOption
  ): {
    sortBy: "name" | "height" | "weight";
    sortOrder: "asc" | "desc";
  } => {
    switch (sortOption) {
      case "weight-asc":
        return { sortBy: "weight", sortOrder: "asc" };
      case "weight-desc":
        return { sortBy: "weight", sortOrder: "desc" };
      case "height-asc":
        return { sortBy: "height", sortOrder: "asc" };
      case "height-desc":
        return { sortBy: "height", sortOrder: "desc" };
      case "name-asc":
        return { sortBy: "name", sortOrder: "asc" };
      case "name-desc":
        return { sortBy: "name", sortOrder: "desc" };
      default:
        return { sortBy: "name", sortOrder: "asc" };
    }
  };

  const { sortBy, sortOrder } = convertSortOption(urlSortBy);

  const {
    data: queryData,
    loading: isLoading,
    error,
  } = useQuery<GetPokemonsQueryResult>(GET_POKEMONS, {
    variables: {
      page: 1,
      limit: isNumberSearch ? 50 : 20,
      sortBy,
      sortOrder,
      name: trimmedQuery && !isNumberSearch ? trimmedQuery : undefined,
      minHeight: urlMinHeight,
      maxHeight: urlMaxHeight,
      minWeight: urlMinWeight,
      maxWeight: urlMaxWeight,
    },
    fetchPolicy: "network-only",
    ssr: false,
  });

  const allPokemon = queryData?.pokemons?.data || [];
  const pokemon: Pokemon[] =
    isNumberSearch && pokeApiId
      ? allPokemon.filter((p) => p.pokeApiId === pokeApiId)
      : allPokemon;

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

  const client = useApolloClient();

  const handleSurpriseMe = async () => {
    try {
      const countResult = await client.query<GetPokemonsQueryResult>({
        query: GET_POKEMONS,
        variables: {
          page: 1,
          limit: 10,
          sortBy: "name",
          sortOrder: "asc",
        },
        fetchPolicy: "network-only",
      });

      const countData = countResult.data as GetPokemonsQueryResult | undefined;
      const total = countData?.pokemons?.pagination?.total || 0;
      if (total === 0) {
        throw new Error("No Pokemon available");
      }

      const totalPages = countData?.pokemons?.pagination?.totalPages || 1;
      const randomPage = Math.floor(Math.random() * totalPages) + 1;

      const randomResult = await client.query<GetPokemonsQueryResult>({
        query: GET_POKEMONS,
        variables: {
          page: randomPage,
          limit: 10,
          sortBy: "name",
          sortOrder: "asc",
        },
        fetchPolicy: "network-only",
      });

      const randomData = randomResult.data as
        | GetPokemonsQueryResult
        | undefined;
      const pokemonList = randomData?.pokemons?.data || [];
      if (pokemonList.length === 0) {
        throw new Error("No Pokemon found on random page");
      }

      const randomPokemon =
        pokemonList[Math.floor(Math.random() * pokemonList.length)];

      updateUrl(randomPokemon.name, urlSortBy, {
        minHeight: urlMinHeight,
        maxHeight: urlMaxHeight,
        minWeight: urlMinWeight,
        maxWeight: urlMaxWeight,
      });
    } catch (error) {
      console.error("Failed to fetch random Pokemon:", error);
    }
  };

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
        key={isCreateModalOpen ? "open" : "closed"}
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
