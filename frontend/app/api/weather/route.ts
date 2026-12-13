import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type WeatherLocation = {
  name: string;
  latitude: number;
  longitude: number;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function numericValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid weather request." },
      { status: 400 }
    );
  }

  const locationsValue = asRecord(body)?.locations;
  if (
    !Array.isArray(locationsValue) ||
    locationsValue.length === 0 ||
    locationsValue.length > 20
  ) {
    return NextResponse.json(
      { message: "Provide between 1 and 20 route locations." },
      { status: 400 }
    );
  }

  const locations: WeatherLocation[] = [];
  for (const value of locationsValue) {
    const location = asRecord(value);
    const latitude = location?.latitude;
    const longitude = location?.longitude;
    if (
      typeof location?.name !== "string" ||
      location.name.trim().length === 0 ||
      location.name.length > 160 ||
      typeof latitude !== "number" ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      typeof longitude !== "number" ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { message: "A route location contains invalid data." },
        { status: 400 }
      );
    }

    locations.push({
      name: location.name.trim(),
      latitude,
      longitude,
    });
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set(
    "latitude",
    locations.map((location) => location.latitude.toFixed(4)).join(",")
  );
  url.searchParams.set(
    "longitude",
    locations.map((location) => location.longitude.toFixed(4)).join(",")
  );
  url.searchParams.set(
    "current",
    "temperature_2m,precipitation,weather_code"
  );
  url.searchParams.set(
    "daily",
    "precipitation_probability_max,precipitation_sum,weather_code"
  );
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("timezone", "auto");

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}.`);
    }

    const responseBody: unknown = await response.json();
    const forecasts = Array.isArray(responseBody)
      ? responseBody
      : [responseBody];
    if (forecasts.length !== locations.length) {
      throw new Error("Open-Meteo returned an incomplete route forecast.");
    }

    const results = forecasts.map((value, index) => {
      const forecast = asRecord(value);
      const current = asRecord(forecast?.current);
      const daily = asRecord(forecast?.daily);
      const dailyTimes = daily?.time;
      const precipitationProbability = daily?.precipitation_probability_max;
      const precipitationSum = daily?.precipitation_sum;

      return {
        name: locations[index].name,
        temperatureC: numericValue(current?.temperature_2m),
        currentPrecipitationMm: numericValue(current?.precipitation),
        precipitationProbability:
          Array.isArray(precipitationProbability)
            ? numericValue(precipitationProbability[0])
            : null,
        precipitationMm:
          Array.isArray(precipitationSum)
            ? numericValue(precipitationSum[0])
            : null,
        date:
          Array.isArray(dailyTimes) && typeof dailyTimes[0] === "string"
            ? dailyTimes[0]
            : null,
      };
    });

    if (
      results.every(
        (result) =>
          result.precipitationProbability === null &&
          result.precipitationMm === null &&
          result.currentPrecipitationMm === null
      )
    ) {
      throw new Error("Open-Meteo returned no precipitation forecast data.");
    }

    return NextResponse.json({ locations: results });
  } catch (error) {
    console.error("Route weather lookup failed:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Could not load route weather.",
      },
      { status: 502 }
    );
  }
}
