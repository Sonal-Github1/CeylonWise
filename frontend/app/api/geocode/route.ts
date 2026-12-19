import { NextRequest, NextResponse } from "next/server";
import { geocodePlace, reverseGeocode } from "@/lib/geocoding";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const latitudeValue = searchParams.get("latitude");
  const longitudeValue = searchParams.get("longitude");

  if (latitudeValue !== null || longitudeValue !== null) {
    const latitude = Number(latitudeValue);
    const longitude = Number(longitudeValue);
    if (
      latitudeValue === null ||
      longitudeValue === null ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { found: false, message: "Valid latitude and longitude are required." },
        { status: 400 }
      );
    }

    try {
      const location = await reverseGeocode(latitude, longitude);
      return NextResponse.json({
        found: Boolean(location),
        location,
      });
    } catch (error) {
      console.error("Reverse place lookup failed:", error);
      return NextResponse.json(
        {
          found: false,
          message:
            error instanceof Error
              ? error.message
              : "Could not look up your location.",
        },
        { status: 502 }
      );
    }
  }

  const place = searchParams.get("place")?.trim() || "";
  if (place.length < 2 || place.length > 160) {
    return NextResponse.json(
      { found: false, message: "Place must be between 2 and 160 characters." },
      { status: 400 }
    );
  }

  try {
    return NextResponse.json(await geocodePlace(place));
  } catch (error) {
    console.error("Place lookup failed:", error);
    return NextResponse.json(
      {
        found: false,
        message:
          error instanceof Error
            ? error.message
            : "Place lookup failed. Please try again.",
      },
      { status: 502 }
    );
  }
}
