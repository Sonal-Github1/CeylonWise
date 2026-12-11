
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";

// GET - Fetch logged-in user's previous trips
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to view your trips." },
        { status: 401 },
      );
    }

    const trips = await getPrismaClient().previousTrip.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      trips: trips.map((trip) => ({
        ...trip,
        createdAt: trip.createdAt.toISOString(),
        startDate: trip.startDate?.toISOString() ?? null,
        endDate: trip.endDate?.toISOString() ?? null,
      })),
    });
  } catch (error) {
    console.error("Failed to fetch previous trips:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load previous trips." },
      { status: 500 },
    );
  }
}

// POST - Add a completed trip
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to add a trip." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { title, route, summary, startDate, endDate } = body;

    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Trip title is required." },
        { status: 400 },
      );
    }

    if (
      (startDate && Number.isNaN(Date.parse(startDate))) ||
      (endDate && Number.isNaN(Date.parse(endDate)))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid trip date." },
        { status: 400 },
      );
    }

    const trip = await getPrismaClient().previousTrip.create({
      data: {
        title: title.trim(),
        route: typeof route === "string" ? route : null,
        summary: typeof summary === "string" ? summary : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        userId: user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Previous trip added successfully.",
        trip: {
          ...trip,
          createdAt: trip.createdAt.toISOString(),
          startDate: trip.startDate?.toISOString() ?? null,
          endDate: trip.endDate?.toISOString() ?? null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to add previous trip:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add previous trip." },
      { status: 500 },
    );
  }
}
