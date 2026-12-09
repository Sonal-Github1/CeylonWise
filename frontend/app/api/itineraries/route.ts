import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save journeys." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!isRecord(body) || !isRecord(body.itinerary)) {
    return NextResponse.json({ error: "A valid itinerary is required." }, { status: 400 });
  }

  const { itinerary, preferences } = body;
  const title = itinerary.title;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) {
    return NextResponse.json({ error: "Enter a valid itinerary title." }, { status: 400 });
  }

  const safePreferences = isRecord(preferences) ? preferences : {};
  const journeyVibe = isRecord(safePreferences.journeyVibeAndFeedback)
    ? safePreferences.journeyVibeAndFeedback
    : {};
  const groupType =
    typeof journeyVibe.groupCategory === "string"
      ? journeyVibe.groupCategory.slice(0, 80)
      : "Not specified";
  const details = { itinerary, preferences: safePreferences };
  const serializedDetails = JSON.stringify(details);
  if (serializedDetails.length > 200_000) {
    return NextResponse.json({ error: "This itinerary is too large to save." }, { status: 413 });
  }

  const savedJourney = await getPrismaClient().itinerary.create({
    data: {
      title: title.trim(),
      groupType,
      details: JSON.parse(serializedDetails) as Prisma.InputJsonValue,
      userId: user.id,
    },
    select: { id: true, title: true, createdAt: true },
  });

  return NextResponse.json(
    {
      journey: {
        ...savedJourney,
        createdAt: savedJourney.createdAt.toISOString(),
      },
    },
    { status: 201 },
  );
}
