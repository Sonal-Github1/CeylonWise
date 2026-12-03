// frontend/app/components/InteractiveMap.tsx
"use client";

import React, { useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, MarkerF } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '1rem',
};

// Default center: Sri Lanka (Kandy area)
const defaultCenter = {
  lat: 7.2906,
  lng: 80.6337,
};

interface InteractiveMapProps {
  startPoint: string;
  destination: string;
  waypoints: string[];
  transportMode: 'car' | 'train' | 'bus' | 'bike';
}

export default function InteractiveMap({
  startPoint,
  destination,
  waypoints,
  transportMode,
}: InteractiveMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);

  // Calculate and render routes when parameters change
  const calculateRoute = useCallback(() => {
    if (!startPoint || !destination || !window.google) return;

    const directionsService = new window.google.maps.DirectionsService();

    // Convert string waypoints to Google Maps API format
    const formattedWaypoints = waypoints.map((wp) => ({
      location: wp,
      stopover: true,
    }));

    // Map UI mode to TravelMode
    let mode = window.google.maps.TravelMode.DRIVING;
    if (transportMode === 'train' || transportMode === 'bus') {
      mode = window.google.maps.TravelMode.TRANSIT;
    } else if (transportMode === 'bike') {
      mode = window.google.maps.TravelMode.BICYCLING;
    }

    directionsService.route(
      {
        origin: startPoint,
        destination: destination,
        waypoints: formattedWaypoints,
        travelMode: mode,
        optimizeWaypoints: true,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK && result) {
          setDirectionsResponse(result);
        } else {
          console.warn('Directions request failed due to ' + status);
        }
      }
    );
  }, [startPoint, destination, waypoints, transportMode]);

  React.useEffect(() => {
    if (isLoaded) {
      calculateRoute();
    }
  }, [isLoaded, calculateRoute]);

  if (loadError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-semibold">
        Error loading Google Maps. Check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full min-h-[480px] bg-sky-50/60 rounded-2xl flex flex-col items-center justify-center gap-2 text-[#1B3B2B]">
        <div className="w-8 h-8 border-4 border-[#C29B38] border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-bold uppercase tracking-wider">Loading Live Map...</span>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={defaultCenter}
      zoom={8}
      options={{
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      }}
    >
      {directionsResponse && (
        <DirectionsRenderer
          directions={directionsResponse}
          options={{
            polylineOptions: {
              strokeColor: '#C29B38',
              strokeWeight: 5,
              strokeOpacity: 0.8,
            },
          }}
        />
      )}
    </GoogleMap>
  );
}