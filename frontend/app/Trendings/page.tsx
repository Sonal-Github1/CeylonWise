// frontend/app/Trendings/page.tsx

"use client";

import { useState } from 'react';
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
  imageBg: string;
}

export default function TrendingsPage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hill' | 'beach' | 'cultural'>('all');

  // Structured dataset ready for future API integration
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
      imageBg: 'from-emerald-900/80 to-[#1B3B2B]',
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
      imageBg: 'from-amber-800/80 to-[#C29B38]',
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
      imageBg: 'from-stone-800/80 to-[#2A211C]',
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
      imageBg: 'from-teal-900/80 to-[#1B3B2B]',
    }
  ];

  const filteredSpots = selectedCategory === 'all' 
    ? trendingSpots 
    : trendingSpots.filter(spot => spot.category === selectedCategory);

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
            Discover what travelers are most excited about right now, optimized for seasonal weather and current island demand.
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
              href="/Route-Planner" 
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
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${
              selectedCategory === 'all'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
            }`}
          >
            All Trending
          </button>
          <button
            onClick={() => setSelectedCategory('hill')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${
              selectedCategory === 'hill'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
            }`}
          >
            Hill Country
          </button>
          <button
            onClick={() => setSelectedCategory('beach')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${
              selectedCategory === 'beach'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
            }`}
          >
            Beaches & Coast
          </button>
          <button
            onClick={() => setSelectedCategory('cultural')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${
              selectedCategory === 'cultural'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
            }`}
          >
            Cultural Heritage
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

                <a 
                  href="/Route-Planner"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C29B38] hover:text-[#1B3B2B] transition"
                >
                  <span>Add to Route</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}