
"use client";

import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import type { MapRouteData, MapPlace } from "./TravelMap";

function createMarker(label: string, color: string) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        background: ${color};
        color: white;
        width: 36px;
        height: 36px;
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 15px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">${label}</div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

function createPlaceIcon(category: MapPlace["category"]) {
  const settings = {
    Attraction: { emoji: "📍", color: "#7c3aed" },
    Hotel: { emoji: "🏨", color: "#ea580c" },
    Restaurant: { emoji: "🍽️", color: "#ca8a04" },
  };

  const selected = settings[category];

  return L.divIcon({
    className: "",
    html: `
      <div style="
        background: ${selected.color};
        color: white;
        width: 36px;
        height: 36px;
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 17px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">${selected.emoji}</div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const earthRadius = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function FitRoute({ route }: { route: MapRouteData }) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds([
      [route.start.lat, route.start.lon],
      [route.destination.lat, route.destination.lon],
    ]);

    route.coordinates.forEach(([lat, lon]) => {
      bounds.extend([lat, lon]);
    });

    route.places.forEach((place) => {
      bounds.extend([place.lat, place.lon]);
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [map, route]);

  return null;
}

const startIcon = createMarker("A", "#16a34a");
const destinationIcon = createMarker("B", "#2563eb");

const categoryDetails = {
  Attraction: {
    icon: "📍",
    color: "text-purple-700",
    background: "bg-purple-50",
  },
  Hotel: {
    icon: "🏨",
    color: "text-orange-700",
    background: "bg-orange-50",
  },
  Restaurant: {
    icon: "🍽️",
    color: "text-yellow-700",
    background: "bg-yellow-50",
  },
};

export default function TravelMapDisplay({
  route,
}: {
  route: MapRouteData;
}) {
  const [selectedPlace, setSelectedPlace] =
    useState<MapPlace | null>(null);

  const center: [number, number] = [
    (route.start.lat + route.destination.lat) / 2,
    (route.start.lon + route.destination.lon) / 2,
  ];

  const selectedDistance = selectedPlace
    ? calculateDistance(
        route.destination.lat,
        route.destination.lon,
        selectedPlace.lat,
        selectedPlace.lon
      )
    : null;

  return (
    <div className="space-y-4">
      {/* Interactive Map */}
      <div className="overflow-hidden rounded-2xl border border-blue-200 shadow-md">
        <MapContainer
          center={center}
          zoom={7}
          scrollWheelZoom={true}
          className="h-[480px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Starting Location */}
          <Marker
            position={[route.start.lat, route.start.lon]}
            icon={startIcon}
          >
            <Popup>
              <strong>Starting Location</strong>
              <br />
              {route.start.name}
            </Popup>
          </Marker>

          {/* Destination */}
          <Marker
            position={[
              route.destination.lat,
              route.destination.lon,
            ]}
            icon={destinationIcon}
          >
            <Popup>
              <strong>Destination</strong>
              <br />
              {route.destination.name}
            </Popup>
          </Marker>

          {/* Road Route */}
          {route.coordinates.length > 0 && (
            <Polyline
              positions={route.coordinates}
              pathOptions={{
                color: "#2563eb",
                weight: 5,
                opacity: 0.8,
              }}
            />
          )}

          {/* Nearby Places with Clustering */}
          <MarkerClusterGroup
            chunkedLoading
            showCoverageOnHover={false}
            maxClusterRadius={55}
            spiderfyOnMaxZoom={true}
          >
            {route.places.map((place) => (
              <Marker
                key={place.id}
                position={[place.lat, place.lon]}
                icon={createPlaceIcon(place.category)}
                eventHandlers={{
                  click: () => setSelectedPlace(place),
                }}
              >
                <Popup>
                  <div className="min-w-[180px]">
                    <p className="mb-1 text-xs font-bold uppercase text-blue-700">
                      {place.category}
                    </p>

                    <strong>{place.name}</strong>

                    <p className="mt-1 text-sm text-gray-600">
                      {place.address || "Address unavailable"}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>

          <FitRoute route={route} />
        </MapContainer>
      </div>

      {/* Selected Place Details Panel */}
      <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">
            📍 Nearby Place Details
          </h3>

          {selectedPlace && (
            <button
              type="button"
              onClick={() => setSelectedPlace(null)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              Clear
            </button>
          )}
        </div>

        {selectedPlace && selectedDistance !== null ? (
          <div className="space-y-3">
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
                categoryDetails[selectedPlace.category].background
              } ${
                categoryDetails[selectedPlace.category].color
              }`}
            >
              <span>
                {categoryDetails[selectedPlace.category].icon}
              </span>

              {selectedPlace.category}
            </div>

            <h4 className="text-xl font-bold text-gray-900">
              {selectedPlace.name}
            </h4>

            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <span className="font-semibold text-gray-800">
                  Address:
                </span>{" "}
                {selectedPlace.address || "Address unavailable"}
              </p>

              <p>
                <span className="font-semibold text-gray-800">
                  Distance from destination:
                </span>{" "}
                {selectedDistance.toFixed(2)} km
              </p>
            </div>

            <p className="text-xs text-gray-500">
              Distance is calculated as a straight-line distance,
              not actual road or walking distance.
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-blue-50 p-4 text-sm text-gray-600">
            Select an attraction, hotel or restaurant marker on
            the map to view its details here.
          </div>
        )}
      </div>
    </div>
  );
}
