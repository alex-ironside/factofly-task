import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL environment variable is not set. Make sure your .env file contains DATABASE_URL."
  );
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function fetchPokemonFromAPI(id: number) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const data = await response.json();
  return {
    pokeApiId: data.id,
    name: data.name,
    height: data.height,
    weight: data.weight,
    imageUrl: data.sprites.front_default,
    isCustom: false,
  };
}

async function main() {
  console.log("Seeding Pokemon data");

  for (let i = 1; i <= 151; i++) {
    const pokemon = await fetchPokemonFromAPI(i);
    await prisma.pokemon.upsert({
      where: { pokeApiId: pokemon.pokeApiId },
      update: pokemon,
      create: pokemon,
    });
    console.log(`Seeded: ${pokemon.name}`);
  }

  console.log("Seeding complete");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
