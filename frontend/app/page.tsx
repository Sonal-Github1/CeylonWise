"use client";

import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import { MapPin, Navigation, Route, Car, Train, Bus, Bike, Plus, Sparkles, Layers, Calculator } from 'lucide-react';
import InteractiveMap from './components/InteractiveMap';
import ItinerarySlideDeck from './components/ItinerarySlideDeck';

const buildUserInputsPayload = () => {
    return {
      journeyVibeAndFeedback: {
        prompt: userFeedback,
        travelStyle: travelType,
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
    };
  };

  const handleDownloadJson = () => {
    const payload = buildUserInputsPayload();
    const jsonString = JSON.stringify(payload, null, 2); // Pretty-printed JSON
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `ceylonwise-trip-inputs-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);
  const [showSlideModal, setShowSlideModal] = useState(false);


  // New interactive questionnaire & parameter states
  const [userFeedback, setUserFeedback] = useState('');
  const [travelType, setTravelType] = useState('Cultural & Heritage');
  const [groupCategory, setGroupCategory] = useState('Couple');
  const [budgetLevel, setBudgetLevel] = useState('Moderate');
  const [durationDays, setDurationDays] = useState('5 Days');
  const [numberOfPeople, setNumberOfPeople] = useState('4');

  const travelStyles = [
    'Cultural & Heritage',
    'Wildlife & Nature',
    'Hill Country & Scenic',
    'Beach & Coastal',
    'Adventure & Hiking',
  ];

  const groupCategories = ['Couple', 'Family', 'Solo Traveller', 'Friends Group'];
  const budgetLevels = ['Budget-Friendly', 'Moderate', 'Luxury'];

  const [metrics, setMetrics] = useState({
    totalDistanceKm: 214,
    estimatedDurationHours: 5.6,
    totalStops: 3
  });
  const [optimizing, setOptimizing] = useState(false);

  const handleOptimizeRoute = async () => {
    setOptimizing(true);
    try {
      const response = await fetch('http://localhost:8000/api/route/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startPoint,
          destination,
          transportMode,
          waypoints
        }),
      });
      const data = await response.json();
      if (data.success && data.metrics) {
        setMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Failed to optimize route:', error);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async () => {
    if (!userFeedback.trim()) return;
    setLoading(true);
    
    const payload = buildUserInputsPayload();
    console.log("Generated JSON Payload:", JSON.stringify(payload, null, 2));

    try {
      const response = await fetch('http://localhost:8000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      const resultObj = data.optimizedItinerary || data;
      if (resultObj) {
        setItinerary(resultObj);
        console.log("Itinerary generated from backend:", resultObj);
      }
    } catch (error) {
      console.error('Failed to connect to Python backend:', error);
    } finally {
      setLoading(false);
    }
  };

  const [startPoint, setStartPoint] = useState('Bandaranaike International Airport, Negombo');
  const [destination, setDestination] = useState('Ella, Uva Province');
  const [transportMode, setTransportMode] = useState<'car' | 'train' | 'bus' | 'bike'>('car');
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

  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState<number>(305);

  const [items] = useState([
    { id: 1, name: 'Accommodation & Stay', cost: 60, days: 5 },
    { id: 2, name: 'Transport & Fuel / Passes', cost: 25, days: 5 },
    { id: 3, name: 'Food & Local Dining', cost: 30, days: 5 },
    { id: 4, name: 'Activities & Park Entry Fees', cost: 50, days: 2 },
  ]);

  const totalInBase = items.reduce((acc, curr) => acc + (curr.cost * curr.days), 0);
  const totalInLKR = totalInBase * exchangeRate;

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#2A211C] relative overflow-hidden">
      <Navbar />

      <div
        className="relative min-h-[92vh] flex flex-col justify-between pt-48 pb-8 px-6 sm:px-12 lg:px-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/images/banner2.jpg')` }}
      >
        {/* Two-Column Grid for Hero Content & Dynamic Right-Side Result */}
        <div className="max-w-7xl mx-w-full w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 mt-4">

          {/* Left Column: Title & Search Input */}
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

          {/* Right Column: Dynamic AI Result / Loader (Appears only on search) */}
          <div className="lg:col-span-6">

            {/* Global Keyframe Injection for Smooth Slide-Down Animation */}
            <style dangerouslySetInnerHTML={{
              __html: `
              @keyframes fadeInDown {
                0% {
                  opacity: 0;
                  transform: translateY(-20px);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0);
                }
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
                <p className="text-xs font-bold tracking-widest text-[#1B3B2B] uppercase">Crafting your custom itinerary...</p>
              </div>
            )}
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

      {/* Unified AI Journey & Route Planning Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-36 pb-16 space-y-10">

        {/* Master Section Title */}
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

        {/* Workspace Grid: Left Controls (Questionnaire + Route Parameters) & Right Map UI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Panel: Questionnaire & Route Parameters */}
          <div className="lg:col-span-5 space-y-6">

            {/* Sub-Card 1: Journey Vibe & Questionnaire */}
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

              {/* Travel Style Buttons */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Travel Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {travelStyles.map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setTravelType(style)}
                      className={`p-2.5 rounded-xl text-[11px] font-medium border transition-all text-center ${travelType === style ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] font-bold shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Group Category Buttons */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Travel Group</label>
                <div className="grid grid-cols-2 gap-2">
                  {groupCategories.map((group) => (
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

              {/* Budget & Duration Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Budget Tier</label>
                  <select
                    value={budgetLevel}
                    onChange={(e) => setBudgetLevel(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  >
                    {budgetLevels.map((b) => <option key={b} value={b}>{b}</option>)}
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
                {/* Conditional Number of People Input (Appears only for Family or Friends Group) */}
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

            {/* Sub-Card 2: Route Parameters & Waypoints */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-amber-900/15 space-y-6">
              <h3 className="font-serif font-bold text-base text-[#1B3B2B] flex items-center gap-2">
                <Route className="w-4 h-4 text-[#C29B38]" /> 2. Route & Waypoint Control
              </h3>

              {/* Transport Mode Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Mode of Transport</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['car', 'train', 'bus', 'bike'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTransportMode(m)}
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

              {/* Start & End Points */}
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
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Final Destination</label>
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

              {/* Waypoints List */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Stopovers & Waypoints</label>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {waypoints.map((wp, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-medium text-gray-700">
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-amber-100 text-[#C29B38] flex items-center justify-center font-bold text-[10px]">{index + 1}</span>
                        {wp}
                      </span>
                      <button onClick={() => removeWaypoint(index)} className="text-gray-400 hover:text-red-600 font-bold text-xs px-1">✕</button>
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

              {/* Action Button */}
              <button
                onClick={handleGenerate}
                disabled={loading || optimizing}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#C29B38] to-[#D4AF37] text-[#1B3B2B] font-bold text-xs tracking-wider uppercase hover:opacity-95 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading || optimizing ? <span className="w-4 h-4 border-2 border-[#1B3B2B] border-t-transparent rounded-full animate-spin"></span> : <Sparkles className="w-4 h-4" />}
                {loading || optimizing ? 'Synthesizing Blueprint...' : 'Generate AI Itinerary & Optimized Map'}
              </button>
            </div>

          </div>

          {/* Right Panel: Google Maps Preview Layer */}
          <div className="lg:col-span-7 h-full">
            <div className="bg-white rounded-3xl p-4 shadow-xl border border-amber-900/15 relative overflow-hidden flex flex-col justify-between h-full">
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

              <div className="w-full flex-1 min-h-[480px] rounded-2xl overflow-hidden border border-amber-900/10 shadow-inner relative">
                <InteractiveMap
                  startPoint={startPoint}
                  destination={destination}
                  waypoints={waypoints}
                  transportMode={transportMode}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4 px-2">
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Distance</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">{metrics.totalDistanceKm} km</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Est. Drive Time</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">{metrics.estimatedDurationHours} hrs</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Waypoints</span>
                  <span className="text-xs sm:text-sm font-serif font-bold text-[#1B3B2B]">{waypoints.length + 2} Stops</span>
                </div>
              </div>

              {/* Weather & Seasonal Route Insights Placeholder */}
              <div className="mt-4 p-4 rounded-2xl bg-[#1B3B2B]/5 border border-[#1B3B2B]/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B] flex items-center gap-1">
                    🌦️ Seasonal Route Insight
                  </span>
                  <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    Monsoon Filter Active
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  Favorable conditions predicted for your selected stops. Route sequencing avoids high-rainfall zones based on active Sri Lankan climate data.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Journey Summary & Cost Estimation Result Section (Static with Blur Overlay) */}
      <div className="max-w-7xl mx-auto px-6 mt-12 relative">
        <div className={`bg-white rounded-3xl p-8 shadow-xl border border-amber-900/15 space-y-8 transition-all duration-500 relative overflow-hidden ${!itinerary ? 'blur-md select-none pointer-events-none opacity-90' : 'blur-none opacity-100'
          }`}>

          {/* Header + Slide Deck Button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-6 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C29B38] flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> AI Generated Blueprint
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3B2B]">
                {itinerary?.title || `${durationDays} ${travelType} Experience`}
              </h3>
            </div>
            {itinerary && (
              <button
                onClick={() => setShowSlideModal(true)}
                className="px-5 py-3 rounded-2xl bg-[#1B3B2B] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#132a1e] transition shadow-md flex items-center justify-center gap-2 shrink-0"
              >
                <Sparkles className="w-4 h-4 text-[#C29B38]" /> Open Interactive Slide Deck
              </button>
            )}
          </div>

          {/* Two-Column Layout: Left = Description & Highlights, Right = Cost Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left Column: Trip Overview & Key Highlights */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Trip Overview & Insights
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {itinerary?.summary || `A tailored ${durationDays.toLowerCase()} itinerary starting from ${startPoint} and heading towards ${destination}, designed specifically for a ${groupCategory.toLowerCase()} under a ${budgetLevel.toLowerCase()} preference.`}
                </p>
              </div>

              {/* Quick Highlights Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#FDFBF7] p-3.5 rounded-2xl border border-amber-900/10 text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Travel Style</span>
                  <span className="text-xs font-semibold text-[#1B3B2B]">{travelType}</span>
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

            {/* Right Column: Dynamic Cost Estimation Card */}
            <div className="lg:col-span-5 bg-[#FDFBF7] rounded-3xl p-6 border border-amber-900/15 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B] flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#C29B38]" /> Estimated Trip Budget
                  </h4>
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

                {/* Itemized Cost Breakdown */}
                <div className="space-y-2.5 text-xs">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-1.5 border-b border-gray-200/60">
                      <span className="text-gray-700 font-medium">{item.name}</span>
                      <span className="font-bold text-[#1B3B2B]">
                        {baseCurrency === 'USD' ? '$' : baseCurrency === 'EUR' ? '€' : baseCurrency === 'GBP' ? '£' : 'Rs.'}
                        {(item.cost * item.days).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Cost Display */}
              <div className="pt-4 border-t border-amber-900/15 space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Est. Cost</span>
                  <div className="text-right">
                    <span className="text-2xl font-serif font-bold text-[#1B3B2B]">
                      {baseCurrency === 'USD' ? '$' : baseCurrency === 'EUR' ? '€' : baseCurrency === 'GBP' ? '£' : 'Rs.'}
                      {totalInBase.toLocaleString()}
                    </span>
                    {baseCurrency !== 'LKR' && (
                      <span className="text-[11px] text-gray-500 font-medium block">
                        ≈ LKR {totalInLKR.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 font-medium text-center pt-2">
                  *Estimates cover accommodation, transport, dining, and entry activities for the selected parameters.
                </p>
              </div>

            </div>

          </div>
        </div>

        {/* Lock Overlay Banner when no itinerary is generated yet */}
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

      {/* Footer / End of Home Page Section */}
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
              <li><a href="#privacy" className="hover:text-[#C29B38] transition">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-gray-200/40 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© 2026 CeylonWise. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Designed for smart travelers across Sri Lanka 🇱🇰</p>
        </div>
      </footer>
    </main>
  );
}