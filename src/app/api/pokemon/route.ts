import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const allowedLimits = [10, 20, 50];
    const limit = allowedLimits.includes(Number(limitParam))
      ? Number(limitParam)
      : 10;

    const page = Math.max(1, Number(pageParam) || 1);
    const skip = (page - 1) * limit;

    const [pokemon, total] = await Promise.all([
      prisma.pokemon.findMany({
        skip,
        take: limit,
      }),
      prisma.pokemon.count(),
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
