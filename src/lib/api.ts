export interface Pokemon {
  id: string;
  pokeApiId: number | null;
  name: string;
  height: number;
  weight: number;
  imageUrl: string | null;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PokemonResponse {
  data: Pokemon[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type SortOption = "weight-asc" | "weight-desc" | "height-asc" | "height-desc" | "name-asc" | "name-desc";

export interface FetchPokemonParams {
  page?: number;
  limit?: number;
  sortBy?: SortOption;
  name?: string;
  minHeight?: number;
  maxHeight?: number;
  minWeight?: number;
  maxWeight?: number;
}

function convertSortOption(sortOption: SortOption): {
  sortBy: "name" | "height" | "weight";
  sortOrder: "asc" | "desc";
} {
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
}

export async function fetchPokemon(
  params: FetchPokemonParams = {}
): Promise<PokemonResponse> {
  const {
    page = 1,
    limit = 20,
    sortBy = "name-asc",
    name,
    minHeight,
    maxHeight,
    minWeight,
    maxWeight,
  } = params;

  const { sortBy: backendSortBy, sortOrder } = convertSortOption(sortBy);

  const searchParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    sortBy: backendSortBy,
    sortOrder,
    ...(name && { name }),
    ...(minHeight !== undefined && { minHeight: minHeight.toString() }),
    ...(maxHeight !== undefined && { maxHeight: maxHeight.toString() }),
    ...(minWeight !== undefined && { minWeight: minWeight.toString() }),
    ...(maxWeight !== undefined && { maxWeight: maxWeight.toString() }),
  });

  const response = await fetch(`/api/pokemon?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to fetch Pokemon");
  }

  const data: PokemonResponse = await response.json();

  return data;
}

export async function fetchRandomPokemon(): Promise<Pokemon> {
  const response = await fetch("/api/pokemon?limit=1&page=1");
  if (!response.ok) {
    throw new Error("Failed to fetch Pokemon");
  }
  const data: PokemonResponse = await response.json();
  const total = data.pagination.total;

  if (total === 0) {
    throw new Error("No Pokemon available");
  }

  const totalPages = data.pagination.totalPages;
  const randomPage = Math.floor(Math.random() * totalPages) + 1;
  const randomResponse = await fetch(`/api/pokemon?page=${randomPage}&limit=1`);

  if (!randomResponse.ok) {
    throw new Error("Failed to fetch random Pokemon");
  }

  const randomData: PokemonResponse = await randomResponse.json();

  if (randomData.data.length === 0) {
    throw new Error("No Pokemon found on random page");
  }

  return randomData.data[0];
}

export async function fetchPokemonTypes(pokeApiId: number): Promise<string[]> {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${pokeApiId}`
    );

    if (!response.ok) {
      return ["Normal"];
    }

    const data = await response.json();
    const types = (data.types || [])
      .map((typeSlot: { type: { name: string } }) => {
        const typeName = typeSlot.type.name;
        return typeName.charAt(0).toUpperCase() + typeName.slice(1);
      })
      .sort((a: string, b: string) => {
        const slotA = data.types.findIndex(
          (t: { type: { name: string } }) =>
            t.type.name.toLowerCase() === a.toLowerCase()
        );
        const slotB = data.types.findIndex(
          (t: { type: { name: string } }) =>
            t.type.name.toLowerCase() === b.toLowerCase()
        );
        return slotA - slotB;
      });

    return types;
  } catch (error) {
    console.error(`Failed to fetch types for Pokemon ${pokeApiId}:`, error);
    return ["Normal"];
  }
}
