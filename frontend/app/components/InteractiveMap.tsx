
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Lock, Unlock } from "lucide-react";

type WaypointValue =
  | string
  | {
      name?: string;
      title?: string;
      location?: string;
    };

type RecommendedLocation = {
  name: string;
  description?: string;
  category?: string;
  highlights?: WaypointValue[];
  waypoints?: WaypointValue[];
  day?: number;
  image?: string;
};

type MapPoint = {
  name: string;
  lat: number;
  lon: number;
  type: "destination" | "waypoint";
};

type RouteMetrics = {
  totalDistanceKm: number;
  estimatedDurationMinutes: number;
  waypointCount: number;
  message?: string;
};

export type RouteWeatherInsight = {
  status: "idle" | "loading" | "error" | "low" | "moderate" | "high";
  label: string;
  message: string;
  forecastDate?: string;
};

type RouteWeatherLocation = {
  name: string;
  temperatureC: number | null;
  currentPrecipitationMm: number | null;
  precipitationProbability: number | null;
  precipitationMm: number | null;
  date: string | null;
};

interface InteractiveMapProps {
  startPoint: string;
  destination?: string;
  waypoints?: string[];
  transportMode: "car" | "train" | "bus" | "bike";
  recommendedLocations?: RecommendedLocation[];
  selectedLocation?: RecommendedLocation | null;
  previousLocation?: RecommendedLocation | null;
  itineraryRoute?: string[] | null;
  onRouteMetrics?: (metrics: RouteMetrics) => void;
  onRouteWeather?: (insight: RouteWeatherInsight) => void;
}

declare global {
  interface Window {
    L?: any;
  }
}

const LEAFLET_CSS =
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

const LEAFLET_JS =
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

const SRI_LANKA_CENTER: [number, number] = [7.8731, 80.7718];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char] as string));
}

function normalizePlaceName(value: string) {
  return value
    .toLowerCase()
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L) {
      resolve();
      return;
    }

    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector(
      `script[src="${LEAFLET_JS}"]`
    ) as HTMLScriptElement | null;

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(), {
        once: true,
      });

      existingScript.addEventListener(
        "error",
        () => reject(new Error("Could not load Leaflet.")),
        { once: true }
      );

      return;
    }

    const script = document.createElement("script");
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Could not load Leaflet."));

    document.body.appendChild(script);
  });
}

// Use only the AI response's waypoints array.
// Do not include highlights, attractions or stops.
function getWaypointNames(
  location: RecommendedLocation | null | undefined
): string[] {
  if (!location || !Array.isArray(location.waypoints)) {
    return [];
  }

  const names = location.waypoints
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      if (item && typeof item === "object") {
        return (
          item.name ||
          item.title ||
          item.location ||
          ""
        ).trim();
      }

      return "";
    })
    .filter(Boolean);

  return Array.from(
    new Map(
      names.map((name) => [normalizePlaceName(name), name])
    ).values()
  );
}

function summarizeRouteWeather(
  locations: RouteWeatherLocation[]
): RouteWeatherInsight {
  const probabilities = locations
    .map((location) => location.precipitationProbability)
    .filter((value): value is number => value !== null);
  const rainfall = locations
    .map((location) => location.precipitationMm)
    .filter((value): value is number => value !== null);
  const currentRainfall = locations
    .map((location) => location.currentPrecipitationMm)
    .filter((value): value is number => value !== null);
  const temperatures = locations
    .map((location) => location.temperatureC)
    .filter((value): value is number => value !== null);

  if (
    probabilities.length === 0 &&
    rainfall.length === 0 &&
    currentRainfall.length === 0
  ) {
    throw new Error("No precipitation forecast data was returned.");
  }

  const highestProbability = Math.max(0, ...probabilities);
  const highestRainfall = Math.max(0, ...rainfall);
  const currentRainfallMax = Math.max(0, ...currentRainfall);
  const temperatureRange =
    temperatures.length > 0
      ? `${Math.min(...temperatures).toFixed(1)}–${Math.max(...temperatures).toFixed(1)}°C`
      : null;
  const wetLocations = locations
    .filter(
      (location) =>
        (location.precipitationProbability ?? 0) >= 60 ||
        (location.precipitationMm ?? 0) >= 5 ||
        (location.currentPrecipitationMm ?? 0) >= 1
    )
    .map((location) => location.name);
  const forecastDate =
    locations.find((location) => typeof location.date === "string")?.date ??
    undefined;
  const outlook =
    `Today's forecast covers ${locations.length} route stop${locations.length === 1 ? "" : "s"}: ` +
    `${temperatureRange ? `current temperature ${temperatureRange}, ` : ""}` +
    `rain chance up to ${Math.round(highestProbability)}% and rainfall up to ${highestRainfall.toFixed(1)} mm.`;

  if (wetLocations.length > 0) {
    return {
      status: "high",
      label: "Heavy rain possible",
      message: `${outlook} Higher rainfall is forecast near ${wetLocations.slice(0, 3).join(", ")}. Check conditions before travelling.`,
      forecastDate,
    };
  }

  if (
    highestProbability >= 30 ||
    highestRainfall >= 1 ||
    currentRainfallMax > 0
  ) {
    return {
      status: "moderate",
      label: "Showers possible",
      message: `${outlook} Rain is possible along this route; forecasts can change.`,
      forecastDate,
    };
  }

  return {
    status: "low",
    label: "Low rain forecast",
    message: `${outlook} Conditions can change, so check the local forecast before departure.`,
    forecastDate,
  };
}

