
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Navbar from "../components/Navbar";
import {
  MapPin,
  Calendar,
  Compass,
  Route,
  Plus,
  ExternalLink,
  X,
  Heart,
  Trash2,
} from "lucide-react";

interface UserDashboardProps {
  user: {
    name: string;
    email: string;
    createdAt: string;
  };
}

interface SavedItinerary {
  id: string;
  title: string;
  groupType: string;
  createdAt: string;
  details: {
    itinerary?: {
      title?: string;
      locations?: any[];
      days?: any[];
      [key: string]: any;
    };
    preferences?: any;
  };
}

interface PreviousTrip {
  id: string;
  title: string;
  route: string | null;
  summary: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

interface FavoriteDestination {
  id: string;
  destinationId: string;
  destination: {
    id: string;
    name: string;
    description: string | null;
    latitude: number;
    longitude: number;
    categoryTags: string[];
  };
}

export default function UserDashboardPage({
  user: account,
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<"trips" | "routes" | "favorites">("trips");

  // Saved Routes states
  const [savedRoutes, setSavedRoutes] = useState<SavedItinerary[]>([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [routesError, setRoutesError] = useState("");
  const [removingRouteId, setRemovingRouteId] = useState<string | null>(null);
  const [removeRouteError, setRemoveRouteError] = useState("");

  // Previous Trips states
  const [previousTrips, setPreviousTrips] = useState<PreviousTrip[]>([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState("");

  // Favorites states
  const [favorites, setFavorites] = useState<FavoriteDestination[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState("");
  const [removingFavoriteId, setRemovingFavoriteId] = useState<string | null>(null);
  const [removeFavoriteError, setRemoveFavoriteError] = useState("");

  // Add Trip form states
  const [showTripForm, setShowTripForm] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);
  const [tripFormError, setTripFormError] = useState("");

  const [tripTitle, setTripTitle] = useState("");
  const [tripRoute, setTripRoute] = useState("");
  const [tripSummary, setTripSummary] = useState("");
  const [tripStartDate, setTripStartDate] = useState("");
  const [tripEndDate, setTripEndDate] = useState("");

  // Fetch Saved Routes
  useEffect(() => {
    async function fetchSavedRoutes() {
      try {
        const response = await fetch("/api/itineraries");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load saved routes.");
        }

        setSavedRoutes(data.itineraries || []);
      } catch (error) {
        setRoutesError(
          error instanceof Error
            ? error.message
            : "Failed to load saved routes."
        );
      } finally {
        setRoutesLoading(false);
      }
    }

    fetchSavedRoutes();
  }, []);

  // Fetch Previous Trips
  useEffect(() => {
    async function fetchPreviousTrips() {
      try {
        const response = await fetch("/api/trips");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load previous trips.");
        }

        setPreviousTrips(data.trips || []);
      } catch (error) {
        setTripsError(
          error instanceof Error
            ? error.message
            : "Failed to load previous trips."
        );
      } finally {
        setTripsLoading(false);
      }
    }

    fetchPreviousTrips();
  }, []);

  // Fetch Favorites
  useEffect(() => {
    async function fetchFavorites() {
      try {
        const response = await fetch("/api/favorites");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load favorites.");
        }

        setFavorites(data.favorites || []);
      } catch (error) {
        setFavoritesError(
          error instanceof Error ? error.message : "Failed to load favorites."
        );
      } finally {
        setFavoritesLoading(false);
      }
    }

    fetchFavorites();
  }, []);

  async function handleRemoveSavedRoute(route: SavedItinerary) {
    if (!window.confirm(`Remove "${route.title}" from your saved routes?`)) {
      return;
    }

    setRemovingRouteId(route.id);
    setRemoveRouteError("");

    try {
      const response = await fetch("/api/itineraries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itineraryId: route.id }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove saved route.");
      }

      setSavedRoutes((currentRoutes) =>
        currentRoutes.filter((savedRoute) => savedRoute.id !== route.id)
      );
    } catch (error) {
      setRemoveRouteError(
        error instanceof Error
          ? error.message
          : "Failed to remove saved route."
      );
    } finally {
      setRemovingRouteId(null);
    }
  }

  async function handleRemoveFavorite(favorite: FavoriteDestination) {
    if (
      !window.confirm(
        `Remove "${favorite.destination.name}" from your favorites?`
      )
    ) {
      return;
    }

    setRemovingFavoriteId(favorite.id);
    setRemoveFavoriteError("");

    try {
      const response = await fetch("/api/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: favorite.destinationId,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove favorite.");
      }

      setFavorites((currentFavorites) =>
        currentFavorites.filter(
          (savedFavorite) => savedFavorite.id !== favorite.id
        )
      );
    } catch (error) {
      setRemoveFavoriteError(
        error instanceof Error
          ? error.message
          : "Failed to remove favorite."
      );
    } finally {
      setRemovingFavoriteId(null);
    }
  }

  // Add New Previous Trip
  async function handleAddTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setTripFormError("");
    setSavingTrip(true);

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: tripTitle,
          route: tripRoute,
          summary: tripSummary,
          startDate: tripStartDate || null,
          endDate: tripEndDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save trip.");
      }

