export type GeocodingResult =
  | {
      found: false;
      place: string;
    }
  | {
      found: true;
      place: string;
      lat: number;
      lon: number;
      display_name: string;
    };

const cache = new Map<string, GeocodingResult>();
const inFlight = new Map<string, Promise<GeocodingResult>>();
const reverseCache = new Map<string, string | null>();
const reverseInFlight = new Map<string, Promise<string | null>>();
let requestQueue: Promise<void> = Promise.resolve();
let lastRequestAt = 0;

async function lookupPlace(place: string): Promise<GeocodingResult> {
  const request = requestQueue.then(async () => {
    const waitMs = Math.max(0, 1000 - (Date.now() - lastRequestAt));
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastRequestAt = Date.now();

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", place);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("countrycodes", "lk");

    const response = await fetch(url, {
      headers: {
        "User-Agent": "CeylonWise-SriLankaTravelPlanner/1.0",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new Error(`OpenStreetMap lookup returned HTTP ${response.status}.`);
    }

    const results: unknown = await response.json();
    if (!Array.isArray(results) || results.length === 0) {
      const result: GeocodingResult = { found: false, place };
      cache.set(place.toLowerCase(), result);
      return result;
    }

    const firstResult = results[0] as Record<string, unknown>;
    const lat = Number(firstResult.lat);
    const lon = Number(firstResult.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error("OpenStreetMap returned invalid coordinates.");
    }

    const result: GeocodingResult = {
      found: true,
      place,
      lat,
      lon,
      display_name:
        typeof firstResult.display_name === "string"
          ? firstResult.display_name
          : place,
    };
    cache.set(place.toLowerCase(), result);
    return result;
  });

  requestQueue = request.then(
    () => undefined,
    () => undefined
  );
  return request;
}

export function geocodePlace(place: string): Promise<GeocodingResult> {
  const cleanPlace = place.trim();
  const key = cleanPlace.toLowerCase();
  const cachedResult = cache.get(key);
  if (cachedResult) return Promise.resolve(cachedResult);

  const pendingRequest = inFlight.get(key);
  if (pendingRequest) return pendingRequest;

  const request = lookupPlace(cleanPlace).finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, request);
  return request;
}

async function lookupAddress(
  latitude: number,
  longitude: number
): Promise<string | null> {
  const request = requestQueue.then(async () => {
    const waitMs = Math.max(0, 1000 - (Date.now() - lastRequestAt));
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastRequestAt = Date.now();

    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("lat", String(latitude));
    url.searchParams.set("lon", String(longitude));
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("zoom", "10");
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url, {
      headers: {
        "User-Agent": "CeylonWise-SriLankaTravelPlanner/1.0",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new Error(
        `OpenStreetMap reverse lookup returned HTTP ${response.status}.`
      );
    }

    const result: unknown = await response.json();
    if (typeof result !== "object" || result === null || Array.isArray(result)) {
      return null;
    }

    const data = result as Record<string, unknown>;
    const address =
      typeof data.address === "object" &&
      data.address !== null &&
      !Array.isArray(data.address)
        ? data.address as Record<string, unknown>
        : {};
    const locality = [
      address.city,
      address.town,
      address.village,
      address.municipality,
      address.suburb,
    ].find((value): value is string => typeof value === "string");
    const region =
      typeof address.state === "string" ? address.state : undefined;
    const displayName =
      typeof data.display_name === "string" ? data.display_name : "";
    const locationName = locality
      ? [locality, region].filter(Boolean).join(", ")
      : displayName.split(",").slice(0, 2).join(",").trim();

    return locationName || null;
  });

  requestQueue = request.then(
    () => undefined,
    () => undefined
  );
  return request;
}

export function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string | null> {
  const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  if (reverseCache.has(key)) {
    return Promise.resolve(reverseCache.get(key) ?? null);
  }

  const pendingRequest = reverseInFlight.get(key);
  if (pendingRequest) return pendingRequest;

  const request = lookupAddress(latitude, longitude)
    .then((location) => {
      reverseCache.set(key, location);
      return location;
    })
    .finally(() => {
      reverseInFlight.delete(key);
    });
  reverseInFlight.set(key, request);
  return request;
}
