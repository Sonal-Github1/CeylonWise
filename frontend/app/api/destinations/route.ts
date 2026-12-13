
import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const prisma = getPrismaClient();

    const destinations = await prisma.destination.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json(destinations);
  } catch (error) {
    console.error("Destinations GET error:", error);
    return NextResponse.json(
      { error: "Failed to load destinations" },
      { status: 500 }
    );
  }
}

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
    const prisma = getPrismaClient();

    const locations = Array.isArray(body.locations)
      ? body.locations
      : [body];

    const savedDestinations = [];

    for (const location of locations) {
      const name = String(location.name || "").trim();

      if (!name) continue;

      // Reuse existing destination to prevent duplicates.
      const existing = await prisma.destination.findUnique({
        where: { name },
      });

      if (existing) {
        savedDestinations.push(existing);
        continue;
      }

      // Get coordinates from the existing Python geocoding API.
      const geoResponse = await fetch(
        `http://localhost:8000/api/geocode?place=${encodeURIComponent(
          `${name}, Sri Lanka`
        )}`,
        { cache: "no-store" }
      );

      if (!geoResponse.ok) continue;

      const geoData = await geoResponse.json();

      if (!geoData.found) continue;

      try {
        const destination = await prisma.destination.create({
          data: {
            name,
            description: String(location.description || ""),
            latitude: Number(geoData.lat),
            longitude: Number(geoData.lon),
            categoryTags: [
              String(location.category || "Other"),
            ],
            budgetLevel: 2,
            bestSeason: "Year-round",
          },
        });

        savedDestinations.push(destination);
      } catch (error) {
        // Another request may have created the same destination.
        const duplicate = await prisma.destination.findUnique({
          where: { name },
        });

        if (duplicate) {
          savedDestinations.push(duplicate);
        } else {
          throw error;
        }
      }
    }

    return NextResponse.json({
      success: true,
      destinations: savedDestinations,
    });
  } catch (error) {
    console.error("Destinations POST error:", error);

    return NextResponse.json(
      { success: false, error: "Failed to save destinations" },
      { status: 500 }
    );
  }
}
