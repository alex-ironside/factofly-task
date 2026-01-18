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

export type SortOption =
  | "weight-asc"
  | "weight-desc"
  | "height-asc"
  | "height-desc"
  | "name-asc"
  | "name-desc";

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

export async function fetchPokemonById(id: string): Promise<Pokemon> {
  const response = await fetch(`/api/pokemon/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Pokemon not found");
    }
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to fetch Pokemon");
  }

  return response.json();
}

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

interface PokeAPIStat {
  base_stat: number;
  stat: {
    name: string;
  };
}

interface PokeAPIAbility {
  ability: {
    name: string;
  };
  is_hidden: boolean;
}

interface PokeAPITypeSlot {
  type: {
    name: string;
  };
}

interface PokeAPIVersionSprites {
  [generation: string]: {
    [version: string]: {
      front_default: string | null;
      front_shiny?: string | null;
      back_default?: string | null;
      back_shiny?: string | null;
    };
  };
}

interface PokeAPIPokemonResponse {
  stats: PokeAPIStat[];
  types: PokeAPITypeSlot[];
  abilities: PokeAPIAbility[];
  height: number;
  weight: number;
  sprites: {
    versions?: PokeAPIVersionSprites;
  };
}

export interface VersionSprite {
  name: string;
  generation: string;
  sprite: string;
}

export interface PokemonDetails {
  stats: PokemonStats;
  types: string[];
  abilities: Array<{ name: string; isHidden: boolean }>;
  height: number;
  weight: number;
  versionSprites: VersionSprite[];
}

export async function fetchPokemonDetails(
  pokeApiId: number
): Promise<PokemonDetails> {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${pokeApiId}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch Pokemon details");
    }

    const data: PokeAPIPokemonResponse = await response.json();

    const stats: PokemonStats = {
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
    };

    (data.stats || []).forEach((stat: PokeAPIStat) => {
      const statName = stat.stat.name;
      switch (statName) {
        case "hp":
          stats.hp = stat.base_stat;
          break;
        case "attack":
          stats.attack = stat.base_stat;
          break;
        case "defense":
          stats.defense = stat.base_stat;
          break;
        case "special-attack":
          stats.specialAttack = stat.base_stat;
          break;
        case "special-defense":
          stats.specialDefense = stat.base_stat;
          break;
        case "speed":
          stats.speed = stat.base_stat;
          break;
      }
    });

    const types = (data.types || [])
      .map((typeSlot: PokeAPITypeSlot) => {
        const typeName = typeSlot.type.name;
        return typeName.charAt(0).toUpperCase() + typeName.slice(1);
      })
      .sort((a: string, b: string) => {
        const slotA = data.types.findIndex(
          (t: PokeAPITypeSlot) => t.type.name.toLowerCase() === a.toLowerCase()
        );
        const slotB = data.types.findIndex(
          (t: PokeAPITypeSlot) => t.type.name.toLowerCase() === b.toLowerCase()
        );
        return slotA - slotB;
      });

    const abilities = (data.abilities || []).map(
      (abilitySlot: PokeAPIAbility) => ({
        name:
          abilitySlot.ability.name.charAt(0).toUpperCase() +
          abilitySlot.ability.name.slice(1).replace(/-/g, " "),
        isHidden: abilitySlot.is_hidden || false,
      })
    );

    const versionSprites: VersionSprite[] = [];
    if (data.sprites?.versions) {
      Object.entries(data.sprites.versions).forEach(([generation, versions]) => {
        Object.entries(versions).forEach(([version, sprites]) => {
          if (sprites.front_default) {
            const versionName = version
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");
            versionSprites.push({
              name: versionName,
              generation: generation.replace("generation-", "").toUpperCase(),
              sprite: sprites.front_default,
            });
          }
        });
      });
    }

    return {
      stats,
      types,
      abilities,
      height: data.height || 0,
      weight: data.weight || 0,
      versionSprites,
    };
  } catch (error) {
    console.error(`Failed to fetch details for Pokemon ${pokeApiId}:`, error);
    throw error;
  }
}

interface PokeAPIFlavorTextEntry {
  flavor_text: string;
  language: {
    name: string;
  };
}

interface PokeAPIGenus {
  genus: string;
  language: {
    name: string;
  };
}

interface PokeAPISpeciesResponse {
  flavor_text_entries: PokeAPIFlavorTextEntry[];
  genera: PokeAPIGenus[];
  gender_rate: number;
}

export interface PokemonSpecies {
  description: string;
  category: string;
  genderRate: number;
}

export async function fetchPokemonSpecies(
  pokeApiId: number
): Promise<PokemonSpecies> {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${pokeApiId}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch Pokemon species");
    }

    const data: PokeAPISpeciesResponse = await response.json();

    const flavorTextEntries = (data.flavor_text_entries || []).filter(
      (entry: PokeAPIFlavorTextEntry) => entry.language.name === "en"
    );
    const description =
      flavorTextEntries.length > 0
        ? flavorTextEntries[0].flavor_text.replace(/\f/g, " ").trim()
        : "No description available.";

    const genera = (data.genera || []).find(
      (genus: PokeAPIGenus) => genus.language.name === "en"
    );
    const category = genera ? genera.genus : "Unknown";

    return {
      description,
      category,
      genderRate: data.gender_rate ?? -1,
    };
  } catch (error) {
    console.error(`Failed to fetch species for Pokemon ${pokeApiId}:`, error);
    throw error;
  }
}

export async function fetchPokemonTypes(pokeApiId: number): Promise<string[]> {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${pokeApiId}`
    );

    if (!response.ok) {
      return ["Normal"];
    }

    const data: PokeAPIPokemonResponse = await response.json();
    const types = (data.types || [])
      .map((typeSlot: PokeAPITypeSlot) => {
        const typeName = typeSlot.type.name;
        return typeName.charAt(0).toUpperCase() + typeName.slice(1);
      })
      .sort((a: string, b: string) => {
        const slotA = data.types.findIndex(
          (t: PokeAPITypeSlot) => t.type.name.toLowerCase() === a.toLowerCase()
        );
        const slotB = data.types.findIndex(
          (t: PokeAPITypeSlot) => t.type.name.toLowerCase() === b.toLowerCase()
        );
        return slotA - slotB;
      });

    return types;
  } catch (error) {
    console.error(`Failed to fetch types for Pokemon ${pokeApiId}:`, error);
    return ["Normal"];
  }
}
