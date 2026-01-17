import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/authMiddleware";

const updatePokemonSchema = z.object({
  name: z.string().min(1).optional(),
  height: z.number().int().positive().optional(),
  weight: z.number().int().positive().optional(),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const pokemon = await prisma.pokemon.findUnique({
      where: { id },
    });

    if (!pokemon) {
      return NextResponse.json({ error: "Pokemon not found" }, { status: 404 });
    }

    return NextResponse.json(pokemon);
  } catch (error) {
    console.error("Error fetching pokemon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    requireAuth(request);

    const { id } = await params;
    const body = await request.json();

    const result = updatePokemonSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid input",
          details: z.treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const existingPokemon = await prisma.pokemon.findUnique({
      where: { id },
    });

    if (!existingPokemon) {
      return NextResponse.json({ error: "Pokemon not found" }, { status: 404 });
    }

    if (!existingPokemon.isCustom) {
      return NextResponse.json(
        { error: "Only custom Pokemon can be edited" },
        { status: 403 }
      );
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
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updatedPokemon);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Error updating pokemon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    requireAuth(request);

    const { id } = await params;

    const existingPokemon = await prisma.pokemon.findUnique({
      where: { id },
    });

    if (!existingPokemon) {
      return NextResponse.json({ error: "Pokemon not found" }, { status: 404 });
    }

    if (!existingPokemon.isCustom) {
      return NextResponse.json(
        { error: "Only custom Pokemon can be deleted" },
        { status: 403 }
      );
    }

    await prisma.pokemon.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Pokemon deleted successfully" });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Error deleting pokemon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
