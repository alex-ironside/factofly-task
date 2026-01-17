import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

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
