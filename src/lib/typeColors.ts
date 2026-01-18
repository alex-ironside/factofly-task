export const typeColors: Record<string, string> = {
  Grass: "#78C850",
  Poison: "#A040A0",
  Fire: "#F08030",
  Water: "#6890F0",
  Electric: "#F8D030",
  Flying: "#A890F0",
  Bug: "#A8B820",
  Normal: "#A8A878",
  Ground: "#E0C068",
  Rock: "#B8A038",
  Fighting: "#C03028",
  Psychic: "#F85888",
  Ice: "#98D8D8",
  Ghost: "#705898",
  Dragon: "#7038F8",
  Dark: "#705848",
  Steel: "#B8B8D0",
  Fairy: "#EE99AC",
};

export function getTypeColor(type: string): string {
  return typeColors[type] || "#A8A878";
}
