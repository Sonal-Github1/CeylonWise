// frontend/app/Trendings/page.tsx

"use client";

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { TrendingUp, Sparkles, MapPin, Star, Flame, ArrowUpRight, Compass, Sun, CloudRain } from 'lucide-react';

interface TrendingSpot {
  id: string;
  title: string;
  region: string;
  category: string;
  popularityScore: string;
  seasonStatus: string;
  weather: string;
  description: string;
}

export default function TrendingsPage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hill' | 'beach' | 'cultural' | 'wildlife'>('all');
  const [savingSpotId, setSavingSpotId] = useState<string | null>(null);
  const [savedSpotIds, setSavedSpotIds] = useState<string[]>([]);
  const [routeFeedback, setRouteFeedback] = useState<{
    spotId: string;
    message: string;
    kind: 'success' | 'error' | 'sign-in';
  } | null>(null);

  // Expanded dataset with more trending places across Sri Lanka (no pictures)
  const trendingSpots: TrendingSpot[] = [
    {
      id: '1',
      title: 'Ella Rock & Nine Arch Bridge',
      region: 'Uva Province (Hill Country)',
      category: 'hill',
      popularityScore: '98% Traveler Interest',
      seasonStatus: 'Peak Dry Season',
      weather: '22°C • Sunny & Clear',
      description: 'The iconic misty mountain vistas and architectural marvels are experiencing record foot traffic this season.',
    },
    {
      id: '2',
      title: 'Mirissa Coastal Stretch & Whale Watching',
      region: 'Southern Province',
      category: 'beach',
      popularityScore: '95% Traveler Interest',
      seasonStatus: 'Ideal Sea Conditions',
      weather: '29°C • Tropical Breeze',
      description: 'Prime window for blue whale excursions and vibrant beachside evening culture along the southern coast.',
    },
    {
      id: '3',
      title: 'Sigiriya Rock Fortress & Pidurangala',
      region: 'Central Province (Cultural Triangle)',
      category: 'cultural',
      popularityScore: '92% Traveler Interest',
      seasonStatus: 'Favorable Weather',
      weather: '31°C • Warm & Bright',
      description: 'Early morning sunrises overlooking ancient royal water gardens remain a top viral bucket-list experience.',
    },
    {
      id: '4',
      title: 'Arugam Bay Surf Breaks',
      region: 'Eastern Province',
      category: 'beach',
      popularityScore: '88% Traveler Interest',
      seasonStatus: 'East Coast Peak',
      weather: '30°C • Excellent Swells',
      description: 'The premier destination for international surf enthusiasts and laid-back coastal community living.',
    },
    {
      id: '5',
      title: 'Yala National Park Safari',
      region: 'Southern & Uva Province',
      category: 'wildlife',
      popularityScore: '94% Traveler Interest',
      seasonStatus: 'High Leopard Sightings',
      weather: '32°C • Dry & Clear',
      description: 'Unprecedented wildlife activity reported this month with frequent leopard and elephant sightings across Block 1.',
    },
    {
      id: '6',
      title: 'Nuwara Eliya Tea Trails & Horton Plains',
      region: 'Central Province',
      category: 'hill',
      popularityScore: '90% Traveler Interest',
      seasonStatus: 'Crisp Mountain Air',
      weather: '18°C • Misty & Fresh',
      description: 'Travelers are flocking to World’s End precipice hikes and historic colonial-era tea factory tours.',
    },
    {
      id: '7',
      title: 'Galle Fort Ramparts & Sunset Walks',
      region: 'Southern Province',
      category: 'cultural',
      popularityScore: '89% Traveler Interest',
      seasonStatus: 'Ideal Evening Weather',
      weather: '28°C • Breezy Coast',
      description: 'Lively boutique art galleries, sunset lighthouse gatherings, and historical walking tours are drawing high engagement.',
    },
    {
      id: '8',
      title: 'Trincomalee & Pigeon Island Marine Park',
      region: 'Eastern Province',
      category: 'beach',
      popularityScore: '86% Traveler Interest',
      seasonStatus: 'East Coast Season',
      weather: '31°C • Crystal Waters',
      description: 'World-class snorkeling, pristine coral reefs, and calm turquoise waters make Nilaveli and Uppuveli top hotspots.',
    },
    {
      id: '9',
      title: 'Anuradhapura Sacred Ancient City',
      region: 'North Central Province',
      category: 'cultural',
      popularityScore: '84% Traveler Interest',
      seasonStatus: 'Peaceful Pilgrimage Season',
      weather: '33°C • Sunny',
      description: 'Vast ancient stupas and the sacred Sri Maha Bodhi tree continue to attract deep cultural exploration tours.',
    },
    {
      id: '10',
      title: 'Udawalawe Elephant Transit Home',
      region: 'Sabaragamuwa Province',
      category: 'wildlife',
      popularityScore: '87% Traveler Interest',
      seasonStatus: 'Active Feeding Times',
      weather: '30°C • Warm',
      description: 'A major favorite for families and conservation enthusiasts observing orphaned baby elephants during feeding sessions.',
    }
  ];

  const filteredSpots = selectedCategory === 'all'
    ? trendingSpots
    : trendingSpots.filter(spot => spot.category === selectedCategory);

  const handleAddToRoute = async (spot: TrendingSpot) => {
    if (savingSpotId || savedSpotIds.includes(spot.id)) return;

    setSavingSpotId(spot.id);
    setRouteFeedback(null);

    const locations = spot.title
      .split(/\s*&\s*/)
      .map((name) => ({
        name,
        category: spot.category,
        description: spot.description,
        highlights: [],
        waypoints: [],
        day: 1,
      }));

    try {
      const response = await fetch('/api/itineraries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itinerary: {
            source: 'trending-catalog',
            title: spot.title,
            summary: spot.description,
            locations,
            days: [
              {
                day: 1,
                title: spot.title,
                activities: locations.map((location) => location.name),
              },
            ],
          },
          preferences: {
            journeyVibeAndFeedback: {
              travelStyle: spot.category,
              groupCategory: 'Not specified',
              duration: '1 day',
            },
            routeAndWaypointControl: {
              transportMode: 'car',
              startingPoint: '',
              finalDestination: '',
              waypoints: [],
            },
          },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        setRouteFeedback({
          spotId: spot.id,
          message: 'Sign in to save this route to your profile.',
          kind: 'sign-in',
        });
        return;
      }
      if (!response.ok) {
        throw new Error(data.message || 'Could not save this route.');
      }

      setSavedSpotIds((previous) => [...previous, spot.id]);
      setRouteFeedback({
        spotId: spot.id,
        message: 'Added to your saved routes.',
        kind: 'success',
      });
    } catch (error) {
      console.error('Failed to add trending route:', error);
      setRouteFeedback({
        spotId: spot.id,
        message:
          error instanceof Error
            ? error.message
            : 'Could not save this route. Please try again.',
        kind: 'error',
      });
    } finally {
      setSavingSpotId(null);
    }
  };

  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      {/* Main Container with pt-36 to clear fixed navbar */}
      <div className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 pt-36 pb-16 space-y-12">

        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/60 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B3B2B] shadow-sm">
            <Flame className="w-4 h-4 text-[#C29B38]" />
            <span>Live Seasonal Insights & Hotspots</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1B3B2B] tracking-tight">
            Trending in Sri Lanka
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Explore a comprehensive list of what travelers are most excited about right now, optimized for seasonal weather and current island demand.
          </p>
        </div>

        {/* TOP HIGHLIGHT BANNER: Currently Trending Spotlight */}
        <div className="bg-[#1B3B2B] text-white rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8 border border-white/10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#C29B38]/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="space-y-4 max-w-xl z-10">
            <div className="inline-flex items-center gap-1.5 bg-[#C29B38] text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Spotlight Recommendation
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold">The Ella & Hill Country Circuit</h2>
            <p className="text-xs sm:text-sm text-gray-200 font-medium leading-relaxed">
              Driven by optimal weather conditions and high demand for tea plantation hikes, the central highlands are leading traveler preference scores this month.
            </p>
            <div className="flex items-center gap-4 pt-2 text-xs font-semibold text-amber-200">
              <span className="flex items-center gap-1"><Sun className="w-4 h-4" /> 22°C Perfect Clarity</span>
              <span>•</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-[#C29B38]" /> +34% Engagement</span>
            </div>
          </div>

          <div className="z-10 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center space-y-3 shrink-0 w-full lg:w-72">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#C29B38] block">API Ready Endpoint</span>
            <p className="text-xs text-gray-200 font-medium">
              Ready to connect with live backend recommendation algorithms or live tourism telemetry feeds.
            </p>
            <a
              href="/"
              className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-[#C29B38] text-white text-xs font-bold tracking-wider uppercase hover:bg-[#A9832A] transition shadow-md"
            >
              Plan Route to Spot
            </a>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex justify-center gap-2 flex-wrap pt-4">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${selectedCategory === 'all'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            All Trending ({trendingSpots.length})
          </button>
          <button
            onClick={() => setSelectedCategory('hill')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${selectedCategory === 'hill'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Hill Country
          </button>
          <button
            onClick={() => setSelectedCategory('beach')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${selectedCategory === 'beach'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Beaches & Coast
          </button>
          <button
            onClick={() => setSelectedCategory('cultural')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${selectedCategory === 'cultural'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Cultural Heritage
          </button>
          <button
            onClick={() => setSelectedCategory('wildlife')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${selectedCategory === 'wildlife'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Wildlife & Safaris
          </button>
        </div>

        {/* Grid of Trending Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSpots.map((spot) => (
            <div
              key={spot.id}
              className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6 hover:shadow-2xl transition duration-300 relative overflow-hidden group"
            >
              <div className="space-y-4">

                {/* Card Top Badges */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C29B38] bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
                    {spot.seasonStatus}
                  </span>
                  <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {spot.popularityScore}
                  </span>
                </div>

                {/* Title & Region */}
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-2xl text-[#1B3B2B] group-hover:text-[#C29B38] transition">
                    {spot.title}
                  </h3>
                  <p className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C29B38]" /> {spot.region}
                  </p>
                </div>

                <p className="text-xs text-gray-600 font-medium leading-relaxed">
                  {spot.description}
                </p>
              </div>

              {/* Card Footer: Weather info & Route link */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1B3B2B] bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
                  {spot.weather}
                </span>

                <button
                  type="button"
                  onClick={() => void handleAddToRoute(spot)}
                  disabled={savingSpotId !== null || savedSpotIds.includes(spot.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C29B38] hover:text-[#1B3B2B] transition"
                >
                  <span>
                    {savingSpotId === spot.id
                      ? 'Saving...'
                      : savedSpotIds.includes(spot.id)
                        ? 'Added to Route'
                        : 'Add to Route'}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
              {routeFeedback?.spotId === spot.id && (
                <p
                  role={routeFeedback.kind === 'error' ? 'alert' : 'status'}
                  className={`mt-3 text-xs ${
                    routeFeedback.kind === 'error'
                      ? 'text-red-700'
                      : routeFeedback.kind === 'success'
                        ? 'text-emerald-800'
                        : 'text-gray-600'
                  }`}
                >
                  {routeFeedback.kind === 'sign-in' ? (
                    <>
                      {routeFeedback.message}{' '}
                      <Link href="/auth" className="font-bold underline">
                        Sign in
                      </Link>
                    </>
                  ) : (
                    routeFeedback.message
                  )}
                </p>
              )}
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}