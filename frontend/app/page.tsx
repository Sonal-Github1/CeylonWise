
"use client";

import { startTransition, useState, useEffect, useMemo, useRef } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import Navbar from './components/Navbar';
import {
  MapPin, Navigation, Route, Car, Train, Bus, Bike, Plus,
  Sparkles, Layers, Calculator, X, CloudSun
} from 'lucide-react';
import InteractiveMap, {
  type RouteWeatherInsight,
} from './components/InteractiveMap';

type RouteMetrics = {
  totalDistanceKm: number;
  estimatedDurationMinutes: number;
  waypointCount: number;
  message?: string;
};

type HomeWeather = {
  temperatureC: number | null;
  precipitationProbability: number | null;
  precipitationMm: number | null;
  date: string | null;
};

type PresetBudgetTier = "Budget-Friendly" | "Moderate" | "Luxury";
type PresetTransportMode = "car" | "train" | "bus" | "bike";
type BudgetItem = {
  id: string;
  name: string;
  cost: number;
  days: number;
};

const TRAVEL_STYLES = [
  'Cultural & Heritage',
  'Wildlife & Nature',
  'Hill Country & Scenic',
  'Beach & Coastal',
  'Adventure & Hiking',
];
const GROUP_CATEGORIES = ['Couple', 'Family', 'Solo Traveller', 'Friends Group'];
const BUDGET_LEVELS = ['Budget-Friendly', 'Moderate', 'Luxury'];

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function getSavedPlaceName(location: unknown): string {
  if (typeof location === "string") return location.trim();

  const place = asRecord(location);
  const name = place?.name ?? place?.place ?? place?.title;
  return typeof name === "string" ? name.trim() : "";
}

const PRESET_DAILY_RATES: Record<
  PresetBudgetTier,
  {
    accommodationPerPersonNight: number;
    foodPerPersonDay: number;
    activitiesPerPersonDay: number;
    carPerGroupDay: number;
    transportPerPersonDay: {
      train: number;
      bus: number;
      bike: number;
    };
  }
> = {
  "Budget-Friendly": {
    accommodationPerPersonNight: 20,
    foodPerPersonDay: 15,
    activitiesPerPersonDay: 12,
    carPerGroupDay: 40,
    transportPerPersonDay: { train: 12, bus: 8, bike: 20 },
  },
  Moderate: {
    accommodationPerPersonNight: 50,
    foodPerPersonDay: 30,
    activitiesPerPersonDay: 25,
    carPerGroupDay: 85,
    transportPerPersonDay: { train: 25, bus: 15, bike: 35 },
  },
  Luxury: {
    accommodationPerPersonNight: 120,
    foodPerPersonDay: 65,
    activitiesPerPersonDay: 60,
    carPerGroupDay: 180,
    transportPerPersonDay: { train: 45, bus: 30, bike: 60 },
  },
};

function buildPresetCostItems(
  budgetTier: string,
  transportMode: PresetTransportMode,
  duration: string,
  travellerCount: number
): BudgetItem[] {
  const rates =
    budgetTier === "Budget-Friendly" ||
    budgetTier === "Moderate" ||
    budgetTier === "Luxury"
      ? PRESET_DAILY_RATES[budgetTier]
      : PRESET_DAILY_RATES.Moderate;
  const parsedDays = Number.parseInt(duration, 10);
  const days = Number.isFinite(parsedDays) ? Math.max(1, parsedDays) : 1;
  const travellers = Math.max(1, travellerCount);
  const nights = Math.max(0, days - 1);
  const transportCost =
    transportMode === "car"
      ? rates.carPerGroupDay * days
      : rates.transportPerPersonDay[transportMode] * travellers * days;
  const items: BudgetItem[] = [];

  if (nights > 0) {
    items.push({
      id: "preset-accommodation",
      name: "Accommodation",
      cost: rates.accommodationPerPersonNight * travellers,
      days: nights,
    });
  }

  items.push(
    {
      id: "preset-transport",
      name:
        transportMode === "car"
          ? "Car transport & fuel"
          : transportMode === "bike"
            ? "Bicycle hire & transport"
            : `${transportMode === "train" ? "Train" : "Bus"} fares`,
      cost: transportCost,
      days: 1,
    },
    {
      id: "preset-food",
      name: "Food & dining",
      cost: rates.foodPerPersonDay * travellers,
      days,
    },
    {
      id: "preset-activities",
      name: "Activities & entry fees",
      cost: rates.activitiesPerPersonDay * travellers * days,
      days: 1,
    }
  );

  return items;
}

