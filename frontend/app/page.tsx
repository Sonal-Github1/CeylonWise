"use client";

import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import { MapPin, Navigation, Route, Car, Train, Bus, Plus, Sparkles, Layers, Calculator, RefreshCw } from 'lucide-react';
import InteractiveMap from './components/InteractiveMap';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);
  // New interactive questionnaire & parameter states
  const [userFeedback, setUserFeedback] = useState('');
  const [travelType, setTravelType] = useState('Cultural & Heritage');
  const [groupCategory, setGroupCategory] = useState('Couple');
  const [budgetLevel, setBudgetLevel] = useState('Moderate (2-3)');
  const [durationDays, setDurationDays] = useState('5 Days');

  // Presentation / Results State
  const [journeyResult, setJourneyResult] = useState<any>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isGeneratingJourney, setIsGeneratingJourney] = useState(false);

  const travelStyles = [
    'Cultural & Heritage',
    'Wildlife & Nature',
    'Hill Country & Scenic',
    'Beach & Coastal',
    'Adventure & Hiking',
  ];

  const groupCategories = ['Couple', 'Family', 'Solo Traveller', 'Friends Group'];
  const budgetLevels = ['Budget-Friendly (1)', 'Moderate (2-3)', 'Luxury (4-5)'];
  const durationOptions = ['3 Days', '5 Days', '7 Days', '10 Days', '14 Days'];

  const [metrics, setMetrics] = useState({
    totalDistanceKm: 214,
    estimatedDurationHours: 5.6,
    totalStops: 3
  });

  const handleGenerateJourneyBlueprint = async () => {
    setIsGeneratingJourney(true);
    try {
      const response = await fetch('http://localhost:8000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userFeedback || `A ${durationDays} ${travelType} trip for a ${groupCategory.toLowerCase()}`,
          travelType,
          groupCategory,
          budgetLevel,
          durationDays,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setJourneyResult(data.optimizedItinerary);
        setActiveSlide(0);
      }
    } catch (error) {
      console.error('Failed to generate journey blueprint:', error);
    } finally {
      setIsGeneratingJourney(false);
    }
  };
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
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          groupType: 'Friends & Group',
          budgetLevel: 3
        }),
      });
      const data = await response.json();
      if (data.success) {
        setItinerary(data.optimizedItinerary);
        console.log("Itinerary generated from backend:", data.optimizedItinerary);
      }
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

  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState<number>(305);
  const [loadingRate, setLoadingRate] = useState(false);

  const [items, setItems] = useState([
    { id: 1, name: 'Accommodation (per night)', cost: 50, days: 3 },
    { id: 2, name: 'Transport & Tuktuks', cost: 20, days: 3 },
    { id: 3, name: 'Food & Dining (per day)', cost: 30, days: 3 },
    { id: 4, name: 'Activities & Safari Entry', cost: 70, days: 1 },
  ]);

  const [newItemName, setNewItemName] = useState('');
  const [newItemCost, setNewItemCost] = useState('');
  const [newItemDays, setNewItemDays] = useState('1');

  useEffect(() => {
    async function fetchRates() {
      setLoadingRate(true);
      try {
        const res = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
        const data = await res.json();
        if (data && data.rates && data.rates.LKR) {
          setExchangeRate(data.rates.LKR);
        }
      } catch (error) {
        console.error('Failed to fetch live exchange rate', error);
      } finally {
        setLoadingRate(false);
      }
    }
    fetchRates();
  }, [baseCurrency]);

  const handleCostChange = (id: number, val: string) => {
    const num = parseFloat(val) || 0;
    setItems(items.map(item => item.id === id ? { ...item, cost: num } : item));
  };

  const handleDaysChange = (id: number, val: string) => {
    const num = parseInt(val) || 1;
    setItems(items.map(item => item.id === id ? { ...item, days: num } : item));
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemCost) return;
    setItems([
      ...items,
      {
        id: Date.now(),
        name: newItemName,
        cost: parseFloat(newItemCost) || 0,
        days: parseInt(newItemDays) || 1,
      },
    ]);
    setNewItemName('');
    setNewItemCost('');
    setNewItemDays('1');
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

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
              <h1 className="text-6xl sm:text-7xl lg:text-8xl font-serif text-[#1B3B2B] mb-3 tracking-tight font-normal">
                Sri Lanka
              </h1>
              <p className="text-base sm:text-lg text-white max-w-xl mb-6 font-medium leading-relaxed drop-shadow-md">
                Ancient heritage. Breathtaking landscapes. Unforgettable journeys.
              </p>
            </div>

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
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="bg-[#b47a1e] text-white w-12 h-12 rounded-full font-medium hover:bg-[#966316] transition shadow-md disabled:opacity-50 flex items-center justify-center text-lg shrink-0"
              >
                {loading ? '...' : '→'}
              </button>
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
                  backgroundColor: 'rgba(255, 255, 255, 0.45)', // More transparent glassy look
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

            {itinerary && !loading && (
              <div
                className="fade-in-down rounded-3xl p-6 text-[#2A211C] max-h-[500px] overflow-y-auto"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.5)', // Increased transparency (50% see-through)
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}
              >
                <div className="flex justify-between items-center mb-4 border-b border-black/10 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#C29B38]">AI Recommended Plan</span>
                    <h3 className="text-lg font-serif font-bold text-[#1B3B2B]">{itinerary.title}</h3>
                  </div>
                  <button
                    onClick={() => setItinerary(null)}
                    className="text-gray-600 hover:text-red-600 text-xs font-bold px-2 py-1 transition"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3">
                  {itinerary.days?.map((day: any) => (
                    <div
                      key={day.day}
                      className="p-3.5 rounded-2xl shadow-sm border border-white/40"
                      style={{ backgroundColor: 'rgba(253, 251, 247, 0.65)' }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#C29B38]">Day {day.day}</span>
                        <span className="text-[11px] font-semibold text-[#1B3B2B]">{day.title}</span>
                      </div>
                      <ul className="space-y-1 mt-2">
                        {day.activities.map((act: string, idx: number) => (
                          <li key={idx} className="text-xs text-gray-800 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1B3B2B] shrink-0"></span>
                            {act}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
        ...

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
                      className={`p-2.5 rounded-xl text-[11px] font-medium border transition-all text-center ${travelType === style ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] font-bold shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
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
                      className={`p-2.5 rounded-xl text-[11px] font-medium border transition-all text-center ${groupCategory === group ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] font-bold shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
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
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#C29B38]"
                  >
                    {durationOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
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
                <div className="grid grid-cols-3 gap-2">
                  {(['car', 'train', 'bus'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTransportMode(m)}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition ${transportMode === m ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
                    >
                      {m === 'car' && <Car className="w-3.5 h-3.5" />}
                      {m === 'train' && <Train className="w-3.5 h-3.5" />}
                      {m === 'bus' && <Bus className="w-3.5 h-3.5" />}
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

          {/* Right Panel: Google Maps Mock UI Placeholder */}
          <div className="lg:col-span-7 h-full">
            <div className="bg-white rounded-3xl p-4 shadow-xl border border-amber-900/15 relative overflow-hidden flex flex-col justify-between h-full">              <div className="flex justify-between items-center mb-4 px-2">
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

                <div className="z-10 bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl border border-white/40 text-center max-w-sm space-y-2">
                  <Navigation className="w-8 h-8 text-[#C29B38] mx-auto" />
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B]">Interactive Map Ready</h4>
                  <p className="text-xs text-gray-600 leading-relaxed font-medium">
                    This viewport updates live with your selected journey parameters, waypoints, and optimized route calculations.
                  </p>
                </div>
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

      {/* Footer / End of Home Page Section */}
      <footer className="mt-20 border-t border-gray-200/60 bg-white/40 backdrop-blur-md pt-16 pb-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-serif font-bold text-[#1F1714]">
              CeylonWise <span className="text-[#C29B38]">| EXPLORE SRI LANKA</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-sm leading-relaxed">
              Your intelligent travel companion for discovering the wonders of Sri Lanka. Plan routes, save custom itineraries, and travel like a local.
            </p>
          </div>

          {/* Quick Links */}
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

          {/* Account / Legal */}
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

        {/* Bottom Copyright Bar */}
        <div className="max-w-7xl mx-auto pt-8 border-t border-gray-200/40 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© 2026 CeylonWise. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Designed for smart travelers across Sri Lanka 🇱🇰</p>
        </div>
      </footer>
    </main>
  );
}