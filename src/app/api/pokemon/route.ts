import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/authMiddleware";

const querySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce
    .number()
    .refine((v) => [10, 20, 50].includes(v), {
      message: "Limit must be 10, 20, or 50",
    })
    .optional()
    .default(10),
  sortBy: z.enum(["name", "height", "weight"]).optional().default("name"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
  name: z.string().optional(),
  minHeight: z.coerce.number().optional(),
  maxHeight: z.coerce.number().optional(),
  minWeight: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
});

const createPokemonSchema = z.object({
  name: z.string().min(1, "Name is required and must be non-empty"),
  height: z.number().int().positive("Height must be a positive integer"),
  weight: z.number().int().positive("Weight must be a positive integer"),
  imageUrl: z.string().url("Image URL must be a valid URL").optional(),
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const params = Object.fromEntries(searchParams);

    // Validating
    const result = querySchema.safeParse(params);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid query parameters",
          details: z.treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const {
      page,
      limit,
      sortBy,
      sortOrder,
      name,
      minHeight,
      maxHeight,
      minWeight,
      maxWeight,
    } = result.data;

    const skip = (page - 1) * limit;

    // Filtering
    const where: Prisma.PokemonWhereInput = {
      ...(name && {
        name: { contains: name, mode: "insensitive" },
      }),
      ...((minHeight !== undefined || maxHeight !== undefined) && {
        height: {
          ...(minHeight !== undefined && { gte: minHeight }),
          ...(maxHeight !== undefined && { lte: maxHeight }),
        },
      }),
      ...((minWeight !== undefined || maxWeight !== undefined) && {
        weight: {
          ...(minWeight !== undefined && { gte: minWeight }),
          ...(maxWeight !== undefined && { lte: maxWeight }),
        },
      }),
    };

    const [pokemon, total] = await Promise.all([
      prisma.pokemon.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.pokemon.count({ where }),
    ]);

    return NextResponse.json({
      data: pokemon,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching pokemon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    requireAuth(request);

    const body = await request.json();

    const result = createPokemonSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid input",
          details: z.treeifyError(result.error),
        },
        { status: 400 }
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

    return NextResponse.json(pokemon, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Error creating pokemon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