export default function Home() {
    const [favoriteNames, setFavoriteNames] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<{ name: string } | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [currentLocation, setCurrentLocation] = useState("");
  const [locationError, setLocationError] = useState("");
  const [weatherStatus, setWeatherStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [homeWeather, setHomeWeather] = useState<HomeWeather | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const privacyDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Unable to load your profile.");
        }

        const payload: unknown = await response.json();
        const user = asRecord(asRecord(payload)?.user);
        if (active && typeof user?.name === "string") {
          setCurrentUser({ name: user.name });
        }
      } catch (error) {
        console.error("Failed to load the signed-in user:", error);
      }
    }

    void loadCurrentUser();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const response = await fetch("/api/favorites");

        if (!response.ok) return;

        const data = await response.json();

        setFavoriteNames(
          (data.favorites || []).map(
            (favorite: any) => favorite.destination.name
          )
        );
      } catch (error) {
        console.error("Failed to load favorites:", error);
      }
    }

    loadFavorites();
  }, []);

  useEffect(() => {
    const dialog = privacyDialogRef.current;
    if (!dialog) return;

    if (privacyOpen && !dialog.open) {
      dialog.showModal();
    } else if (!privacyOpen && dialog.open) {
      dialog.close();
    }
  }, [privacyOpen]);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [journeySaveStatus, setJourneySaveStatus] = useState<
    'saved' | 'sign-in' | 'error' | null
  >(null);
  const [itinerary, setItinerary] = useState<any>(null);
  const [savingItinerary, setSavingItinerary] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [items, setItems] = useState<any[]>([]);

  const exchangeRates: Record<string, number> = {
    USD: 1,
    EUR: 0.86,
    GBP: 0.75,
    LKR: 305,
  };

  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    LKR: 'Rs. ',
  };

  const convertCurrency = (amount: number) =>
    amount * exchangeRates[baseCurrency];

  const formatCurrency = (amount: number) => {
    const convertedAmount = convertCurrency(amount);
    return `${currencySymbols[baseCurrency]}${convertedAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatUSD = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const [userFeedback, setUserFeedback] = useState('');
  const [selectedTravelStyles, setSelectedTravelStyles] = useState([
    'Cultural & Heritage',
  ]);
  const [groupCategory, setGroupCategory] = useState('Couple');
  const [budgetLevel, setBudgetLevel] = useState('Moderate');
  const [durationDays, setDurationDays] = useState('1 Days');
  const [numberOfPeople, setNumberOfPeople] = useState('4');

  const [metrics, setMetrics] = useState({
    totalDistanceKm: 0,
    estimatedDurationHours: 0
  });

  const [selectedRouteMetrics, setSelectedRouteMetrics] =
    useState<RouteMetrics | null>(null);
  const [routeWeatherInsight, setRouteWeatherInsight] =
    useState<RouteWeatherInsight>({
      status: "idle",
      label: "No route selected",
      message: "Generate or open a route to see today’s rain forecast for its stops.",
    });

  const [selectedLocationIndex, setSelectedLocationIndex] =
    useState<number | null>(null);

  const [startPoint, setStartPoint] = useState('');
  const [destination, setDestination] = useState('');
  const [transportMode, setTransportMode] =
    useState<'car' | 'train' | 'bus' | 'bike'>('car');
  const [waypoints, setWaypoints] = useState<string[]>([]);
  const [newWaypoint, setNewWaypoint] = useState('');

  useEffect(() => {
    const storageKey = "ceylonwise_selected_itinerary";

    try {
      const savedRouteJson = sessionStorage.getItem(storageKey);
      if (!savedRouteJson) return;

      const savedRoute = asRecord(JSON.parse(savedRouteJson));
      const details = asRecord(savedRoute?.details);
      const savedItinerary = asRecord(details?.itinerary);
      if (!savedItinerary || !Array.isArray(savedItinerary.locations)) {
        throw new Error("Saved itinerary does not contain any locations.");
      }

      const locationNames = savedItinerary.locations
          .map(getSavedPlaceName)
          .filter(Boolean);

      if (locationNames.length === 0) {
        throw new Error("Saved itinerary does not contain any named locations.");
      }

      const preferences = asRecord(details?.preferences);
      const routeControl = asRecord(preferences?.routeAndWaypointControl);
      const savedVibe = asRecord(preferences?.journeyVibeAndFeedback);
      const savedTravelStyle = savedVibe?.travelStyle;
      const savedGroupCategory = savedVibe?.groupCategory;
      const savedBudgetLevel = savedVibe?.budgetTier;
      const savedDuration = savedVibe?.duration;
      const savedNumberOfPeople = savedVibe?.numberOfPeople;
      const restoredTravelStyles = (
        Array.isArray(savedTravelStyle)
          ? savedTravelStyle
          : typeof savedTravelStyle === "string"
            ? savedTravelStyle.split(",")
            : []
      )
        .filter((style: unknown): style is string => typeof style === "string")
        .map((style: string) => style.trim())
        .filter((style: string) => TRAVEL_STYLES.includes(style));
      const savedStartPoint =
          typeof routeControl?.startingPoint === "string"
            ? routeControl.startingPoint.trim()
          : "";
      const savedDestination =
          typeof routeControl?.finalDestination === "string"
            ? routeControl.finalDestination.trim()
          : "";
      const savedWaypoints = Array.isArray(routeControl?.waypoints)
        ? routeControl.waypoints.filter(
            (waypoint: unknown): waypoint is string =>
              typeof waypoint === "string" && Boolean(waypoint.trim())
          )
        : [];
      const savedTransportMode = routeControl?.transportMode;

      startTransition(() => {
        setItinerary(savedItinerary);
        setItems(
          Array.isArray(savedItinerary.cost_items)
            ? savedItinerary.cost_items
            : []
        );
        setStartPoint(savedStartPoint);
        setDestination(savedDestination);
        setWaypoints(savedWaypoints);
        if (restoredTravelStyles.length > 0) {
          setSelectedTravelStyles(restoredTravelStyles);
        }
        if (
          typeof savedGroupCategory === "string" &&
          GROUP_CATEGORIES.includes(savedGroupCategory)
        ) {
          setGroupCategory(savedGroupCategory);
        }
        if (
          typeof savedBudgetLevel === "string" &&
          BUDGET_LEVELS.includes(savedBudgetLevel)
        ) {
          setBudgetLevel(savedBudgetLevel);
        }
        if (typeof savedDuration === "string" && savedDuration.trim()) {
          setDurationDays(savedDuration.trim());
        }
        if (
          typeof savedNumberOfPeople === "number" &&
          Number.isFinite(savedNumberOfPeople) &&
          savedNumberOfPeople > 0
        ) {
          setNumberOfPeople(String(savedNumberOfPeople));
        }
        if (
          savedTransportMode === "car" ||
          savedTransportMode === "train" ||
          savedTransportMode === "bus" ||
          savedTransportMode === "bike"
        ) {
          setTransportMode(savedTransportMode);
        }
        setSelectedLocationIndex(0);
      });
      sessionStorage.removeItem(storageKey);
    } catch (error) {
      console.error("Could not load the selected saved itinerary:", error);
      sessionStorage.removeItem(storageKey);
    }
  }, []);

  const recommendedLocations = Array.isArray(itinerary?.locations)
    ? itinerary.locations
    : [];
  const itineraryRoute = useMemo(
    () => {
      const locations = Array.isArray(itinerary?.locations)
        ? itinerary.locations
        : [];
      return itinerary && locations.length > 0
        ? [
            startPoint.trim(),
            ...waypoints,
            ...locations.map(getSavedPlaceName),
            destination.trim(),
          ].filter(Boolean)
        : null;
    },
    [itinerary, startPoint, waypoints, destination]
  );

  const selectedLocation =
    selectedLocationIndex !== null
      ? recommendedLocations[selectedLocationIndex] || null
      : null;
      const [savingTrip, setSavingTrip] = useState(false);
      const [tripSaveMessage, setTripSaveMessage] = useState("");

  const previousLocation =
    selectedLocationIndex !== null && selectedLocationIndex > 0
      ? recommendedLocations[selectedLocationIndex - 1]
      : selectedLocationIndex === 0 && startPoint.trim()
        ? { name: startPoint.trim() }
        : null;

  const selectedWaypointCount =
    selectedLocation && Array.isArray(selectedLocation.waypoints)
      ? selectedLocation.waypoints.length
      : 0;

  const buildUserInputsPayload = () => ({
    journeyVibeAndFeedback: {
      prompt: userFeedback,
      travelStyle: selectedTravelStyles.join(", "),
      groupCategory: groupCategory,
      numberOfPeople:
        groupCategory === 'Family' || groupCategory === 'Friends Group'
          ? Number(numberOfPeople) || 1
          : groupCategory === 'Couple'
            ? 2
            : 1,
      budgetTier: budgetLevel,
      duration: durationDays,
    },
    routeAndWaypointControl: {
      transportMode: transportMode,
      startingPoint: startPoint,
      finalDestination: destination,
      waypoints: waypoints,
    },
    timestamp: new Date().toISOString(),
  });

  // Add AI recommended destination to Favorites
  const handleAddFavorite = async (place: any) => {
    try {
      const response = await fetch("/api/destinations");

      if (!response.ok) {
        throw new Error("Could not load destinations");
      }

      const destinations = await response.json();

      const savedDestination = destinations.find(
        (item: any) => item.name === place.name
      );

      if (!savedDestination) {
        alert("Destination not found. Please generate the itinerary again.");
        return;
      }

      const saveResponse = await fetch("/api/favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destinationId: savedDestination.id,
        }),
      });

      if (saveResponse.status === 401) {
        alert("Please login to add favorites.");
        return;
      }

      if (!saveResponse.ok) {
        const errorData = await saveResponse.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to save favorite");
      }

      setFavoriteNames((previous) =>
  previous.includes(place.name)
    ? previous
    : [...previous, place.name]
);
    } catch (error) {
      console.error("Favorite error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Could not save favorite. Please try again."
      );
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMessage("");
    setJourneySaveStatus(null);
    setItinerary(null);
    setItems([]);
    setMetrics({ totalDistanceKm: 0, estimatedDurationHours: 0 });
    setSelectedLocationIndex(null);
    setSelectedRouteMetrics(null);
    setRouteWeatherInsight({
      status: "idle",
      label: "No route selected",
      message: "Generate or open a route to see today’s rain forecast for its stops.",
    });

    const payload = buildUserInputsPayload();
    console.log("Generated JSON Payload:", JSON.stringify(payload, null, 2));

    try {
      const response = await fetch("http://localhost:8000/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.detail || data.message ||
          `Backend request failed (${response.status}).`
        );
      }

      const resultObj = data.optimizedItinerary;

      if (
        !resultObj ||
        !Array.isArray(resultObj.locations) ||
        !Array.isArray(resultObj.days)
      ) {
        throw new Error(
          "The AI response did not include recommended locations and a day-by-day itinerary."
        );
      }

      setItinerary(resultObj);

      const destinationResponse = await fetch("/api/destinations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          locations: resultObj.locations,
        }),
      });

      if (!destinationResponse.ok) {
        console.error(
          "Failed to save AI destinations:",
          await destinationResponse.text()
        );
      }

      const receivedItems = Array.isArray(resultObj.cost_items)
        ? resultObj.cost_items
        : Array.isArray(data.cost_items)
          ? data.cost_items
          : [];

      setItems(receivedItems);

      if (data.metrics) {
        setMetrics({
          totalDistanceKm: Number(data.metrics.totalDistanceKm) || 0,
          estimatedDurationHours:
            Number(data.metrics.estimatedDurationHours) || 0,
        });
      }

      try {
        const saveResponse = await fetch('/api/itineraries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itinerary: resultObj, preferences: payload }),
        });

        if (saveResponse.status === 401) {
          setJourneySaveStatus('sign-in');
        } else if (!saveResponse.ok) {
          throw new Error(`Journey save failed (${saveResponse.status}).`);
        } else {
          setJourneySaveStatus('saved');
        }
      } catch (saveError) {
        console.error('Failed to save generated journey:', saveError);
        setJourneySaveStatus('error');
      }

      console.log("Personalized AI itinerary generated:", resultObj);
      console.log("AI budget items:", receivedItems);

    } catch (error) {
      console.error("Failed to generate AI recommendations:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not generate recommendations. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClearItinerary = () => {
    setItinerary(null);
    setItems([]);
    setSelectedLocationIndex(null);
    setSelectedRouteMetrics(null);
    setRouteWeatherInsight({
      status: "idle",
      label: "No route selected",
      message: "Generate or open a route to see today’s rain forecast for its stops.",
    });
    setMetrics({ totalDistanceKm: 0, estimatedDurationHours: 0 });
    setJourneySaveStatus(null);
    setSaveMessage("");
    setTripSaveMessage("");
    setErrorMessage("");
  };

  const handleSaveItinerary = async () => {
    if (!itinerary || savingItinerary) return;

    setSavingItinerary(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/itineraries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itinerary,
          preferences: buildUserInputsPayload(),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setSaveMessage("Please log in to save your itinerary.");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save itinerary.");
      }

      setSaveMessage("Itinerary saved successfully!");
    } catch (error) {
      console.error("Failed to save itinerary:", error);

      setSaveMessage(
        error instanceof Error
          ? error.message
          : "Could not save itinerary. Please try again."
      );
    } finally {
      setSavingItinerary(false);
    }
  };

 
const handleConfirmSaveTrip = async () => {
  if (!itinerary || savingTrip) return;

  setSavingTrip(true);
  setTripSaveMessage("");

  try {
    const response = await fetch("/api/trips", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: itinerary.title || "Confirmed Trip",
        route: [
  startPoint || "Starting Point",
  ...recommendedLocations
    .map((place: any) => place.name)
    .filter((name: string, index: number) =>
  name &&
  !(index === 0 && name.trim().toLowerCase() === startPoint.trim().toLowerCase())
),
].join(" → "),
        summary: JSON.stringify(itinerary),
      }),
    });

    const data = await response.json();

    if (response.status === 401) {
      setTripSaveMessage("Please log in to confirm your trip.");
      return;
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to save trip.");
    }

    setTripSaveMessage("Trip confirmed and saved successfully!");
  } catch (error) {
    console.error("Trip save error:", error);
    setTripSaveMessage(
      error instanceof Error ? error.message : "Could not save trip."
    );
  } finally {
    setSavingTrip(false);
  }
};


  const handleAddWaypoint = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (newWaypoint.trim()) {
      setWaypoints([...waypoints, newWaypoint.trim()]);
      setNewWaypoint('');
    }
  };

  const removeWaypoint = (index: number) => {
    setWaypoints(waypoints.filter((_, i) => i !== index));
  };

  const travellerCount =
    groupCategory === 'Family' || groupCategory === 'Friends Group'
      ? Math.max(1, Number(numberOfPeople) || 1)
      : groupCategory === 'Couple'
        ? 2
        : 1;

  const isUsingRoughEstimate =
    Boolean(itinerary) &&
    items.length === 0 &&
    itinerary?.source !== "destination-catalog";
  const fallbackCostItems = isUsingRoughEstimate
    ? buildPresetCostItems(
        budgetLevel,
        transportMode,
        durationDays,
        travellerCount
      )
    : [];
  const budgetItems = items.length > 0 ? items : fallbackCostItems;

  const totalInBase = budgetItems.reduce((total, item) => {
    const cost = Number(item.cost) || 0;
    const days = Number(item.days) || 0;
    return total + (cost * days);
  }, 0);
  const totalInLKR = totalInBase * exchangeRates.LKR;
  const totalPerPerson = totalInBase / travellerCount;

  const formatTravelTime = (minutes: number) => {
    if (!Number.isFinite(minutes) || minutes <= 0) return '—';

    const totalMinutes = Math.round(minutes);
    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    if (hours === 0) return `${remainingMinutes} min`;
    if (remainingMinutes === 0) return `${hours} hrs`;

    return `${hours} hrs ${remainingMinutes} min`;
  };

  const handleFindCurrentLocation = () => {
    setLocationError("");
    setCurrentLocation("");
    setHomeWeather(null);

    if (!navigator.geolocation) {
      setLocationStatus("error");
      setWeatherStatus("error");
      setLocationError("Your browser does not support location access.");
      return;
    }

    setLocationStatus("loading");
    setWeatherStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const query = new URLSearchParams({
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
        });

        try {
          const response = await fetch(`/api/geocode?${query.toString()}`);
          const payload: unknown = await response.json();
          const result = asRecord(payload);

          if (!response.ok) {
            throw new Error(
              typeof result?.message === "string"
                ? result.message
                : "Could not look up your location."
            );
          }
          if (result?.found !== true || typeof result.location !== "string") {
            throw new Error("Could not identify a nearby place.");
          }

          const locationName = result.location;
          setCurrentLocation(locationName);
          setStartPoint((currentStartPoint) =>
            currentStartPoint.trim() ? currentStartPoint : locationName
          );
          setLocationStatus("ready");
        } catch (error) {
          setLocationStatus("error");
          setLocationError(
            error instanceof Error
              ? error.message
              : "Could not look up your location."
          );
        }

        try {
          const response = await fetch("/api/weather", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              locations: [
                {
                  name: "Your location",
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                },
              ],
            }),
          });
          const payload: unknown = await response.json();
          const weatherData = asRecord(payload);
          const weatherLocations = weatherData?.locations;
          const weather = Array.isArray(weatherLocations)
            ? asRecord(weatherLocations[0])
            : null;

          if (!response.ok) {
            throw new Error("Could not load local weather.");
          }
          if (!weather) {
            throw new Error("Weather service returned invalid data.");
          }

          const numericOrNull = (value: unknown) =>
            typeof value === "number" && Number.isFinite(value)
              ? value
              : null;
          setHomeWeather({
            temperatureC: numericOrNull(weather.temperatureC),
            precipitationProbability: numericOrNull(
              weather.precipitationProbability
            ),
            precipitationMm: numericOrNull(weather.precipitationMm),
            date: typeof weather.date === "string" ? weather.date : null,
          });
          setWeatherStatus("ready");
        } catch (error) {
          console.error("Could not load current-location weather:", error);
          setWeatherStatus("error");
        }
      },
      (error) => {
        setLocationStatus("error");
        setWeatherStatus("idle");
        setHomeWeather(null);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Allow access in your browser settings to find your location."
            : error.code === error.TIMEOUT
              ? "The location request timed out. Please try again."
              : "Your current location could not be determined."
        );
      },
      {
        enableHighAccuracy: false,
        maximumAge: 300000,
        timeout: 15000,
      }
    );
  };

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#2A211C] relative overflow-hidden">
      <Navbar />

      <div
        className="relative min-h-[92vh] flex flex-col justify-between pt-48 pb-8 px-6 sm:px-12 lg:px-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/images/banner2.jpg')` }}
      >
        <div className="max-w-7xl mx-w-full w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 mt-4">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[#1B3B2B] font-bold mb-2">
                DISCOVER THE TIMELESS BEAUTY OF
              </p>
              <h1
                className="text-6xl sm:text-7xl lg:text-8xl font-serif text-[#1B3B2B] mb-3 tracking-tight font-normal"
                style={{ WebkitTextStroke: '0.2px white' }}
              >
                Sri Lanka
              </h1>
              <p className="text-base sm:text-lg text-white max-w-xl mb-6 font-medium leading-relaxed drop-shadow-md">
                Ancient heritage. Breathtaking landscapes. Unforgettable journeys.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <style dangerouslySetInnerHTML={{
              __html: `
              @keyframes fadeInDown {
                0% { opacity: 0; transform: translateY(-20px); }
                100% { opacity: 1; transform: translateY(0); }
              }
              .fade-in-down {
                animation: fadeInDown 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
              }
            `}} />

            {loading && (
              <div
                className="fade-in-down rounded-3xl p-8 text-center space-y-3"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.45)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}
              >
                <div className="w-8 h-8 border-4 border-[#C29B38] border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs font-bold tracking-widest text-[#1B3B2B] uppercase">
                  Crafting your custom itinerary...
                </p>
              </div>
            )}
          </div>
        </div>

        {currentUser && (
          <section
            aria-label="Your profile, current location, and local weather"
            className="relative z-10 mx-auto mt-6 grid w-full max-w-6xl grid-cols-1 gap-4 rounded-2xl border border-white/30 bg-white/30 p-3 shadow-sm backdrop-blur-sm sm:p-4 md:grid-cols-2"
          >
            <div className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#1B3B2B] sm:text-2xl">
                Welcome back, {currentUser.name}
              </h2>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C29B38]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-600">
                    Your current location
                  </p>
                  <p
                    className="text-sm font-semibold text-[#1B3B2B]"
                    role={locationStatus === "ready" ? "status" : undefined}
                  >
                    {locationStatus === "ready"
                      ? currentLocation
                      : locationStatus === "loading"
                        ? "Finding your location..."
                        : "Location has not been shared"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleFindCurrentLocation}
                disabled={
                  locationStatus === "loading" || weatherStatus === "loading"
                }
                className="text-xs font-semibold text-[#1B3B2B] underline underline-offset-4 transition hover:text-[#C29B38] disabled:cursor-wait disabled:opacity-60"
              >
                {locationStatus === "loading" || weatherStatus === "loading"
                  ? "Finding your location..."
                  : locationStatus === "ready"
                    ? "Refresh location"
                    : "Use my location"}
              </button>
              {locationError ? (
                <p role="alert" className="max-w-lg text-xs text-red-700">
                  {locationError}
                </p>
              ) : (
                <p className="max-w-lg text-[10px] text-gray-700">
                  Your browser will ask permission. Coordinates are used to find
                  your location and local weather, and are not saved to your profile.
                </p>
              )}
            </div>

            <div className="space-y-1 md:text-right">
              <div className="inline-flex items-center gap-2 md:flex md:justify-end">
                <CloudSun className="h-5 w-5 shrink-0 text-[#C29B38]" />
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B3B2B]">
                  Weather around you
                </h2>
              </div>
              {weatherStatus === "ready" && homeWeather ? (
                <>
                  <p className="text-lg font-semibold text-[#1B3B2B]">
                    {homeWeather.temperatureC !== null
                      ? `${Math.round(homeWeather.temperatureC)}°C`
                      : "Local forecast"}
                    {homeWeather.precipitationProbability !== null &&
                      ` · ${Math.round(homeWeather.precipitationProbability)}% rain chance`}
                  </p>
                  <p className="text-xs text-gray-700">
                    {homeWeather.date ? `Today · ${homeWeather.date}` : "Today's forecast"}
                    {homeWeather.precipitationMm !== null &&
                      ` · ${homeWeather.precipitationMm.toFixed(1)} mm expected`}
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-700">
                  {weatherStatus === "loading"
                    ? "Loading local forecast..."
                    : weatherStatus === "error"
                      ? "Local weather is unavailable right now. Please try again."
                      : "Share your location to see the local forecast."}
                </p>
              )}
              <p className="text-[10px] text-gray-600">
                Weather data by Open-Meteo
              </p>
            </div>
          </section>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/30 max-w-7xl mx-auto w-full mt-8 z-10">
          <div className="flex items-center space-x-3 p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 shadow-md">
            <div className="text-2xl text-[#C29B38]">🏛️</div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#1B3B2B]">Rich Culture</h4>
              <p className="text-[11px] text-gray-800 font-medium">& Heritage</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 shadow-md">
            <div className="text-2xl text-[#C29B38]">🏔️</div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#1B3B2B]">Stunning Landscapes</h4>
              <p className="text-[11px] text-gray-800 font-medium">& Nature</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 shadow-md">
            <div className="text-2xl text-[#C29B38]">🧭</div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#1B3B2B]">Curated Travel</h4>
              <p className="text-[11px] text-gray-800 font-medium">Guides</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 shadow-md">
            <div className="text-2xl text-[#C29B38]">🌿</div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#1B3B2B]">Local Insights</h4>
              <p className="text-[11px] text-gray-800 font-medium">& Tips</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-36 pb-16 space-y-10">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#1B3B2B] font-bold flex items-center justify-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-[#C29B38]" /> Smart AI Planning & Navigation
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1B3B2B]">
            Design Your Perfect Ceylon Journey
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
            Share your dream vibe, select your parameters, and let our K-Means clustering and route optimizer build and map your custom Sri Lankan adventure.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-amber-900/15 space-y-5">
              <h3 className="font-serif font-bold text-base text-[#1B3B2B] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C29B38]" /> 1. Journey Vibe & Feedback
              </h3>

              <div className="space-y-1.5">
                <textarea
                  value={userFeedback}
                  onChange={(e) => setUserFeedback(e.target.value)}
                  placeholder="e.g., Misty hill country views in Ella, ancient ruins in Sigiriya, avoiding heavy monsoon rain."
                  className="w-full h-20 bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-800 focus:outline-none focus:border-[#C29B38] resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Travel Styles</label>
                <p className="text-[10px] text-gray-500">Select one or more styles.</p>
                <div className="grid grid-cols-2 gap-2">
                  {TRAVEL_STYLES.map((style) => {
                    const isSelected = selectedTravelStyles.includes(style);
                    return (
                    <button
                      key={style}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setSelectedTravelStyles((selected) =>
                          isSelected
                            ? selected.length > 1
                              ? selected.filter((item) => item !== style)
                              : selected
                            : [...selected, style]
                        )
                      }
                      className={`p-2.5 rounded-xl text-[11px] font-medium border transition-all text-center ${isSelected ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] font-bold shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}`}
                    >
                      {style}
                    </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Travel Group</label>
                <div className="grid grid-cols-2 gap-2">
                  {GROUP_CATEGORIES.map((group) => (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setGroupCategory(group)}
                      className={`p-2.5 rounded-xl text-[11px] font-medium border transition-all text-center ${groupCategory === group ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] font-bold shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}`}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Budget Tier</label>
                  <select
                    value={budgetLevel}
                    onChange={(e) => setBudgetLevel(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  >
                    {BUDGET_LEVELS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Duration</label>
                  <input
                    type="text"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="e.g., 5 Days"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  />
                </div>

                {(groupCategory === 'Family' || groupCategory === 'Friends Group') && (
                  <div className="space-y-1.5 fade-in-down">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Number of People</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={numberOfPeople}
                      onChange={(e) => setNumberOfPeople(e.target.value)}
                      placeholder="e.g., 4"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#C29B38]"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-xl border border-amber-900/15 space-y-6">
              <h3 className="font-serif font-bold text-base text-[#1B3B2B] flex items-center gap-2">
                <Route className="w-4 h-4 text-[#C29B38]" /> 2. Route & Waypoint Control
              </h3>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Mode of Transport</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['car', 'train', 'bus', 'bike'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setTransportMode(m);
                        setSelectedRouteMetrics(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition ${transportMode === m ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}`}
                    >
                      {m === 'car' && <Car className="w-3.5 h-3.5" />}
                      {m === 'train' && <Train className="w-3.5 h-3.5" />}
                      {m === 'bus' && <Bus className="w-3.5 h-3.5" />}
                      {m === 'bike' && <Bike className="w-3.5 h-3.5" />}
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Starting Point</label>
                  <div className="flex items-center bg-[#FBF9F5] rounded-2xl px-3 py-2.5 border border-amber-900/10">
                    <MapPin className="w-4 h-4 text-emerald-700 mr-2 shrink-0" />
                    <input
                      type="text"
                      value={startPoint}
                      onChange={(e) => setStartPoint(e.target.value)}
                      className="w-full bg-transparent text-xs font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Final Destination (OPTIONAL)</label>
                  <div className="flex items-center bg-[#FBF9F5] rounded-2xl px-3 py-2.5 border border-amber-900/10">
                    <MapPin className="w-4 h-4 text-[#C29B38] mr-2 shrink-0" />
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full bg-transparent text-xs font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Stopovers & Waypoints (OPTIONAL)</label>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {waypoints.map((wp, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-medium text-gray-700">
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-amber-100 text-[#C29B38] flex items-center justify-center font-bold text-[10px]">{index + 1}</span>
                        {wp}
                      </span>
                      <button type="button" onClick={() => removeWaypoint(index)} className="text-gray-400 hover:text-red-600 font-bold text-xs px-1">✕</button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddWaypoint} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newWaypoint}
                    onChange={(e) => setNewWaypoint(e.target.value)}
                    placeholder="Add stopover (e.g., Nuwara Eliya)"
                    className="flex-1 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  />
                  <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#132a1e] transition flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#C29B38] to-[#D4AF37] text-[#1B3B2B] font-bold text-xs tracking-wider uppercase hover:opacity-95 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <span className="w-4 h-4 border-2 border-[#1B3B2B] border-t-transparent rounded-full animate-spin"></span> : <Sparkles className="w-4 h-4" />}
                {loading ? 'Synthesizing Blueprint...' : 'Generate AI Itinerary & Map'}
              </button>

              {errorMessage && (
                <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {errorMessage}
                </p>
              )}
              {journeySaveStatus === 'saved' && (
                <p role="status" className="mt-3 text-xs font-medium text-emerald-800">
                  Journey saved to your profile.
                </p>
              )}
              {journeySaveStatus === 'sign-in' && (
                <p role="status" className="mt-3 text-xs font-medium text-gray-700">
                  <Link href="/auth" className="font-bold text-[#1B3B2B] underline">
                    Sign in
                  </Link>{' '}
                  to save this journey to your profile.
                </p>
              )}
              {journeySaveStatus === 'error' && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                  Your journey was generated, but could not be saved. Please try again.
                </p>
              )}
            </div>
          </div>

          <div id="itinerary-map" className="lg:col-span-7 h-full">
            <div className="bg-white rounded-3xl p-4 shadow-xl border border-amber-900/15 relative overflow-hidden flex flex-col justify-between h-full">
              <div className="flex justify-between items-center mb-4 px-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-[#1B3B2B]">OpenStreetMap Preview and Google Maps</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] bg-gray-100 text-gray-700 font-semibold px-2.5 py-1 rounded-lg border border-gray-200 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#C29B38]" /> Standard Map Tiles
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 min-h-[480px] rounded-2xl overflow-hidden border border-amber-900/10 shadow-inner relative">
                <InteractiveMap
                  startPoint={startPoint}
                  destination={destination}
                  waypoints={waypoints}
                  transportMode={transportMode}
                  recommendedLocations={recommendedLocations}
                  selectedLocation={selectedLocation}
                  previousLocation={previousLocation}
                  itineraryRoute={itineraryRoute}
                  onRouteMetrics={setSelectedRouteMetrics}
                  onRouteWeather={setRouteWeatherInsight}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4 px-2">
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">
                    {selectedLocation ? 'Route Distance' : 'Total Distance'}
                  </span>

                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">
                    {selectedRouteMetrics?.totalDistanceKm
                      ? `${selectedRouteMetrics.totalDistanceKm.toFixed(1)} km`
                      : !itineraryRoute && metrics.totalDistanceKm > 0
                        ? `${metrics.totalDistanceKm} km`
                        : '—'}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">
                    Est. Travel Time
                  </span>

                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">
                    {selectedRouteMetrics?.estimatedDurationMinutes
                      ? formatTravelTime(selectedRouteMetrics.estimatedDurationMinutes)
                      : !itineraryRoute && metrics.estimatedDurationHours > 0
                        ? `${metrics.estimatedDurationHours} hrs`
                        : '—'}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">
                    {selectedLocation ? 'Destination Waypoints' : 'Waypoints'}
                  </span>

                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">
                    {itineraryRoute
                      ? `${Math.max(0, itineraryRoute.length - 2)} Stops`
                      : selectedLocation
                        ? `${selectedRouteMetrics?.waypointCount ?? selectedWaypointCount} Stops`
                        : waypoints.length > 0
                          ? `${waypoints.length} Stops`
                          : '—'}
                  </span>
                </div>
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-[#1B3B2B]/5 border border-[#1B3B2B]/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B] flex items-center gap-1">
                    🌦️ Live Route Weather
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      routeWeatherInsight.status === "high" ||
                      routeWeatherInsight.status === "error"
                        ? "bg-red-100 text-red-800"
                        : routeWeatherInsight.status === "moderate" ||
                            routeWeatherInsight.status === "loading"
                          ? "bg-amber-100 text-amber-900"
                          : routeWeatherInsight.status === "low"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {routeWeatherInsight.label}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  {routeWeatherInsight.message}
                </p>
                {routeWeatherInsight.forecastDate && (
                  <p className="text-[10px] text-gray-500">
                    Forecast date: {routeWeatherInsight.forecastDate}
                  </p>
                )}
                <p className="text-[10px] text-gray-500">
                  Weather forecast by{" "}
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[#1B3B2B]"
                  >
                    Open-Meteo
                  </a>
                  .
                </p>
              </div>

              {selectedLocation && (
                <p className="px-2 pt-3 text-[11px] text-gray-500">
                  Selected: {previousLocation?.name || startPoint || 'Starting Point'} → {selectedLocation.name}
                  {selectedRouteMetrics?.message ? ` · ${selectedRouteMetrics.message}` : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12 relative">
        <div className={`bg-white rounded-3xl p-8 shadow-xl border border-amber-900/15 space-y-8 transition-all duration-500 relative overflow-hidden ${!itinerary ? 'blur-md select-none pointer-events-none opacity-90' : 'blur-none opacity-100'}`}>

          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-6 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C29B38] flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                {itinerary?.source === "destination-catalog"
                  ? "Selected Destination Route"
                  : itinerary?.source === "trending-catalog"
                    ? "Selected Trending Route"
                    : "AI Generated Blueprint"}
              </span>

              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3B2B]">
                {itinerary?.title || `${durationDays} ${selectedTravelStyles.join(", ")} Experience`}
              </h3>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button
                type="button"
                onClick={handleSaveItinerary}
                disabled={savingItinerary || !itinerary}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B3B2B] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#28523D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingItinerary ? "Saving..." : "Save Itinerary"}
              </button>

              <button
  type="button"
  onClick={handleConfirmSaveTrip}
 disabled={savingTrip || !itinerary}
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C29B38] px-5 py-3 text-sm font-bold text-[#1B3B2B] shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
>
  {savingTrip ? "Confirming..." : "Confirm & Save Trip"}
</button>

              <button
                type="button"
                onClick={handleClearItinerary}
                disabled={loading || savingItinerary || savingTrip}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X className="h-4 w-4" />
                Start New
              </button>

{tripSaveMessage && (
  <p className="text-xs font-semibold text-[#1B3B2B]" role="status">
    {tripSaveMessage}
  </p>
)}

              {saveMessage && (
                <p className="text-xs font-semibold text-[#1B3B2B]" role="status">
                  {saveMessage}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Trip Overview & Insights
                </h4>

                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {itinerary?.summary || `A tailored ${durationDays.toLowerCase()} itinerary starting from ${startPoint} and heading towards ${destination}, designed specifically for a ${groupCategory.toLowerCase()} under a ${budgetLevel.toLowerCase()} preference.`}
                </p>
              </div>

              {recommendedLocations.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    AI Recommended Destinations
                  </h4>

                  <p className="text-[11px] text-gray-500">
                    Select a destination to view its route, travel time and associated waypoints on the map.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recommendedLocations.map((place: any, index: number) => {
                      const isSelected = selectedLocationIndex === index;

                      return (
                        <div
                          role="button"
                          tabIndex={0}
                          key={`${place.name || "place"}-${index}`}
                          onClick={() => {
                            setSelectedLocationIndex(index);
                            setSelectedRouteMetrics(null);
                          }}
                          className={`text-left rounded-2xl border p-4 transition-all ${
                            isSelected
                              ? 'border-[#1B3B2B] bg-[#edf3ee] ring-2 ring-[#1B3B2B]/20 shadow-md'
                              : 'border-amber-900/10 bg-[#FDFBF7] hover:border-[#C29B38] hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              isSelected
                                ? 'bg-[#C29B38] text-[#1B3B2B]'
                                : 'bg-[#1B3B2B] text-white'
                            }`}>
                              {index + 1}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-3 w-full">
                                <p className="text-base font-bold text-[#1B3B2B]">
                                  {place.name}
                                </p>

<button
  type="button"
  onClick={(e) => {
    e.stopPropagation();

    if (!favoriteNames.includes(place.name)) {
      void handleAddFavorite(place);
    }
  }}
  disabled={favoriteNames.includes(place.name)}
  className={`shrink-0 flex items-center gap-1 p-1 transition-transform ${
    favoriteNames.includes(place.name)
      ? "text-red-600 cursor-default"
      : "text-red-500 hover:scale-110 cursor-pointer"
  }`}
  aria-label={
    favoriteNames.includes(place.name)
      ? `${place.name} saved`
      : `Add ${place.name} to favorites`
  }
  title={
    favoriteNames.includes(place.name)
      ? "Saved"
      : "Add to Favorites"
  }
>
  <span className="text-4xl leading-none">
    {favoriteNames.includes(place.name) ? "♥" : "♡"}
  </span>

</button>                              
</div>

                              <p className="mt-1 text-[10px] font-semibold text-[#A17B25]">
                                {place.category || "Recommended destination"}
                                {place.day ? ` · Day ${place.day}` : ""}
                              </p>

                              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                                {place.description}
                              </p>

                              {Array.isArray(place.highlights) && place.highlights.length > 0 && (
                                <ul className="mt-2 list-disc pl-4 text-[11px] text-gray-600">
                                  {place.highlights.map((highlight: string, i: number) => (
                                    <li key={`${highlight}-${i}`}>{highlight}</li>
                                  ))}
                                </ul>
                              )}

                              <span className={`inline-block mt-3 text-[10px] font-bold uppercase tracking-wide ${
                                isSelected ? 'text-[#1B3B2B]' : 'text-[#A17B25]'
                              }`}>
                                {isSelected ? 'Selected destination' : 'Click to view route →'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {Array.isArray(itinerary?.days) && itinerary.days.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Day-by-Day AI Itinerary
                  </h4>
                  {itinerary.days.map((day: any, index: number) => (
                    <div key={`${day.day || index}-${day.title || "day"}`} className="rounded-2xl border border-amber-900/10 p-4">
                      <p className="text-sm font-bold text-[#1B3B2B]">
                        Day {day.day || index + 1}: {day.title}
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-gray-700">
                        {(day.activities || []).map((activity: string, i: number) => (
                          <li key={`${activity}-${i}`}>{activity}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#FDFBF7] p-3.5 rounded-2xl border border-amber-900/10 text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Travel Style</span>
                  <span className="text-xs font-semibold text-[#1B3B2B]">{selectedTravelStyles.join(", ")}</span>
                </div>
                <div className="bg-[#FDFBF7] p-3.5 rounded-2xl border border-amber-900/10 text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Group Type</span>
                  <span className="text-xs font-semibold text-[#1B3B2B]">{groupCategory}</span>
                </div>
                <div className="bg-[#FDFBF7] p-3.5 rounded-2xl border border-amber-900/10 text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Budget Level</span>
                  <span className="text-xs font-semibold text-[#1B3B2B]">{budgetLevel}</span>
                </div>
                <div className="bg-[#FDFBF7] p-3.5 rounded-2xl border border-amber-900/10 text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Transport</span>
                  <span className="text-xs font-semibold text-[#1B3B2B] capitalize">{transportMode}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FDFBF7] rounded-3xl p-6 border border-amber-900/15 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/10 pb-3">
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B] flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#C29B38]" /> Estimated Trip Budget
                  </h4>

                  {isUsingRoughEstimate && (
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-900">
                      Rough estimate
                    </span>
                  )}

                  <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-600">
                    <span>Currency:</span>
                    <select
                      value={baseCurrency}
                      onChange={(e) => setBaseCurrency(e.target.value)}
                      className="bg-white border border-gray-300 rounded-lg px-2 py-0.5 text-xs font-bold text-[#1B3B2B] focus:outline-none"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="LKR">LKR (Rs)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  {budgetItems.length > 0 ? (
                    budgetItems.map((item, index) => {
                      const itemCost = Number(item.cost) || 0;
                      const itemDays = Number(item.days) || 0;
                      const itemTotal = itemCost * itemDays;

                      return (
                        <div
                          key={item.id ?? `${item.name}-${index}`}
                          className="flex justify-between items-center py-1.5 border-b border-gray-200/60"
                        >
                          <div>
                            <span className="text-gray-700 font-medium">
                              {item.name || 'Estimated expense'}
                            </span>

                            {itemDays > 1 && (
                              <span className="block text-[10px] text-gray-400">
                                {itemDays} days
                              </span>
                            )}

                            {itemDays <= 1 && (
                              <span className="block text-[10px] text-gray-400">
                                Total trip estimate
                              </span>
                            )}
                          </div>

                          <span className="font-semibold text-[#1B3B2B]">
                            {formatCurrency(itemTotal)}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-5 text-center">
                      <p className="text-xs text-gray-500 font-medium">
                        {itinerary?.source === "destination-catalog"
                          ? "Destination previews do not include a cost estimate."
                          : "No cost data is available for this itinerary."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-amber-900/15 space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Est. Cost</span>

                  <div className="text-right">
                    <span className="text-2xl font-serif font-bold text-[#1B3B2B]">
                      {budgetItems.length > 0
                        ? formatCurrency(totalInBase)
                        : "Unavailable"}
                    </span>

                    {budgetItems.length > 0 && baseCurrency !== 'USD' && (
                      <span className="text-[11px] text-gray-500 font-medium block">
                        Original estimate: {formatUSD(totalInBase)}
                      </span>
                    )}

                    {budgetItems.length > 0 && baseCurrency !== 'LKR' && (
                      <span className="text-[11px] text-gray-500 font-medium block">
                        ≈ LKR {totalInLKR.toLocaleString('en-US', {
                          maximumFractionDigits: 0
                        })}
                      </span>
                    )}
                  </div>
                </div>

                {budgetItems.length > 0 && (
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Est. Cost Per Person
                    </span>
                    <span className="text-sm font-bold text-[#1B3B2B]">
                      {formatCurrency(totalPerPerson)}
                    </span>
                  </div>
                )}

                <p className="text-[10px] text-gray-400 font-medium text-center pt-2">
                  {isUsingRoughEstimate
                    ? "*Rough estimate uses fixed USD rates by budget tier, group size, trip length, and transport mode. It is not a live quote; actual costs vary."
                    : "*Estimates cover accommodation, transport, dining, and entry activities for the selected parameters. Currency conversions are approximate."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {!itinerary && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="bg-[#1B3B2B]/90 text-white backdrop-blur-md px-6 py-3.5 rounded-2xl shadow-2xl border border-amber-900/20 flex items-center gap-2.5 animate-pulse">
              <Sparkles className="w-4 h-4 text-[#C29B38]" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Click "Generate AI Itinerary" above to unlock details
              </span>
            </div>
          </div>
        )}
      </div>

      <footer className="mt-20 border-t border-gray-200/60 bg-white/40 backdrop-blur-md pt-16 pb-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-serif font-bold text-[#1F1714]">
              CeylonWise <span className="text-[#C29B38]">| EXPLORE SRI LANKA</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-sm leading-relaxed">
              Your intelligent travel companion for discovering the wonders of Sri Lanka. Plan routes, save custom itineraries, and travel like a local.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] mb-4">
              Explore
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-600">
              <li><a href="/destinations" className="hover:text-[#C29B38] transition">Destinations</a></li>
              <li><a href="/Trendings" className="hover:text-[#C29B38] transition">Trending Hotspots</a></li>
              <li><a href="/travel-tips" className="hover:text-[#C29B38] transition">Travel Tips</a></li>
              <li><a href="/about" className="hover:text-[#C29B38] transition">About Us</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] mb-4">
              Account
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-600">
              <li><a href="/auth" className="hover:text-[#C29B38] transition">Sign In / Sign Up</a></li>
              <li><a href="/user" className="hover:text-[#C29B38] transition">User Profile</a></li>
              <li>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="hover:text-[#C29B38] transition"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-gray-200/40 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© 2026 CeylonWise. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Designed for smart travelers across Sri Lanka 🇱🇰</p>
        </div>
      </footer>

      <dialog
        ref={privacyDialogRef}
        aria-labelledby="privacy-policy-title"
        onClose={() => setPrivacyOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        className="m-auto max-h-[85vh] w-[min(90vw,48rem)] rounded-3xl bg-white p-0 text-[#2A211C] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-6 border-b border-gray-100 px-6 py-5 sm:px-8">
          <div>
            <h2
              id="privacy-policy-title"
              className="font-serif text-2xl font-bold text-[#1B3B2B]"
            >
              Privacy Policy
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Last updated December 13, 2026
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => privacyDialogRef.current?.close()}
            aria-label="Close privacy policy"
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#1B3B2B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(85vh-6rem)] space-y-5 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-gray-700 sm:px-8">
          <p>
            CeylonWise respects your privacy. This policy explains what
            information may be used when you plan trips, save routes, or use
            your account.
          </p>

          <section>
            <h3 className="mb-1 font-bold text-[#1B3B2B]">
              Information we use
            </h3>
            <p>
              This may include your account name and email address, travel
              preferences, places you enter, itinerary prompts, saved routes,
              previous trips, and favorite destinations. The site uses an
              essential session cookie to keep you signed in.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-[#1B3B2B]">
              How information is used
            </h3>
            <p>
              Information is used to operate your account, create personalized
              itinerary suggestions, calculate routes, display map locations,
              and save the trips and destinations you choose to keep.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-[#1B3B2B]">
              Service providers
            </h3>
            <p>
              When you request an AI itinerary, relevant prompts and travel
              preferences are sent to the configured AI provider. Place
              searches and coordinates you choose to share for a location
              lookup are sent to OpenStreetMap Nominatim, route calculations to
              the Open Source Routing Machine (OSRM), weather coordinates to
              Open-Meteo, and map tiles are provided by OpenStreetMap.
              These services may process the location or route information
              needed to answer your request under their own privacy policies.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-[#1B3B2B]">
              Sharing, security, and retention
            </h3>
            <p>
              CeylonWise does not sell personal information. Information may be
              handled by the service providers listed above or disclosed when
              required by law. Reasonable safeguards are used, but no online
              service can guarantee absolute security. Information is retained
              only as long as needed to provide and maintain the service or
              meet applicable obligations.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-bold text-[#1B3B2B]">
              Your choices and policy updates
            </h3>
            <p>
              Avoid including sensitive personal information in itinerary
              prompts. You may stop using the service at any time. This policy
              may be updated as the service changes; the latest version will be
              available here.
            </p>
          </section>

          <p className="text-xs text-gray-500">
            This is a general privacy notice and may need to be adapted to the
            service operator’s actual practices and applicable laws.
          </p>
        </div>
      </dialog>
    </main>
  );
}
