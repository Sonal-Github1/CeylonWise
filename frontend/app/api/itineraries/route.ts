
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to save your itinerary." },
        { status: 401 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 },
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid itinerary data." },
        { status: 400 },
      );
    }

    const { itinerary, preferences } = body as {
      itinerary?: unknown;
      preferences?: unknown;
    };

    if (
      !itinerary ||
      typeof itinerary !== "object" ||
      Array.isArray(itinerary)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid itinerary data." },
        { status: 400 },
      );
    }

    const itineraryRecord = itinerary as Record<string, unknown>;
    if (
      typeof itineraryRecord.title !== "string" ||
      !itineraryRecord.title.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid itinerary data." },
        { status: 400 },
      );
    }

    const safePreferences =
      typeof preferences === "object" &&
      preferences !== null &&
      !Array.isArray(preferences)
        ? preferences as Record<string, unknown>
        : {};

    const serializedDetails = JSON.stringify({
      itinerary,
      preferences: safePreferences,
    });
    if (serializedDetails.length > 200_000) {
      return NextResponse.json(
        { success: false, message: "This itinerary is too large to save." },
        { status: 413 },
      );
    }

    const journeyVibe =
      typeof safePreferences.journeyVibeAndFeedback === "object" &&
      safePreferences.journeyVibeAndFeedback !== null
        ? safePreferences.journeyVibeAndFeedback as Record<string, unknown>
        : {};

    const title =
      typeof itineraryRecord.title === "string"
        ? itineraryRecord.title.trim()
        : "";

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
        title,
        groupType:
          typeof journeyVibe.groupCategory === "string"
            ? journeyVibe.groupCategory.slice(0, 80)
            : "Not specified",
        details: JSON.parse(serializedDetails) as Prisma.InputJsonValue,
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

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to remove a saved route." },
        { status: 401 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 },
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { success: false, message: "A valid itinerary ID is required." },
        { status: 400 },
      );
    }

    const itineraryId = (body as Record<string, unknown>).itineraryId;
    if (typeof itineraryId !== "string" || !itineraryId.trim()) {
      return NextResponse.json(
        { success: false, message: "A valid itinerary ID is required." },
        { status: 400 },
      );
    }

    const result = await getPrismaClient().itinerary.deleteMany({
      where: {
        id: itineraryId.trim(),
        userId: user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Saved route not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to remove saved route:", error);

    return NextResponse.json(
      { success: false, message: "Failed to remove saved route." },
      { status: 500 },
    );
  }
}

