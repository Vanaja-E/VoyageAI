
"use client";

import dynamic from "next/dynamic";

export type MapPoint = {
  name: string;
  lat: number;
  lon: number;
};

export type MapPlace = {
  id: string;
  name: string;
  category: "Attraction" | "Hotel" | "Restaurant";
  lat: number;
  lon: number;
  address: string;
};

export type MapRouteData = {
  start: MapPoint;
  destination: MapPoint;
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][];
  places: MapPlace[];
};

const MapDisplay = dynamic(() => import("./TravelMapDisplay"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
      Loading interactive map...
    </div>
  ),
});

export default function TravelMap({
  route,
}: {
  route: MapRouteData;
}) {
  return <MapDisplay route={route} />;
}
