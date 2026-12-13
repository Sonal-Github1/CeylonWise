import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";

// පරිශීලකයාගේ ප්‍රියතම ස්ථාන ලබාගැනීම
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const prisma = getPrismaClient();

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      include: {
        destination: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ favorites });
  } catch (error) {
    console.error("Favorites GET error:", error);

    return NextResponse.json(
      { error: "Failed to load favorites" },
      { status: 500 }
    );
  }
}

// ප්‍රියතම ස්ථානයක් එකතු කිරීම
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { destinationId } = body;

    if (
      typeof destinationId !== "string" ||
      !destinationId.trim()
    ) {
      return NextResponse.json(
        { error: "Valid destinationId is required" },
        { status: 400 }
      );
    }

    const prisma = getPrismaClient();

    const destination = await prisma.destination.findUnique({
      where: { id: destinationId },
    });

    if (!destination) {
      return NextResponse.json(
        { error: "Destination not found" },
        { status: 404 }
      );
    }

    const favorite = await prisma.favorite.upsert({
      where: {
        userId_destinationId: {
          userId: user.id,
          destinationId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        destinationId,
      },
      include: {
        destination: true,
      },
    });

    return NextResponse.json(favorite, { status: 201 });
  } catch (error) {
    console.error("Favorites POST error:", error);

    return NextResponse.json(
      { error: "Failed to add favorite" },
      { status: 500 }
    );
  }
}

// ප්‍රියතම ලැයිස්තුවෙන් ස්ථානයක් ඉවත් කිරීම
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { destinationId } = body;

    if (
      typeof destinationId !== "string" ||
      !destinationId.trim()
    ) {
      return NextResponse.json(
        { error: "Valid destinationId is required" },
        { status: 400 }
      );
    }

    const prisma = getPrismaClient();

    const result = await prisma.favorite.deleteMany({
      where: {
        userId: user.id,
        destinationId,
      },
    });

    return NextResponse.json({
      success: true,
      removed: result.count > 0,
    });
  } catch (error) {
    console.error("Favorites DELETE error:", error);

    return NextResponse.json(
      { error: "Failed to remove favorite" },
      { status: 500 }
    );
  }
}