"use client";

import { useState } from 'react';
import Navbar from './components/Navbar';
import { MapPin, Navigation, Route, Car, Train, Bus, Plus, Sparkles, Layers } from 'lucide-react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, groupType: 'Friends & Group', budgetLevel: 3 }),
      });
      const data = await response.json();
      setItinerary(data.optimizedItinerary);
    } catch (error) {
      console.error('Failed to connect to Python backend:', error);
    } finally {
      setLoading(false);
    }
  };

  const [startPoint, setStartPoint] = useState('Bandaranaike International Airport, Negombo');
  const [destination, setDestination] = useState('Ella, Uva Province');
  const [transportMode, setTransportMode] = useState<'car' | 'train' | 'bus'>('car');
  const [waypoints, setWaypoints] = useState<string[]>(['Kandy', 'Nuwara Eliya']);
  const [newWaypoint, setNewWaypoint] = useState('');

  const handleAddWaypoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWaypoint.trim()) {
      setWaypoints([...waypoints, newWaypoint.trim()]);
      setNewWaypoint('');
    }
  };

  const removeWaypoint = (index: number) => {
    setWaypoints(waypoints.filter((_, i) => i !== index));
  };

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#2A211C] relative overflow-hidden">
      <Navbar />

      <div
        className="relative min-h-[92vh] flex flex-col justify-between pt-50 pb-8 px-6 sm:px-12 lg:px-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/images/banner2.jpg')` }}
      >
        <div className="max-w-4xl z-10 mt-4">
          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[#1B3B2B] font-bold mb-2">
            DISCOVER THE TIMELESS BEAUTY OF
          </p>
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-serif text-[#1B3B2B] mb-3 tracking-tight font-normal">
            Sri Lanka
          </h1>
          <p className="text-base sm:text-lg text-white max-w-xl mb-6 font-medium leading-relaxed drop-shadow-md">
            Ancient heritage. Breathtaking landscapes. Unforgettable journeys.
          </p>

          {/* Pill Search Input */}
          <div className="flex items-center bg-white rounded-full p-2 shadow-xl max-w-xl border border-amber-900/10">
            <span className="pl-4 text-[#C29B38] text-lg">📍</span>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Where do you want to go?"
              className="w-full px-4 text-gray-900 focus:outline-none bg-transparent text-sm sm:text-base placeholder:text-gray-400 font-medium"
            />
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-[#b47a1e] text-white w-12 h-12 rounded-full font-medium hover:bg-[#966316] transition shadow-md disabled:opacity-50 flex items-center justify-center text-lg"
            >
              {loading ? '...' : '→'}
            </button>
          </div>
        </div>

        {/* Bottom Feature Highlights Bar with Lighter Frosted Look */}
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
      {/* Future Content Section Placeholder */}
      {/* Main Container with pt-36 to clear fixed navbar */}
      <div className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 pt-36 pb-16 space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-amber-900/10 pb-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1B3B2B] font-bold flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-[#C29B38]" /> Interactive Navigation
            </p>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1B3B2B]">
              CeylonWise Route Planner
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 font-medium max-w-xl">
              Design custom multi-stop itineraries across Sri Lanka with real-time route optimization, distance calculations, and scenic waypoint options.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-amber-900/10 self-start md:self-auto">
            <span className="text-xs font-semibold text-gray-500">Estimated Distance:</span>
            <span className="text-xs font-bold text-[#1B3B2B]">~210 km</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs font-bold text-[#C29B38]">5.5 Hours</span>
          </div>
        </div>

        {/* Workspace Grid: Left Controls & Right Map UI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Panel: Route Inputs & Waypoints */}
          <div className="lg:col-span-5 space-y-6">

            {/* Control Card */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-amber-900/15 space-y-6">
              <h3 className="font-serif font-bold text-lg text-[#1B3B2B] flex items-center gap-2">
                <Route className="w-4 h-4 text-[#C29B38]" /> Journey Parameters
              </h3>

              {/* Transport Mode Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Mode of Transport</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransportMode('car')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition ${transportMode === 'car'
                      ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    <Car className="w-3.5 h-3.5" /> Private Car
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransportMode('train')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition ${transportMode === 'train'
                      ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    <Train className="w-3.5 h-3.5" /> Scenic Train
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransportMode('bus')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition ${transportMode === 'bus'
                      ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    <Bus className="w-3.5 h-3.5" /> Express Bus
                  </button>
                </div>
              </div>

              {/* Start & End Points */}
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Starting Point</label>
                  <div className="flex items-center bg-[#FBF9F5] rounded-2xl px-3 py-2.5 border border-amber-900/10">
                    <MapPin className="w-4 h-4 text-emerald-700 mr-2 shrink-0" />
                    <input
                      type="text"
                      value={startPoint}
                      onChange={(e) => setStartPoint(e.target.value)}
                      className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Final Destination</label>
                  <div className="flex items-center bg-[#FBF9F5] rounded-2xl px-3 py-2.5 border border-amber-900/10">
                    <MapPin className="w-4 h-4 text-[#C29B38] mr-2 shrink-0" />
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Waypoints List */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Stopovers & Waypoints</label>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {waypoints.map((wp, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-700">
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-amber-100 text-[#C29B38] flex items-center justify-center font-bold text-[10px]">{index + 1}</span>
                        {wp}
                      </span>
                      <button
                        onClick={() => removeWaypoint(index)}
                        className="text-gray-400 hover:text-red-600 transition font-bold text-xs px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Waypoint Form */}
                <form onSubmit={handleAddWaypoint} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newWaypoint}
                    onChange={(e) => setNewWaypoint(e.target.value)}
                    placeholder="Add stopover (e.g., Nuwara Eliya)"
                    className="flex-1 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#132a1e] transition flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>
              </div>

              {/* Action Button */}
              <button className="w-full py-3.5 rounded-xl bg-[#C29B38] text-white text-xs font-bold tracking-wider uppercase hover:bg-[#A9832A] transition shadow-md flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" /> Optimize Route & Generate Map
              </button>

            </div>

          </div>

          {/* Right Panel: Google Maps Mock UI Placeholder */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-4 shadow-xl border border-amber-900/15 relative overflow-hidden">

              {/* Map Header Toolbar */}
              <div className="flex justify-between items-center mb-4 px-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-[#1B3B2B]">Google Maps Preview Layer</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] bg-gray-100 text-gray-700 font-semibold px-2.5 py-1 rounded-lg border border-gray-200 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#C29B38]" /> Satellite / Terrain
                  </span>
                </div>
              </div>

              {/* Simulated Map Box */}
              <div className="w-full h-[460px] bg-sky-50/60 rounded-2xl border border-sky-100 relative flex flex-col items-center justify-center overflow-hidden shadow-inner group">

                {/* Decorative Map Grid & Waypoints Graphic */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1B3B2B_1px,transparent_1px)] [background-size:24px_24px]"></div>

                {/* Simulated Path Line SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 120 380 Q 250 120 420 220 T 650 120" fill="none" stroke="#C29B38" strokeWidth="4" strokeDasharray="6 6" className="animate-pulse" />
                </svg>

                {/* Pin 1: Start */}
                <div className="absolute bottom-16 left-24 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-amber-900/10 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-bold text-[#1B3B2B]">Start: Negombo</span>
                </div>

                {/* Pin 2: Waypoint */}
                <div className="absolute top-36 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-amber-900/10 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#C29B38]" />
                  <span className="text-xs font-bold text-[#1B3B2B]">Stop: Kandy</span>
                </div>

                {/* Pin 3: Destination */}
                <div className="absolute top-24 right-20 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-amber-900/10 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span className="text-xs font-bold text-[#1B3B2B]">Destination: Ella</span>
                </div>

                {/* Center Note overlay awaiting Google Maps API key / embed */}
                <div className="z-10 bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl border border-white/40 text-center max-w-sm space-y-2">
                  <Navigation className="w-8 h-8 text-[#C29B38] mx-auto" />
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B]">Interactive Map Ready</h4>
                  <p className="text-xs text-gray-600 leading-relaxed font-medium">
                    This viewport is structured to connect seamlessly with the Google Maps JavaScript API for live routing and turn-by-turn navigation.
                  </p>
                </div>

              </div>

              {/* Map Footer Stats */}
              <div className="grid grid-cols-3 gap-4 mt-4 px-2">
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Distance</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">214 km</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Est. Drive Time</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">5 hrs 40 mins</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Waypoints</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">{waypoints.length + 2} Stops</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </main>
  );
}