// frontend/app/about/page.tsx

"use client";

import Navbar from '../components/Navbar';
import { Compass, Sparkles, ShieldCheck, Cpu, MapPin, Users, GraduationCap, ArrowRight, ExternalLink } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      {/* Main Container with pt-36 to clear fixed navbar */}
      <div className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 pt-36 pb-16 space-y-12">
        
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/60 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B3B2B] shadow-sm">
            <GraduationCap className="w-4 h-4 text-[#C29B38]" /> 
            <span>Undergraduate Degree Project • OUSL</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#1B3B2B] tracking-tight">
            About CeylonWise
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            An intelligent, AI-driven personal travel recommendation and route planning platform built specifically to master Sri Lanka’s unique geography and monsoon weather patterns.
          </p>
        </div>

        {/* Academic Project Origin Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-amber-900/10 space-y-8">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C29B38] font-bold">Academic Origin</p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3B2B]">Engineered for Excellence at OUSL</h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
              Developed as part of the <span className="font-bold text-[#1B3B2B]">BSc (Hons) in Information Technology</span> degree programme at <span className="font-semibold text-[#1B3B2B]">The Open University of Sri Lanka (OUSL)</span>. Built collaboratively by a dedicated 3-member team, CeylonWise bridges personal preference matching, seasonal climate awareness, and automated geographic route efficiency.
            </p>
          </div>

          {/* Team Members Grid with LinkedIn links */}
          <div className="space-y-4 pt-2 border-t border-amber-900/10">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C29B38]" />
              <h3 className="font-serif font-bold text-lg text-[#1B3B2B]">The Development Team & Profiles</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Member 1: Polgampola */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-amber-900/10 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-wider">Data & ML Engine</span>
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B]">P.R.N.D. Polgampola</h4>
                  <p className="text-xs text-gray-500">Dataset curation, recommendation engine & seasonal filtering.</p>
                </div>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:text-[#C29B38] transition pt-2 border-t border-gray-200/60"
                >
                  <span>Connect on LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Member 2: Induwara */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-amber-900/10 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-wider">Backend & Routing</span>
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B]">A.B.R. Induwara</h4>
                  <p className="text-xs text-gray-500">Database design, K-Means clustering & route optimization.</p>
                </div>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:text-[#C29B38] transition pt-2 border-t border-gray-200/60"
                >
                  <span>Connect on LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Member 3: Fernando */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-amber-900/10 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-wider">Frontend & UI/UX</span>
                  <h4 className="font-serif font-bold text-base text-[#1B3B2B]">K.S.A. Fernando</h4>
                  <p className="text-xs text-gray-500">Architecture, Questionnaire flow, map integration & interface design.</p>
                </div>
                <a 
                  href="https://www.linkedin.com/in/sonal-fernando-a169b1338/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:text-[#C29B38] transition pt-2 border-t border-gray-200/60"
                >
                  <span>Connect on LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

            </div>
          </div>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 space-y-4 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center text-xl font-bold mb-4 shadow-sm border border-amber-100">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#1B3B2B] mb-2">Content-Based AI</h3>
              <p className="text-xs text-gray-600 font-medium leading-relaxed">
                Transforms traveler preferences (budget, pace, and interests) into feature vectors using cosine similarity scoring to recommend the ideal destinations.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 space-y-4 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center text-xl font-bold mb-4 shadow-sm border border-amber-100">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#1B3B2B] mb-2">Smart Route Optimisation</h3>
              <p className="text-xs text-gray-600 font-medium leading-relaxed">
                Groups destinations into daily clusters using K-Means clustering and applies TSP-style heuristics to sequence visits and minimise travel time.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 space-y-4 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center text-xl font-bold mb-4 shadow-sm border border-amber-100">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#1B3B2B] mb-2">Seasonal Filtering</h3>
              <p className="text-xs text-gray-600 font-medium leading-relaxed">
                Automatically filters out destinations affected unfavorably by Sri Lanka's dual monsoon patterns (Yala and Maha) based on the month of travel.
              </p>
            </div>
          </div>
        </div>

        {/* Mission Statement Box */}
        <div className="bg-[#1B3B2B] text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <p className="text-[10px] tracking-[0.25em] uppercase text-[#C29B38] font-bold">Your Sri Lanka. Your Preferences.</p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">Ready to Experience Your Perfect Journey?</h2>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-medium">
              Explore curated regions, map out custom waypoints, and keep your personal travel journal organized in one intuitive platform.
            </p>
          </div>
          <a 
            href="/destinations"
            className="px-6 py-3.5 rounded-xl bg-[#C29B38] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#A9832A] transition shadow-lg shrink-0 flex items-center gap-2"
          >
            <span>Explore Destinations</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

      </div>
    </main>
  );
}