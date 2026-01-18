import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export interface GraphQLContext {
  user: { userId: string } | null;
}

const createPokemonSchema = z.object({
  name: z.string().min(1, "Name is required and must be non-empty"),
  height: z.number().int().positive("Height must be a positive integer"),
  weight: z.number().int().positive("Weight must be a positive integer"),
  imageUrl: z.string().url("Image URL must be a valid URL").optional(),
});

const updatePokemonSchema = z.object({
  name: z.string().min(1).optional(),
  height: z.number().int().positive().optional(),
  weight: z.number().int().positive().optional(),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
});

export const resolvers = {
  Query: {
    pokemon: async (_parent: unknown, args: { id: string }) => {
      const pokemon = await prisma.pokemon.findUnique({
        where: { id: args.id },
      });

      if (!pokemon) {
        return null;
      }

      return pokemon;
    },

    pokemons: async (
      _parent: unknown,
      args: {
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: string;
        name?: string;
        minHeight?: number;
        maxHeight?: number;
        minWeight?: number;
        maxWeight?: number;
      }
    ) => {
      const page = args.page || 1;
      const limit = args.limit || 10;
      const sortBy = (args.sortBy as "name" | "height" | "weight") || "name";
      const sortOrder = (args.sortOrder as "asc" | "desc") || "asc";

      if (![10, 20, 50].includes(limit)) {
        throw new Error("Limit must be 10, 20, or 50");
      }

      if (!["name", "height", "weight"].includes(sortBy)) {
        throw new Error('SortBy must be "name", "height", or "weight"');
      }

      if (!["asc", "desc"].includes(sortOrder)) {
        throw new Error('SortOrder must be "asc" or "desc"');
      }

      const skip = (page - 1) * limit;

      const where: Prisma.PokemonWhereInput = {
        ...(args.name && {
          name: { contains: args.name, mode: "insensitive" },
        }),
        ...((args.minHeight !== undefined || args.maxHeight !== undefined) && {
          height: {
            ...(args.minHeight !== undefined && { gte: args.minHeight }),
            ...(args.maxHeight !== undefined && { lte: args.maxHeight }),
          },
        }),
        ...((args.minWeight !== undefined || args.maxWeight !== undefined) && {
          weight: {
            ...(args.minWeight !== undefined && { gte: args.minWeight }),
            ...(args.maxWeight !== undefined && { lte: args.maxWeight }),
          },
        }),
      };

      const [data, total] = await Promise.all([
        prisma.pokemon.findMany({
          where,
          orderBy: { [sortBy]: sortOrder },
          skip,
          take: limit,
        }),
        prisma.pokemon.count({ where }),
      ]);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  },

  Mutation: {
    createPokemon: async (
      _parent: unknown,
      args: {
        name: string;
        height: number;
        weight: number;
        imageUrl?: string | null;
      },
      context: GraphQLContext
    ) => {
      if (!context.user) {
        throw new Error("Unauthorized");
      }

      const result = createPokemonSchema.safeParse(args);
      if (!result.success) {
        throw new Error(
          `Invalid input: ${result.error.issues
            .map((e) => e.message)
            .join(", ")}`
        );
      }

      const { name, height, weight, imageUrl } = result.data;

      const pokemon = await prisma.pokemon.create({
        data: {
          name,
          height,
          weight,
          imageUrl: imageUrl || null,
          isCustom: true,
        },
      });

      return pokemon;
    },

    updatePokemon: async (
      _parent: unknown,
      args: {
        id: string;
        name?: string;
        height?: number;
        weight?: number;
        imageUrl?: string | null;
      },
      context: GraphQLContext
    ) => {
      // Require authentication
      if (!context.user) {
        throw new Error("Unauthorized");
      }

      // Validate input
      const result = updatePokemonSchema.safeParse({
        name: args.name,
        height: args.height,
        weight: args.weight,
        imageUrl: args.imageUrl,
      });

      if (!result.success) {
        throw new Error(
          `Invalid input: ${result.error.issues
            .map((e) => e.message)
            .join(", ")}`
        );
      }

      const existingPokemon = await prisma.pokemon.findUnique({
        where: { id: args.id },
      });

      if (!existingPokemon) {
        throw new Error("Pokemon not found");
      }

      if (!existingPokemon.isCustom) {
        throw new Error("Only custom Pokemon can be edited");
      }

      const updateData: {
        name?: string;
        height?: number;
        weight?: number;
        imageUrl?: string | null;
      } = {};

      if (result.data.name !== undefined) {
        updateData.name = result.data.name;
      }
      if (result.data.height !== undefined) {
        updateData.height = result.data.height;
      }
      if (result.data.weight !== undefined) {
        updateData.weight = result.data.weight;
      }
      if (result.data.imageUrl !== undefined) {
        updateData.imageUrl =
          result.data.imageUrl === "" ? null : result.data.imageUrl;
      }

      const updatedPokemon = await prisma.pokemon.update({
        where: { id: args.id },
        data: updateData,
      });

      return updatedPokemon;
    },

    deletePokemon: async (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) => {
      if (!context.user) {
        throw new Error("Unauthorized");
      }

      const existingPokemon = await prisma.pokemon.findUnique({
        where: { id: args.id },
      });

      if (!existingPokemon) {
        throw new Error("Pokemon not found");
      }

      if (!existingPokemon.isCustom) {
        throw new Error("Only custom Pokemon can be deleted");
      }

      await prisma.pokemon.delete({
        where: { id: args.id },
      });

      return true;
    },
  },
};
