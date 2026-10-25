// frontend/app/components/ItinerarySlideDeck.tsx
"use client";

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Printer, X, Sparkles, Calendar, MapPin, CheckCircle2 } from 'lucide-react';

interface DayPlan {
  day: number;
  title: string;
  activities: string[];
}

interface Itinerary {
  title: string;
  summary: string;
  days: DayPlan[];
}

interface ItinerarySlideDeckProps {
  itinerary: Itinerary;
  onClose: () => void;
}

export default function ItinerarySlideDeck({ itinerary, onClose }: ItinerarySlideDeckProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Total slides = 1 overview slide + number of day slides
  const totalSlides = (itinerary?.days?.length || 0) + 1;

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      
      {/* Printable Wrapper (Styles applied when printing) */}
      <div className="bg-white rounded-3xl shadow-2xl border border-amber-900/15 w-full max-w-3xl overflow-hidden flex flex-col relative max-h-[90vh]">
        
        {/* Top Header Bar */}
        <div className="bg-[#1B3B2B] text-white p-6 flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-[#C29B38] text-white px-3 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" /> CeylonWise Presentation Deck
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">{itinerary.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="Print / Save as PDF"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-[#C29B38]" />
              <span className="hidden sm:inline">Export PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-red-600/80 transition text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slide Content Area */}
        <div className="p-8 sm:p-10 flex-1 overflow-y-auto bg-[#FBF9F5] min-h-[360px] flex flex-col justify-between">
          
          {/* Slide 0: Overview / Summary Slide */}
          {currentSlide === 0 && (
            <div className="space-y-6 my-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-200 mx-auto">
                <MapPin className="w-7 h-7" />
              </div>
              <div className="text-center space-y-3 max-w-xl mx-auto">
                <span className="text-xs uppercase font-bold tracking-widest text-[#C29B38]">Journey Overview</span>
                <h3 className="text-3xl font-serif font-bold text-[#1B3B2B]">Your Customized Sri Lankan Blueprint</h3>
                <p className="text-sm text-gray-600 font-medium leading-relaxed">
                  {itinerary.summary}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md mx-auto text-center">
                <div className="bg-white p-3 rounded-2xl border border-amber-900/10 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Days</span>
                  <span className="text-base font-serif font-bold text-[#1B3B2B]">{itinerary.days?.length || 0} Days</span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-amber-900/10 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">AI Status</span>
                  <span className="text-base font-serif font-bold text-emerald-700">Optimized</span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-amber-900/10 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Destination</span>
                  <span className="text-base font-serif font-bold text-[#1B3B2B]">Sri Lanka</span>
                </div>
              </div>
            </div>
          )}

          {/* Slide 1+: Day-by-Day Slides */}
          {currentSlide > 0 && itinerary.days && (() => {
            const dayData = itinerary.days[currentSlide - 1];
            if (!dayData) return null;
            return (
              <div className="space-y-6 my-auto">
                <div className="flex items-center justify-between border-b border-amber-900/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B3B2B] text-white flex items-center justify-center font-serif font-bold text-lg shadow-md">
                      D{dayData.day}
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#C29B38]">Day Schedule</span>
                      <h3 className="text-2xl font-serif font-bold text-[#1B3B2B]">{dayData.title}</h3>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">
                    Slide {currentSlide} of {totalSlides - 1}
                  </span>
                </div>

                <div className="space-y-3 bg-white p-6 rounded-3xl shadow-sm border border-amber-900/10">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] mb-2">Planned Activities & Stops</h4>
                  <ul className="space-y-3">
                    {dayData.activities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-gray-700 font-medium">
                        <CheckCircle2 className="w-5 h-5 text-[#1B3B2B] shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()}

        </div>

        {/* Footer Navigation Controls */}
        <div className="bg-white px-8 py-4 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={currentSlide === 0}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all ${currentSlide === idx ? 'w-6 bg-[#C29B38]' : 'w-2 bg-gray-200'}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={currentSlide === totalSlides - 1}
            className="px-5 py-2.5 rounded-xl bg-[#1B3B2B] text-white text-xs font-bold hover:bg-[#132a1e] transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-sm"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}