      setPreviousTrips((currentTrips) => [
        data.trip,
        ...currentTrips,
      ]);

      setTripTitle("");
      setTripRoute("");
      setTripSummary("");
      setTripStartDate("");
      setTripEndDate("");
      setShowTripForm(false);
    } catch (error) {
      setTripFormError(
        error instanceof Error
          ? error.message
          : "Failed to save trip."
      );
    } finally {
      setSavingTrip(false);
    }
  }

  const user = {
    name: account.name,
    email: account.email,
    joinDate: new Date(account.createdAt).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    }),
    avatarText: account.name.charAt(0).toUpperCase(),
  };

  function formatTripDate(date: string | null) {
    if (!date) return "Date not added";

    return new Date(date).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
      day: "numeric",
    });
  }

  function getTripDuration(
    startDate: string | null,
    endDate: string | null
  ) {
    if (!startDate || !endDate) return "";

    const start = new Date(startDate);
    const end = new Date(endDate);

    const difference = Math.round(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) return "Invalid dates";

    return `${difference + 1} Days`;
  }

  function getTripSummary(summary: string | null) {
  if (!summary) return "";

  try {
    const parsed = JSON.parse(summary);

    if (typeof parsed === "object" && parsed !== null) {
      return parsed.summary || "No trip summary available.";
    }

    return summary;
  } catch {
    return summary;
  }
}

  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      <div className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 pt-44 pb-16">

        {/* Profile Banner */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-[#1B3B2B] text-white flex items-center justify-center text-2xl font-serif font-bold shadow-md shrink-0">
            {user.avatarText}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3B2B] mb-1">
              {user.name}
            </h1>

            <p className="text-sm text-gray-600 font-medium mb-3 flex items-center justify-center sm:justify-start gap-1.5">
              <MapPin className="w-4 h-4 text-[#C29B38]" />
              {user.email}
            </p>

            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-semibold text-gray-500">
              <span className="flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                <Calendar className="w-3.5 h-3.5 text-[#C29B38]" />
                Member since {user.joinDate}
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex border-b border-amber-900/10 mb-8 space-x-8">
          <button
            onClick={() => setActiveTab("trips")}
            className={`pb-3 text-sm font-bold transition flex items-center gap-2 border-b-2 ${
              activeTab === "trips"
                ? "border-[#C29B38] text-[#1B3B2B]"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            <Compass className="w-4 h-4" />
            Previous Trips
          </button>

          <button
            onClick={() => setActiveTab("routes")}
            className={`pb-3 text-sm font-bold transition flex items-center gap-2 border-b-2 ${
              activeTab === "routes"
                ? "border-[#C29B38] text-[#1B3B2B]"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            <Route className="w-4 h-4" />
            Saved Routes
          </button>

          <button
            onClick={() => setActiveTab("favorites")}
            className={`pb-3 text-sm font-bold transition flex items-center gap-2 border-b-2 ${
              activeTab === "favorites"
                ? "border-[#C29B38] text-[#1B3B2B]"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            <Heart className="w-4 h-4" />
            Favorites
          </button>
        </div>

        <div className="space-y-4">

          {/* Previous Trips */}
          {activeTab === "trips" && (
            <div className="space-y-4">

              <div className="flex justify-between items-center mb-2">
                <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">
                  Travel History
                </h3>

                <button
                  onClick={() => {
                    setShowTripForm(!showTripForm);
                    setTripFormError("");
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C29B38] text-white text-xs font-semibold hover:bg-[#A9832A] transition shadow-sm"
                >
                  {showTripForm ? (
                    <X className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  {showTripForm ? "Cancel" : "Log New Trip"}
                </button>
              </div>

              {/* Add Trip Form */}
              {showTripForm && (
                <form
                  onSubmit={handleAddTrip}
                  className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 space-y-4"
                >
                  <h4 className="font-serif font-bold text-lg text-[#1B3B2B]">
                    Add Your Previous Trip
                  </h4>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Trip Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={tripTitle}
                      onChange={(e) => setTripTitle(e.target.value)}
                      placeholder="e.g. Ella Adventure"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C29B38]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Travel Route
                    </label>
                    <input
                      type="text"
                      value={tripRoute}
                      onChange={(e) => setTripRoute(e.target.value)}
                      placeholder="e.g. Colombo → Kandy → Ella"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C29B38]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={tripStartDate}
                        onChange={(e) => setTripStartDate(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C29B38]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        End Date
                      </label>
                      <input
                        type="date"
                        min={tripStartDate || undefined}
                        value={tripEndDate}
                        onChange={(e) => setTripEndDate(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C29B38]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Trip Summary
                    </label>
                    <textarea
                      value={tripSummary}
                      onChange={(e) => setTripSummary(e.target.value)}
                      rows={3}
                      placeholder="Write a short description about your trip..."
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C29B38] resize-none"
                    />
                  </div>

                  {tripFormError && (
                    <p className="text-sm text-red-600">
                      {tripFormError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingTrip}
                    className="px-5 py-2.5 rounded-xl bg-[#1B3B2B] text-white text-sm font-semibold hover:bg-[#284C39] transition disabled:opacity-50"
                  >
                    {savingTrip ? "Saving Trip..." : "Save Trip"}
                  </button>
                </form>
              )}

              {/* Loading */}
              {tripsLoading && (
                <div className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 text-sm text-gray-500">
                  Loading your previous trips...
                </div>
              )}

              {/* Error */}
              {!tripsLoading && tripsError && (
                <div className="bg-white rounded-2xl p-6 shadow-md border border-red-200 text-sm text-red-600">
                  {tripsError}
                </div>
              )}

              {/* Empty State */}
              {!tripsLoading &&
                !tripsError &&
                previousTrips.length === 0 && (
                  <div className="bg-white rounded-2xl p-8 shadow-md border border-amber-900/10 text-center">
                    <Compass className="w-10 h-10 text-[#C29B38] mx-auto mb-3" />

                    <h4 className="font-serif font-bold text-base text-[#1B3B2B] mb-2">
                      No Previous Trips Yet
                    </h4>

                    <p className="text-xs text-gray-500 mb-4">
                      Add your completed trips to build your travel history.
                    </p>

                    <button
                      onClick={() => setShowTripForm(true)}
                      className="px-4 py-2 rounded-xl bg-[#C29B38] text-white text-xs font-semibold hover:bg-[#A9832A] transition"
                    >
                      Add Your First Trip
                    </button>
                  </div>
                )}

              {/* Previous Trip Cards */}
              {!tripsLoading &&
                !tripsError &&
                previousTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h4 className="font-serif font-bold text-base text-[#1B3B2B]">
                          {trip.title}
                        </h4>

                       {trip.startDate && trip.endDate && (
  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full">
    {getTripDuration(trip.startDate, trip.endDate)}
  </span>
)}
                      </div>

                      {trip.route && (
                        <p className="text-xs text-[#C29B38] font-semibold flex items-center gap-1">
                          <Route className="w-3.5 h-3.5" />
                          {trip.route}
                        </p>
                      )}

                      {trip.summary && (
                        <p className="text-xs text-gray-600 font-medium">
                          {getTripSummary(trip.summary)}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      {trip.startDate && (
  <span className="text-xs text-gray-400 block mb-2">
    {formatTripDate(trip.startDate)}
  </span>
)}

                      {trip.endDate && (
                        <span className="text-[11px] text-gray-400 block mb-2">
                          Until {formatTripDate(trip.endDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Saved Routes */}
          {activeTab === "routes" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">
                  Saved Itinerary Routes
                </h3>

                <button
                  onClick={() => (window.location.href = "/")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C29B38] text-white text-xs font-semibold hover:bg-[#A9832A] transition shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Route
                </button>
              </div>

              {removeRouteError && (
                <p role="alert" className="text-sm text-red-700">
                  {removeRouteError}
                </p>
              )}

              {routesLoading && (
                <div className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 text-sm text-gray-500">
                  Loading your saved routes...
                </div>
              )}

              {!routesLoading && routesError && (
                <div className="bg-white rounded-2xl p-6 shadow-md border border-red-200 text-sm text-red-600">
                  {routesError}
                </div>
              )}

              {!routesLoading &&
                !routesError &&
                savedRoutes.length === 0 && (
                  <div className="bg-white rounded-2xl p-8 shadow-md border border-amber-900/10 text-center">
                    <Route className="w-10 h-10 text-[#C29B38] mx-auto mb-3" />

                    <h4 className="font-serif font-bold text-base text-[#1B3B2B] mb-2">
                      No Saved Routes Yet
                    </h4>

                    <p className="text-xs text-gray-500 mb-4">
                      Generate an itinerary and save it to see it here.
                    </p>

                    <button
                      onClick={() => (window.location.href = "/")}
                      className="px-4 py-2 rounded-xl bg-[#C29B38] text-white text-xs font-semibold hover:bg-[#A9832A] transition"
                    >
                      Create Itinerary
                    </button>
                  </div>
                )}

              {!routesLoading &&
                !routesError &&
                savedRoutes.map((route) => {
                  const itinerary = route.details?.itinerary;

                  const locations = Array.isArray(itinerary?.locations)
                    ? itinerary.locations
                    : [];

                  const routeNames = locations
                    .map((location: any) =>
                      typeof location === "string"
                        ? location
                        : location?.name ||
                          location?.place ||
                          location?.title
                    )
                    .filter(Boolean);

                  const savedDate = new Date(
                    route.createdAt
                  ).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });

                  return (
                    <div
                      key={route.id}
                      className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                    >
                      <div className="space-y-1">
                        <h4 className="font-serif font-bold text-base text-[#1B3B2B]">
                          {route.title}
                        </h4>

                        <p className="text-xs text-gray-600 font-medium flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#C29B38]" />
                          {routeNames.length > 0
                            ? routeNames.join(" → ")
                            : route.groupType}
                        </p>

                        <p className="text-[11px] text-gray-400">
                          Saved on {savedDate}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#1B3B2B] block">
                            {route.groupType}
                          </span>

                          <span className="text-[11px] text-gray-400">
                            {Array.isArray(itinerary?.days)
                              ? `${itinerary.days.length} Days`
                              : "Saved Itinerary"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            sessionStorage.setItem(
                              "ceylonwise_selected_itinerary",
                              JSON.stringify(route)
                            );
                            window.location.href = "/";
                          }}
                          title="Open itinerary"
                          className="p-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100 transition"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemoveSavedRoute(route)}
                          disabled={removingRouteId !== null}
                          aria-label={`Remove ${route.title} from saved routes`}
                          title="Remove saved route"
                          className="p-2 rounded-xl border border-red-100 bg-red-50 text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removingRouteId === route.id ? (
                            <span className="text-xs font-semibold">
                              Removing...
                            </span>
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* Favorites */}
          {activeTab === "favorites" && (
            <div className="space-y-4">
              <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">
                My Favorite Destinations
              </h3>

              {removeFavoriteError && (
                <p role="alert" className="text-sm text-red-700">
                  {removeFavoriteError}
                </p>
              )}

              {favoritesLoading && (
                <p className="text-sm text-gray-500">
                  Loading favorites...
                </p>
              )}

              {!favoritesLoading && favoritesError && (
                <div className="bg-white rounded-2xl p-6 shadow-md border border-red-200 text-sm text-red-600">
                  {favoritesError}
                </div>
              )}

              {!favoritesLoading &&
                !favoritesError &&
                favorites.length === 0 && (
                  <div className="bg-white rounded-2xl p-8 shadow-md border border-amber-900/10 text-center">
                    <Heart className="w-10 h-10 text-[#C29B38] mx-auto mb-3" />

                    <h4 className="font-serif font-bold text-base text-[#1B3B2B] mb-2">
                      No Favorite Destinations Yet
                    </h4>

                    <p className="text-xs text-gray-500 mb-4">
                      Your favorite AI-recommended destinations will appear here.
                    </p>

                    <button
                      onClick={() => (window.location.href = "/")}
                      className="px-4 py-2 rounded-xl bg-[#C29B38] text-white text-xs font-semibold hover:bg-[#A9832A] transition"
                    >
                      Explore Destinations
                    </button>
                  </div>
                )}

              {!favoritesLoading &&
                !favoritesError &&
                favorites.map((favorite) => (
                  <div
                    key={favorite.id}
                    className="bg-white rounded-2xl p-6 shadow-md border border-amber-900/10 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-base text-[#1B3B2B]">
                        {favorite.destination.name}
                      </h4>

                      {favorite.destination.description && (
                        <p className="text-xs text-gray-600">
                          {favorite.destination.description}
                        </p>
                      )}

                      <p className="text-[11px] text-gray-400">
                        {favorite.destination.categoryTags.join(", ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Heart className="w-5 h-5 text-[#C29B38] fill-[#C29B38] shrink-0" />
                      <button
                        type="button"
                        onClick={() => void handleRemoveFavorite(favorite)}
                        disabled={removingFavoriteId !== null}
                        aria-label={`Remove ${favorite.destination.name} from favorites`}
                        title="Remove favorite"
                        className="rounded-xl border border-red-100 bg-red-50 p-2 text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {removingFavoriteId === favorite.id ? (
                          <span className="text-xs font-semibold">
                            Removing...
                          </span>
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