function isRouteWeatherLocation(
  value: unknown
): value is RouteWeatherLocation {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const location = value as Record<string, unknown>;
  return (
    typeof location.name === "string" &&
    (location.temperatureC === null ||
      typeof location.temperatureC === "number") &&
    (location.currentPrecipitationMm === null ||
      typeof location.currentPrecipitationMm === "number") &&
    (location.precipitationProbability === null ||
      typeof location.precipitationProbability === "number") &&
    (location.precipitationMm === null ||
      typeof location.precipitationMm === "number") &&
    (location.date === null || typeof location.date === "string")
  );
}

async function geocodePlace(
  place: string
): Promise<{ lat: number; lon: number } | null> {
  try {
    const response = await fetch(
      `/api/geocode?place=${encodeURIComponent(
        `${place}, Sri Lanka`
      )}`
    );

    if (!response.ok) {
      console.error(
        `Geocoding failed for "${place}". HTTP ${response.status}`
      );
      return null;
    }

    const result = await response.json();
    if (!result.found) return null;

    const lat = Number(result.lat);
    const lon = Number(result.lon);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      (lat === 0 && lon === 0)
    ) {
      console.error("Invalid geocoding response:", place, result);
      return null;
    }

    return { lat, lon };
  } catch (error) {
    console.error(`Geocoding error for "${place}":`, error);
    return null;
  }
}

