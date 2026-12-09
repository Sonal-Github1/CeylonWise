"use client";

import Link from "next/link";
import Navbar from "../components/Navbar";
import { Calendar, Compass, MapPin, Route, Sparkles } from "lucide-react";

interface UserDashboardProps {
  user: {
    name: string;
    email: string;
    createdAt: string;
  };
  journeys: {
    id: string;
    title: string;
    groupType: string;
    createdAt: string;
    summary: string;
    duration: string;
    route: string;
    days: {
      day: number;
      title: string;
      activities: string[];
    }[];
  }[];
}

export default function UserDashboardPage({
  user: account,
  journeys,
}: UserDashboardProps) {
  const joinDate = new Date(account.createdAt).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      <div className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 pt-44 pb-16">
        <section className="bg-white rounded-3xl p-8 shadow-xl border border-amber-900/10 mb-10 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-[#1B3B2B] text-white flex items-center justify-center text-2xl font-serif font-bold shadow-md shrink-0">
            {account.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-[#C29B38] mb-1">
              Your CeylonWise profile
            </p>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3B2B] mb-1">
              {account.name}
            </h1>
            <p className="text-sm text-gray-600 font-medium mb-3">{account.email}</p>
            <span className="inline-flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-500">
              <Calendar className="w-3.5 h-3.5 text-[#C29B38]" />
              Member since {joinDate}
            </span>
          </div>
        </section>

        <section aria-labelledby="journey-history-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#C29B38] mb-1">
                Your travel plans
              </p>
              <h2
                id="journey-history-heading"
                className="font-serif font-bold text-2xl text-[#1B3B2B]"
              >
                Previous Journeys
              </h2>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#132a1e] transition shadow-sm"
            >
              <Compass className="w-4 h-4" />
              Plan a journey
            </Link>
          </div>

          {journeys.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-md border border-amber-900/10">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-[#C29B38] flex items-center justify-center mb-4">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#1B3B2B]">
                No journeys saved yet
              </h3>
              <p className="text-sm text-gray-600 mt-2">
                Sign in while planning a trip and your AI-generated journeys will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {journeys.map((journey) => (
                <details
                  key={journey.id}
                  className="group bg-white rounded-2xl shadow-md border border-amber-900/10 overflow-hidden"
                >
                  <summary className="list-none cursor-pointer p-6 hover:bg-amber-50/30 transition">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif font-bold text-lg text-[#1B3B2B]">
                            {journey.title}
                          </h3>
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full">
                            {journey.duration}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          {journey.groupType} · Saved{" "}
                          {new Date(journey.createdAt).toLocaleDateString()}
                        </p>
                        {journey.route && (
                          <p className="text-xs text-[#C29B38] font-semibold flex items-center gap-1">
                            <Route className="w-3.5 h-3.5 shrink-0" />
                            {journey.route}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-[#1B3B2B] group-open:text-[#C29B38]">
                        View journey
                      </span>
                    </div>
                  </summary>

                  <div className="border-t border-gray-100 px-6 py-5 space-y-4">
                    {journey.summary && (
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {journey.summary}
                      </p>
                    )}
                    {journey.days.length > 0 && (
                      <div className="space-y-3">
                        {journey.days.map((day) => (
                          <div
                            key={`${journey.id}-day-${day.day}`}
                            className="rounded-xl bg-gray-50 border border-gray-100 p-4"
                          >
                            <h4 className="font-semibold text-sm text-[#1B3B2B] flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#C29B38]" />
                              Day {day.day}{day.title ? ` · ${day.title}` : ""}
                            </h4>
                            {day.activities.length > 0 && (
                              <ul className="mt-2 ml-6 list-disc space-y-1 text-xs text-gray-600">
                                {day.activities.map((activity, index) => (
                                  <li key={`${day.day}-activity-${index}`}>{activity}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
