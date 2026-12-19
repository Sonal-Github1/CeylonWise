// frontend/app/destinations/page.tsx

"use client";

import Navbar from '../components/Navbar';
import { MapPin, Compass, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DestinationsPage() {
  const router = useRouter();

  const destinations = [
    {
      id: 1,
      name: 'Sigiriya & The Cultural Triangle',
      category: 'Ancient Heritage',
      region: 'Central Province',
      image: '/images/destinations/sigiriya.jpg',
      description: 'Home to the iconic ancient rock fortress, magnificent frescoes, and sweeping panoramic views of surrounding lush jungles.',
      highlights: ['Lion Rock', 'Pidurangala', 'Ancient Frescoes'],
    },
    {
      id: 2,
      name: 'Ella & The Hill Country',
      category: 'Nature & Highlands',
      region: 'Uva Province',
      image: '/images/destinations/ell.jpg',
      description: 'A misty mountain village surrounded by emerald tea plantations, cascading waterfalls, and the legendary Nine Arch Bridge.',
      highlights: ['Nine Arch Bridge', 'Little Adam’s Peak', 'Ravana Falls'],
    },
    {
      id: 3,
      name: 'Galle Fort & The Southern Coast',
      category: 'Coastal & History',
      region: 'Southern Province',
      image: '/images/destinations/gal.jpg',
      description: 'A 17th-century UNESCO World Heritage Dutch colonial fort filled with boutique cafes, artisan shops, and stunning ocean ramparts.',
      highlights: ['Dutch Fort Ramparts', 'Mirissa Whale Watching', 'Unawatuna Beach'],
    },
    {
      id: 4,
      name: 'Kandy & The Sacred City',
      category: 'Culture & Spirituality',
      region: 'Central Province',
      image: '/images/destinations/kan.jpg',
      description: 'The cultural capital nestled around a serene lake, famous for housing the sacred Temple of the Tooth Relic.',
      highlights: ['Temple of the Tooth', 'Kandy Lake', 'Royal Botanical Gardens'],
    },
    {
      id: 5,
      name: 'Yala National Park',
      category: 'Wildlife & Safari',
      region: 'Southern & Uva Province',
      image: '/images/destinations/yala.jpg',
      description: 'Sri Lanka’s premier wildlife sanctuary renowned for having one of the highest leopard densities in the world, alongside elephants and sloth bears.',
      highlights: ['Leopard Safaris', 'Wildlife Tracking', 'Scenic Coastline'],
    },
    {
      id: 6,
      name: 'Nuwara Eliya (Little England)',
      category: 'Highlands & Tea',
      region: 'Central Province',
      image: '/images/destinations/eilya.jpg',
      description: 'Set against Sri Lanka’s highest peaks, known for its cool climate, colonial-era architecture, vast tea estates, and cascading waterfalls.',
      highlights: ['Horton Plains', 'Tea Factory Tours', 'Gregory Lake'],
    },
    {
      id: 7,
      name: 'Mirissa & The Coastal South',
      category: 'Beach & Marine Life',
      region: 'Southern Province',
      image: '/images/destinations/miri.jpg',
      description: 'A tropical beach paradise famous for world-class blue whale watching, coconut tree hill viewpoints, and vibrant sunset beach bars.',
      highlights: ['Whale Watching', 'Coconut Tree Hill', 'Secret Beach'],
    },
    {
      id: 8,
      name: 'Sigiriya & Polonnaruwa Ruins',
      category: 'Ancient Kingdom',
      region: 'North Central Province',
      image: '/images/destinations/anur.jpg',
      description: 'Explore the remarkably preserved medieval capital of Sri Lanka featuring ancient royal palaces, towering Buddha statues, and stone temples.',
      highlights: ['Gal Vihara', 'Ancient Royal Palace', 'Parakrama Samudraya'],
    },
  ];

  const handleViewItinerary = (destination: (typeof destinations)[number]) => {
    const itinerary = {
      source: 'destination-catalog',
      title: `${destination.name} Route`,
      summary: destination.description,
      locations: destination.highlights.map((highlight) => ({
        name: highlight,
        category: destination.category,
        description: `Explore ${highlight} in ${destination.name}.`,
        highlights: [],
        waypoints: [],
        day: 1,
      })),
      days: [
        {
          day: 1,
          title: `Explore ${destination.name}`,
          activities: destination.highlights,
        },
      ],
    };

    try {
      sessionStorage.setItem(
        'ceylonwise_selected_itinerary',
        JSON.stringify({
          id: `destination-${destination.id}`,
          details: {
            itinerary,
            preferences: {
              routeAndWaypointControl: {
                startingPoint: '',
                finalDestination: '',
                transportMode: 'car',
                waypoints: [],
              },
            },
          },
        })
      );
      router.push('/#itinerary-map');
    } catch (error) {
      console.error('Could not open destination itinerary:', error);
      alert('Could not open this itinerary. Please try again.');
    }
  };

  return (
    <main className="min-h-screen text-[#2A211C] relative bg-[#FBF9F5] flex flex-col">
      <Navbar />

      {/* Main Container with pt-44 to clear fixed navbar */}
      <div className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 pt-44 pb-16 space-y-10">
        
        {/* Header Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[#1B3B2B] font-bold">
            CEYLONWISE DESTINATIONS
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#1B3B2B] tracking-tight">
            Explore Iconic Sri Lankan Wonders
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            From misty highland mountains to ancient historical fortresses and sun-kissed coastlines, discover the island’s most breathtaking locations.
          </p>
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          {destinations.map((dest) => (
            <div 
              key={dest.id} 
              className="bg-white rounded-3xl overflow-hidden shadow-xl border border-amber-900/10 flex flex-col justify-between hover:shadow-2xl transition group"
            >
              {/* Image Banner Space */}
              <div className="relative h-56 w-full bg-gray-100 overflow-hidden">
                {/* Actual image rendering from public/images/destinations */}
                <img 
                  src={dest.image} 
                  alt={dest.name} 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                
                {/* Dark gradient overlay for badge visibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>

                {/* Floating Region Tag */}
                <div className="absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-md border border-white/40 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C29B38]" />
                  <span className="text-xs font-bold text-[#1B3B2B]">{dest.region}</span>
                </div>

                {/* Floating Category Tag */}
                <div className="absolute bottom-4 left-4 z-20">
                  <span className="text-[11px] font-bold bg-[#1B3B2B] text-white px-3 py-1 rounded-full shadow-md tracking-wider uppercase">
                    {dest.category}
                  </span>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-8 flex flex-col justify-between flex-1 space-y-6">
                <div className="space-y-3">
                  <h3 className="text-2xl font-serif font-bold text-[#1B3B2B]">
                    {dest.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                    {dest.description}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-2">
                    {dest.highlights.map((highlight, index) => (
                      <span 
                        key={index} 
                        className="text-[11px] bg-gray-50 text-gray-700 font-semibold px-2.5 py-1 rounded-lg border border-gray-200"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleViewItinerary(dest)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#132a1e] transition shadow-sm"
                  >
                    <span>View Itinerary Routes</span>
                    <ArrowRight className="w-4 h-4 text-[#C29B38]" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </main>
  );
}