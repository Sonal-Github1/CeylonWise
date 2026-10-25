// frontend/app/travel-tips/page.tsx

"use client";

import { useState } from 'react';
import Navbar from '../components/Navbar';
import { ShieldCheck, CloudSun, Train, Compass, Info, DollarSign, HeartHandshake, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function TravelTipsPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'weather' | 'transport' | 'culture' | 'laws'>('all');

  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      {/* Main Container with pt-36 to clear fixed navbar */}
      <div className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 pt-36 pb-16 space-y-12">

        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/60 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1B3B2B] shadow-sm">
            <ShieldCheck className="w-4 h-4 text-[#C29B38]" />
            <span>Traveler Guide & Essential Knowledge</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1B3B2B] tracking-tight">
            Sri Lanka Travel Tips & Laws
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Navigate the island safely as a seasoned local. Master the monsoon patterns, secure transport, understand cultural etiquette, and stay informed on local laws.
          </p>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex justify-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${activeTab === 'all'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            All Tips
          </button>
          <button
            onClick={() => setActiveTab('weather')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${activeTab === 'weather'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Weather & Monsoons
          </button>
          <button
            onClick={() => setActiveTab('transport')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${activeTab === 'transport'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Transport & Trains
          </button>
          <button
            onClick={() => setActiveTab('culture')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${activeTab === 'culture'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Culture & Etiquette
          </button>
          <button
            onClick={() => setActiveTab('laws')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm border ${activeTab === 'laws'
                ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]'
                : 'bg-white text-gray-700 border-amber-900/10 hover:bg-amber-50/50'
              }`}
          >
            Laws & Regulations
          </button>
        </div>

        {/* Grid of Practical Advice Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* LAW CARD 1: Buddha Image & Religious Offenses */}
          {(activeTab === 'all' || activeTab === 'laws') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-red-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold shadow-sm border border-red-100">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-red-600 tracking-widest">Legal Warning</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Buddha Image & Religious Laws</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Disrespecting Buddhist statues, artifacts, or symbols is a serious criminal offense in Sri Lanka. Posing with your back turned to a Buddha statue for photos or having visible Buddha tattoos can lead to detention, heavy fines, entry refusals, or immediate deportation.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" /> Never pose or take selfies with your back to Buddha statues.
                </li>
              </ul>
            </div>
          )}

          {/* LAW CARD 2: Zero-Tolerance Drug Laws */}
          {(activeTab === 'all' || activeTab === 'laws') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-red-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold shadow-sm border border-red-100">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-red-600 tracking-widest">Strict Offense</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Severe Drug Penalties</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Sri Lanka maintains extremely rigid laws regarding illicit drugs. Possession, use, or trafficking of narcotics—including cannabis and synthetic substances—carries lengthy prison terms, heavy fines, or even capital punishment under local laws.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" /> Avoid carrying or handling unregulated substances completely.
                </li>
              </ul>
            </div>
          )}

          {/* LAW CARD 3: Drone Regulations */}
          {(activeTab === 'all' || activeTab === 'laws') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <Compass className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Aviation Law</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Drone & Aerial Photography Rules</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Flying drones near religious shrines, historical landmarks, government installations, or military bases without prior official approval from the Civil Aviation Authority and Ministry of Defense is strictly prohibited and leads to immediate confiscation.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> Always secure clearance before flying drones anywhere on the island.
                </li>
              </ul>
            </div>
          )}

          {/* LAW CARD 4: Vaping & E-Cigarettes Ban */}
          {(activeTab === 'all' || activeTab === 'laws') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Customs Law</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">E-Cigarettes & Vapes Ban</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    The import, sale, and public use of electronic cigarettes, vapes, and refill cartridges are completely banned under Sri Lankan law. Customs officials routinely inspect baggage upon arrival and confiscate devices, even if intended solely for personal transit.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> Leave e-cigarettes and vaping equipment at home.
                </li>
              </ul>
            </div>
          )}

          {/* LAW CARD 5: Poya Days & Alcohol Regulations */}
          {(activeTab === 'all' || activeTab === 'laws') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <Info className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Cultural Law</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Full Moon (Poya Day) Alcohol Restrictions</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Poya days occur monthly on every full moon and are sacred national Buddhist holidays. By law, the sale of alcohol and meat is strictly prohibited nationwide in restaurants, hotel bars, supermarkets, and liquor outlets.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> Check local calendar dates for Poya days before planning celebrations.
                </li>
              </ul>
            </div>
          )}

          {/* Tip Card 1: Monsoon Weather */}
          {(activeTab === 'all' || activeTab === 'weather') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <CloudSun className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Climate Control</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Understand the Dual Monsoons</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Sri Lanka is shaped by two distinct monsoon systems. When the Yala monsoon affects the south/west coasts (May–Sept), the east coast (Trincomalee/Arugam Bay) remains dry and sunny—and vice versa during the Maha monsoon.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> Check seasonal alignment before booking coastal stays.
                </li>
              </ul>
            </div>
          )}

          {/* Tip Card 2: Train Travel */}
          {(activeTab === 'all' || activeTab === 'transport') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <Train className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Transport</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Kandy to Ella Train Booking</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    Widely celebrated as one of the most scenic train journeys in the world. Observation and 1st-class tickets open 30 days in advance and sell out within minutes.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> 2nd class unreserved offers great cultural interaction.
                </li>
              </ul>
            </div>
          )}

          {/* Tip Card 3: Cultural Etiquette */}
          {(activeTab === 'all' || activeTab === 'culture') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Heritage</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Temple & Religious Customs</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    When visiting sacred sites like the Temple of the Tooth or ancient stupas, shoulders and knees must be covered. Footwear and hats must always be removed before entering temple courtyards.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> Dress modestly and respect sacred architectural spaces.
                </li>
              </ul>
            </div>
          )}

          {/* Tip Card 4: Currency & Payments */}
          {(activeTab === 'all' || activeTab === 'transport') && (
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center font-bold shadow-sm border border-amber-100">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#C29B38] tracking-widest">Finances</span>
                  <h3 className="font-serif font-bold text-xl text-[#1B3B2B]">Cash vs. Card Usage</h3>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">
                    While hotels, supermarkets, and upscale restaurants accept international cards, carrying Sri Lankan Rupees (LKR) in cash is essential for tuk-tuks, local teashops, and rural markets.
                  </p>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-gray-100 text-xs text-gray-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B2B] shrink-0" /> ATMs are widely available across major towns.
                </li>
              </ul>
            </div>
          )}

        </div>

        {/* Bottom Banner */}
        <div className="bg-[#1B3B2B] text-white rounded-3xl p-8 sm:p-10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-serif font-bold text-2xl">Plan Your Itinerary with Confidence</h3>
            <p className="text-xs sm:text-sm text-gray-200 font-medium leading-relaxed">
              Let our intelligent recommendation engine factor in seasonal weather and optimal routes tailored specifically to your dates.
            </p>
          </div>
          <a
            href="/"
            className="px-6 py-3.5 rounded-xl bg-[#C29B38] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#A9832A] transition shadow-md shrink-0"
          >
            Launch Route Planner
          </a>
        </div>

      </div>
    </main>
  );
}