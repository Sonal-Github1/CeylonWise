
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // Verify the logged-in user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to save your itinerary." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { itinerary, preferences } = body;

    // Validate the AI-generated itinerary
    if (
      !itinerary ||
      typeof itinerary !== "object" ||
      Array.isArray(itinerary) ||
      typeof itinerary.title !== "string" ||
      !itinerary.title.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid itinerary data." },
        { status: 400 },
      );
    }

    if (
      preferences !== undefined &&
      (preferences === null ||
        typeof preferences !== "object" ||
        Array.isArray(preferences))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid travel preferences." },
        { status: 400 },
      );
    }

    const savedItinerary = await getPrismaClient().itinerary.create({
      data: {
        title: itinerary.title.trim(),
        groupType:
          typeof preferences?.journeyVibeAndFeedback?.groupCategory === "string"
            ? preferences.journeyVibeAndFeedback.groupCategory
            : "Not specified",
        details: {
          itinerary,
          preferences: preferences ?? {},
        },
        userId: user.id,
      },
      select: {
        id: true,
        title: true,
        groupType: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Itinerary saved successfully.",
        itinerary: {
          ...savedItinerary,
          createdAt: savedItinerary.createdAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save itinerary:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save itinerary." },
      { status: 500 },
    );
  }
}



export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to view your itineraries." },
        { status: 401 },
      );
    }

    const itineraries = await getPrismaClient().itinerary.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        title: true,
        groupType: true,
        createdAt: true,
        details: true,
      },
    });

    return NextResponse.json({
      success: true,
      itineraries: itineraries.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch itineraries:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load itineraries." },
      { status: 500 },
    );
  }
}