export default function InteractiveMap({
  startPoint,
  transportMode,
  recommendedLocations = [],
  selectedLocation = null,
  previousLocation = null,
  itineraryRoute = null,
  onRouteMetrics,
  onRouteWeather,
}: InteractiveMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);

  // Cache geocoding results so the same place is not repeatedly requested.
  const geocodeCache = useRef(
    new Map<string, Promise<{ lat: number; lon: number } | null>>()
  );

  const [mapReady, setMapReady] = useState(false);
  const [status, setStatus] = useState(
    "Loading free OpenStreetMap…"
  );
  const [failedNames, setFailedNames] = useState<string[]>([]);
  const [mapLocked, setMapLocked] = useState(true);

  const selectedName = selectedLocation?.name?.trim() || "";

  const selectedIndex = recommendedLocations.findIndex(
    (location) =>
      normalizePlaceName(location.name || "") ===
      normalizePlaceName(selectedName)
  );

  const previousName =
    previousLocation?.name?.trim() ||
    (selectedIndex > 0
      ? recommendedLocations[selectedIndex - 1]?.name?.trim()
      : "") ||
    (selectedIndex === 0 ? startPoint?.trim() : "") ||
    "";

  const waypointNames = getWaypointNames(selectedLocation);
  const waypointSignature = waypointNames.join("|");

  const recommendedSignature = recommendedLocations
    .map((location) => location.name)
    .join("|");

  const getCoordinates = (place: string) => {
    const key = normalizePlaceName(place);

    if (!geocodeCache.current.has(key)) {
      geocodeCache.current.set(key, geocodePlace(place));
    }

    return geocodeCache.current.get(key)!;
  };

  // Initialize Leaflet map.
  useEffect(() => {
    let cancelled = false;

    loadLeaflet()
      .then(() => {
        if (cancelled || !mapElement.current || mapRef.current) {
          return;
        }

        const L = window.L;

        const map = L.map(mapElement.current, {
          scrollWheelZoom: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
        }).setView(SRI_LANKA_CENTER, 7);

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          }
        ).addTo(map);

        mapRef.current = map;
        layerRef.current = L.layerGroup().addTo(map);

        setMapReady(true);
        setStatus("Map ready. Select an AI recommended destination.");

        window.setTimeout(() => {
          map.invalidateSize();
        }, 200);
      })
      .catch((error) => {
        setStatus(error.message || "Map could not be loaded.");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const toggleInteraction = mapLocked ? "disable" : "enable";
    map.dragging[toggleInteraction]();
    map.scrollWheelZoom[toggleInteraction]();
    map.touchZoom[toggleInteraction]();
    map.doubleClickZoom[toggleInteraction]();
    map.boxZoom[toggleInteraction]();
    map.keyboard[toggleInteraction]();
  }, [mapLocked, mapReady]);

  // Update map pins and calculate selected route metrics.
  useEffect(() => {
    if (!mapReady || !mapRef.current || !layerRef.current) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      const L = window.L;
      const map = mapRef.current;
      const markerLayer = layerRef.current;

      markerLayer.clearLayers();
      setFailedNames([]);

      let pinItems: {
        name: string;
        type: "destination" | "waypoint";
      }[] = [];

      if (itineraryRoute?.length) {
        pinItems = itineraryRoute.map((name) => ({
          name,
          type: "destination" as const,
        }));

        onRouteMetrics?.({
          totalDistanceKm: 0,
          estimatedDurationMinutes: 0,
          waypointCount: 0,
          message: "Loading saved itinerary route…",
        });
        setStatus("Loading itinerary route…");
      } else if (selectedLocation && selectedName) {
        // When a destination is selected, show only its own waypoints.
        const selectedWaypoints = getWaypointNames(selectedLocation);

        if (selectedWaypoints.length > 0) {
          pinItems = selectedWaypoints.map((name) => ({
            name,
            type: "waypoint" as const,
          }));
        } else {
          // If there are no waypoints, show only the selected destination.
          pinItems = [{
            name: selectedName,
            type: "destination",
          }];
        }

        onRouteMetrics?.({
          totalDistanceKm: 0,
          estimatedDurationMinutes: 0,
          waypointCount: selectedWaypoints.length,
          message: "Calculating route…",
        });

        setStatus(`Finding places for ${selectedName}…`);
      } else {
        // Before selection, show all AI recommended destinations.
        pinItems = recommendedLocations
          .map((location) => location.name?.trim())
          .filter((name): name is string => Boolean(name))
          .map((name) => ({
            name,
            type: "destination" as const,
          }));

        onRouteMetrics?.({
          totalDistanceKm: 0,
          estimatedDurationMinutes: 0,
          waypointCount: 0,
        });

        setStatus("Showing all AI recommended destinations.");
      }

      // Remove duplicate pins.
      const uniquePins = new Map<
        string,
        typeof pinItems[number]
      >();

      pinItems.forEach((item) => {
        const key = normalizePlaceName(item.name);
        if (!uniquePins.has(key)) {
          uniquePins.set(key, item);
        }
      });

      pinItems = Array.from(uniquePins.values());

      if (pinItems.length === 0) {
        setStatus("No recommended destinations are available to show.");
        map.setView(SRI_LANKA_CENTER, 7);
        return;
      }

      // Geocode all visible pins in parallel.
      const pinResults = await Promise.all(
        pinItems.map(async (item) => ({
          item,
          coordinates: await getCoordinates(item.name),
        }))
      );

      if (cancelled) return;

      const points: MapPoint[] = [];
      const failures: string[] = [];

      pinResults.forEach(({ item, coordinates }) => {
        if (coordinates) {
          points.push({
            name: item.name,
            lat: coordinates.lat,
            lon: coordinates.lon,
            type: item.type,
          });
        } else {
          failures.push(item.name);
        }
      });

      setFailedNames(failures);

      const redIcon = L.divIcon({
        className: "ceylonwise-red-pin",
        html: `
          <div style="
            width:30px;
            height:30px;
            background:#e53935;
            border:3px solid white;
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            box-shadow:0 2px 7px rgba(0,0,0,0.4);
            position:relative;
          ">
            <div style="
              width:9px;
              height:9px;
              background:white;
              border-radius:50%;
              position:absolute;
              top:8px;
              left:8px;
            "></div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30],
      });

      const bounds: [number, number][] = [];

      points.forEach((point, index) => {
        const marker = L.marker(
          [point.lat, point.lon],
          { icon: redIcon }
        ).addTo(markerLayer);

        const label =
          point.type === "waypoint"
            ? `WAYPOINT ${index + 1}`
            : "RECOMMENDED DESTINATION";

        marker.bindPopup(`
          <div style="
            min-width:170px;
            font-family:Arial,sans-serif;
            color:#24382e;
          ">
            <div style="
              font-size:10px;
              color:#a17b25;
              font-weight:700;
              margin-bottom:5px;
            ">
              ${label}
            </div>

            <strong style="font-size:14px">
              ${escapeHtml(point.name)}
            </strong>

            <p style="
              font-size:11px;
              color:#666;
              margin-top:7px;
            ">
              Click the pin to open this place in Google Maps.
            </p>
          </div>
        `);

        marker.on("click", () => {
          const url =
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${point.name}, Sri Lanka`
            )}`;

          window.open(url, "_blank", "noopener,noreferrer");
        });

        bounds.push([point.lat, point.lon]);
      });

      if (cancelled) return;

      if (bounds.length === 1) {
        map.setView(bounds[0], 12);
      } else if (bounds.length > 1) {
        map.fitBounds(L.latLngBounds(bounds), {
          padding: [40, 40],
          maxZoom: 11,
        });
      } else {
        map.setView(SRI_LANKA_CENTER, 7);
      }

      if (points.length > 0) {
        setStatus(
          selectedLocation
            ? `${points.length} place${points.length === 1 ? "" : "s"} pinned for ${selectedName}.`
            : `${points.length} recommended destination${points.length === 1 ? "" : "s"} pinned on the map.`
        );
      } else {
        setStatus("Could not locate the places to show on the map.");
      }

      if (itineraryRoute?.length) {
        const pointsByName = new Map(
          points.map((point) => [normalizePlaceName(point.name), point])
        );
        const routePoints = itineraryRoute
          .map((name) => pointsByName.get(normalizePlaceName(name)))
          .filter((point): point is MapPoint => Boolean(point));

        if (routePoints.length === 0) {
          onRouteWeather?.({
            status: "error",
            label: "Forecast unavailable",
            message: "No route locations could be found for a weather check.",
          });
        } else {
          const uniqueWeatherPoints = Array.from(
            new Map(
              routePoints.map((point) => [
                `${point.lat.toFixed(3)},${point.lon.toFixed(3)}`,
                point,
              ])
            ).values()
          );
          const weatherPoints =
            uniqueWeatherPoints.length <= 20
              ? uniqueWeatherPoints
              : Array.from({ length: 20 }, (_, index) =>
                  uniqueWeatherPoints[
                    Math.round(
                      (index * (uniqueWeatherPoints.length - 1)) / 19
                    )
                  ]
                );

          onRouteWeather?.({
            status: "loading",
            label: "Checking route weather…",
            message: `Loading today's forecast for ${weatherPoints.length} route stop${weatherPoints.length === 1 ? "" : "s"}.`,
          });

          void (async () => {
            try {
              const weatherResponse = await fetch("/api/weather", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  locations: weatherPoints.map((point) => ({
                    name: point.name,
                    latitude: point.lat,
                    longitude: point.lon,
                  })),
                }),
              });

              if (!weatherResponse.ok) {
                throw new Error(
                  `Weather service returned HTTP ${weatherResponse.status}.`
                );
              }

              const weatherPayload: unknown = await weatherResponse.json();
              const weatherRecord =
                typeof weatherPayload === "object" &&
                weatherPayload !== null &&
                !Array.isArray(weatherPayload)
                  ? weatherPayload as Record<string, unknown>
                  : null;
              const weatherLocations = weatherRecord?.locations;
              if (
                !Array.isArray(weatherLocations) ||
                !weatherLocations.every(isRouteWeatherLocation)
              ) {
                throw new Error("Weather service returned invalid forecast data.");
              }

              if (cancelled) return;
              onRouteWeather?.(summarizeRouteWeather(weatherLocations));
            } catch (error) {
              if (cancelled) return;
              console.error("Could not load route weather:", error);
              onRouteWeather?.({
                status: "error",
                label: "Forecast unavailable",
                message:
                  error instanceof Error
                    ? `${error.message} Please try again later.`
                    : "Could not load route weather. Please try again later.",
              });
            }
          })();
        }

        if (routePoints.length < 2) {
          onRouteMetrics?.({
            totalDistanceKm: 0,
            estimatedDurationMinutes: 0,
            waypointCount: Math.max(0, routePoints.length - 2),
            message: "Could not locate enough itinerary stops to calculate the route.",
          });
          setStatus("Could not locate enough itinerary stops to draw the route.");
          return;
        }

        try {
          const coordinates = routePoints
            .map((point) => `${point.lon},${point.lat}`)
            .join(";");
          const routingBase =
            transportMode === "bike"
              ? "https://routing.openstreetmap.de/routed-bike/route/v1/driving/"
              : "https://router.project-osrm.org/route/v1/driving/";
          const routeResponse = await fetch(
            `${routingBase}${coordinates}?overview=full&geometries=geojson`
          );

          if (!routeResponse.ok) {
            throw new Error(
              `Routing service returned HTTP ${routeResponse.status}.`
            );
          }

          const routeData = await routeResponse.json();
          const route = routeData.routes?.[0];
          const geometry = route?.geometry?.coordinates;
          if (
            routeData.code !== "Ok" ||
            !Array.isArray(geometry) ||
            geometry.length < 2
          ) {
            throw new Error(routeData.message || "No itinerary route was found.");
          }

          const totalDistanceKm = Number(route.distance) / 1000;
          const estimatedDurationMinutes = Number(route.duration) / 60;
          if (
            !Number.isFinite(totalDistanceKm) ||
            !Number.isFinite(estimatedDurationMinutes) ||
            totalDistanceKm <= 0 ||
            estimatedDurationMinutes <= 0
          ) {
            throw new Error("The routing service returned invalid route metrics.");
          }

          if (cancelled) return;

          const routeLine = L.polyline(
            geometry.map(([longitude, latitude]: [number, number]) => [
              latitude,
              longitude,
            ]),
            { color: "#C29B38", weight: 5, opacity: 0.85 }
          ).addTo(markerLayer);

          map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });
          let message = "Estimated using road routing.";
          if (transportMode === "bike") {
            message = "Estimated using bicycle routing.";
          } else if (transportMode === "bus") {
            message = "Bus travel time is approximated using road routing.";
          } else if (transportMode === "train") {
            message =
              "Road-distance reference only. Actual train distance and timetable may differ.";
          }
          onRouteMetrics?.({
            totalDistanceKm,
            estimatedDurationMinutes,
            waypointCount: Math.max(0, routePoints.length - 2),
            message,
          });
          setStatus(`Itinerary route displayed across ${routePoints.length} stops.`);
        } catch (error) {
          if (cancelled) return;

          console.error("Could not display itinerary route:", error);
          onRouteMetrics?.({
            totalDistanceKm: 0,
            estimatedDurationMinutes: 0,
            waypointCount: Math.max(0, routePoints.length - 2),
            message:
              error instanceof Error
                ? error.message
                : "Could not calculate the itinerary route.",
          });
          setStatus(
            error instanceof Error
              ? `Itinerary stops are shown, but the route could not be loaded: ${error.message}`
              : "Itinerary stops are shown, but the route could not be loaded."
          );
        }
      }

      // Calculate distance and time between previous and selected destinations.
      // This does not draw a route line on the map.
      if (
        !itineraryRoute?.length &&
        selectedLocation &&
        selectedName &&
        previousName
      ) {
        setStatus(
          `Calculating distance and time: ${previousName} → ${selectedName}…`
        );

        const [startCoordinates, endCoordinates] = await Promise.all([
          getCoordinates(previousName),
          getCoordinates(selectedName),
        ]);

        if (cancelled) return;

        if (!startCoordinates || !endCoordinates) {
          onRouteMetrics?.({
            totalDistanceKm: 0,
            estimatedDurationMinutes: 0,
            waypointCount: waypointNames.length,
            message:
              "Could not locate the previous or selected destination. Check the backend geocoding service.",
          });
          setStatus("Could not locate the route endpoints.");
          return;
        }

        try {
          // OSRM provides road estimates. Train mode is therefore shown
          // as a road-distance reference, not an actual rail timetable.
          const routingBase =
            transportMode === "bike"
              ? "https://routing.openstreetmap.de/routed-bike/route/v1/driving/"
              : "https://router.project-osrm.org/route/v1/driving/";

          const routeUrl =
            `${routingBase}` +
            `${startCoordinates.lon},${startCoordinates.lat};` +
            `${endCoordinates.lon},${endCoordinates.lat}` +
            "?overview=false";

          const routeResponse = await fetch(routeUrl);

          if (!routeResponse.ok) {
            throw new Error(
              `Routing service returned HTTP ${routeResponse.status}.`
            );
          }

          const routeData = await routeResponse.json();

          if (
            routeData.code !== "Ok" ||
            !Array.isArray(routeData.routes) ||
            routeData.routes.length === 0
          ) {
            throw new Error(
              routeData.message || "No route was found."
            );
          }

          const route = routeData.routes[0];

          const distanceKm = Number(route.distance) / 1000;
          const durationMinutes = Number(route.duration) / 60;

          if (
            !Number.isFinite(distanceKm) ||
            !Number.isFinite(durationMinutes) ||
            distanceKm <= 0 ||
            durationMinutes <= 0
          ) {
            throw new Error("The routing service returned invalid metrics.");
          }

          if (cancelled) return;

          let message = "Estimated using road routing.";

          if (transportMode === "bike") {
            message = "Estimated using bicycle routing.";
          } else if (transportMode === "bus") {
            message = "Bus travel time is approximated using road routing.";
          } else if (transportMode === "train") {
            message =
              "Road-distance reference only. Actual train distance and timetable may differ.";
          }

          onRouteMetrics?.({
            totalDistanceKm: distanceKm,
            estimatedDurationMinutes: durationMinutes,
            waypointCount: waypointNames.length,
            message,
          });

          setStatus(
            `Route metrics calculated: ${distanceKm.toFixed(1)} km.`
          );
        } catch (error) {
          if (cancelled) return;

          console.error("Route calculation failed:", error);

          onRouteMetrics?.({
            totalDistanceKm: 0,
            estimatedDurationMinutes: 0,
            waypointCount: waypointNames.length,
            message:
              error instanceof Error
                ? error.message
                : "Could not calculate distance and time. Please try again.",
          });

          setStatus("Could not calculate distance and time.");
        }
      } else if (selectedLocation && !previousName) {
        onRouteMetrics?.({
          totalDistanceKm: 0,
          estimatedDurationMinutes: 0,
          waypointCount: waypointNames.length,
          message: "Please enter a starting point to calculate the route.",
        });
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    mapReady,
    selectedName,
    previousName,
    waypointSignature,
    recommendedSignature,
    itineraryRoute,
    transportMode,
    startPoint,
    selectedLocation,
    onRouteMetrics,
    onRouteWeather,
  ]);

  return (
    <div className="relative w-full h-full min-h-[480px] bg-[#eef3ed]">
      <div
        ref={mapElement}
        className="absolute inset-0 z-0"
      />

      {mapLocked && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[400] cursor-default"
        />
      )}

      <button
        type="button"
        onClick={() => setMapLocked((locked) => !locked)}
        aria-pressed={!mapLocked}
        aria-label={mapLocked ? "Unlock map interactions" : "Lock map interactions"}
        className="absolute right-3 top-3 z-[1100] inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white/95 px-3 py-2 text-[11px] font-semibold text-[#1B3B2B] shadow-md transition hover:bg-white"
      >
        {mapLocked ? (
          <Lock className="h-3.5 w-3.5" />
        ) : (
          <Unlock className="h-3.5 w-3.5" />
        )}
        {mapLocked ? "Unlock map" : "Lock map"}
      </button>

      <div className="absolute left-3 top-3 z-[500] max-w-[85%] rounded-xl bg-white/95 px-3 py-2 text-[11px] font-semibold text-[#1B3B2B] shadow-md">
        {status}

        {failedNames.length > 0 && (
          <div className="mt-1 font-normal text-red-700">
            Not found: {failedNames.join(", ")}
          </div>
        )}
      </div>

      {selectedLocation && (
        <div className="absolute bottom-3 left-3 z-[500] rounded-lg bg-white/95 px-3 py-2 text-[10px] text-gray-700 shadow">
          <strong className="text-[#1B3B2B]">
            {selectedName}
          </strong>

          <span className="ml-2">
            {waypointNames.length > 0
              ? `${waypointNames.length} associated waypoints`
              : "Destination pin"}
          </span>
        </div>
      )}

      <div className="absolute bottom-3 right-3 z-[500] rounded-lg bg-white/95 px-2 py-1 text-[10px] text-gray-600 shadow">
        Free map · OpenStreetMap
      </div>
    </div>
  );
}
