
"use client";

import { useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import TravelMap, { type MapRouteData } from "../components/TravelMap";

function cleanMarkdown(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/\\([#*_`[\]()|])/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function TravelOptimizerPage() {
  const [startingLocation, setStartingLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("15000");
  const [travellers, setTravellers] = useState("2");
  const [days, setDays] = useState("3");
  const [transport, setTransport] = useState("Train");
  const [interest, setInterest] = useState("Adventure");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState("");
  const [mapRoute, setMapRoute] = useState<MapRouteData | null>(null);

  async function generateOptimization() {
    if (!startingLocation.trim() || !destination.trim()) {
      setError("Please enter both starting location and destination.");
      return;
    }

    if (
      !Number.isFinite(Number(budget)) ||
      !Number.isFinite(Number(travellers)) ||
      !Number.isFinite(Number(days)) ||
      Number(budget) <= 0 ||
      Number(budget) > 100000000 ||
      Number(travellers) < 1 ||
      Number(travellers) > 100 ||
      Number(days) < 1 ||
      Number(days) > 365
    ) {
      setError("Please enter valid budget, traveller and travel day values.");
      return;
    }

    if (
      !Number.isInteger(Number(travellers)) ||
      !Number.isInteger(Number(days))
    ) {
      setError("Number of travellers and travel days must be whole numbers.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);

    try {
      const response = await fetch("/api/generate-optimization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startingLocation,
          destination,
          budget,
          travellers,
          days,
          transport,
          interest,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to optimize your journey.");
      }

      if (!data.result) {
        throw new Error("The AI did not return a travel plan.");
      }

      setResult(data.result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function showRouteOnMap() {
    if (!startingLocation.trim() || !destination.trim()) {
      setMapError("Please enter both starting location and destination first.");
      return;
    }

    setMapLoading(true);
    setMapError("");
    setMapRoute(null);

    try {
      const response = await fetch("/api/map-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startingLocation,
          destination,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create your map route.");
      }

      if (!data.route) {
        throw new Error("The map service did not return a route.");
      }

      setMapRoute({
        ...data.route,
        places: Array.isArray(data.route.places)
          ? data.route.places
          : [],
      } as MapRouteData);

      if (data.warning) {
        setMapError(data.warning);
      }
    } catch (err) {
      setMapError(
        err instanceof Error
          ? err.message
          : "Unable to load the map. Please try again."
      );
    } finally {
      setMapLoading(false);
    }
  }

  function resetForm() {
    setStartingLocation("");
    setDestination("");
    setBudget("15000");
    setTravellers("2");
    setDays("3");
    setTransport("Train");
    setInterest("Adventure");

    setResult("");
    setError("");
    setCopied(false);

    setMapRoute(null);
    setMapError("");
    setMapLoading(false);
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the plan. Please try again.");
    }
  }

  const attractions =
    mapRoute?.places.filter(
      (place) => place.category === "Attraction"
    ) ?? [];

  const hotels =
    mapRoute?.places.filter(
      (place) => place.category === "Hotel"
    ) ?? [];

  const restaurants =
    mapRoute?.places.filter(
      (place) => place.category === "Restaurant"
    ) ?? [];

  const placeSections = [
    {
      title: "Tourist attractions",
      emoji: "📍",
      items: attractions,
    },
    {
      title: "Hotels and stays",
      emoji: "🏨",
      items: hotels,
    },
    {
      title: "Restaurants and cafes",
      emoji: "🍽️",
      items: restaurants,
    },
  ];

  const featureCards = [
    {
      icon: "💰",
      title: "Cost Optimization",
      description:
        "Discover affordable alternatives and ways to reduce travel expenses.",
    },
    {
      icon: "🛣️",
      title: "Smarter Routes",
      description:
        "Explore practical transport choices and view your road route on a map.",
    },
    {
      icon: "⏱️",
      title: "Time Optimization",
      description:
        "Organize activities efficiently and avoid unnecessary travel.",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-blue-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/"
          className="mb-6 inline-flex rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          ← Back to Home
        </Link>

        <header className="mb-8 rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-700 p-8 text-white shadow-lg">
          <div className="mb-3 text-5xl">🧭</div>

          <h1 className="mb-3 text-3xl font-bold md:text-4xl">
            Smart Travel Optimizer
          </h1>

          <p className="max-w-2xl leading-7 text-blue-100">
            Travel smarter, save more! Discover economical transport choices,
            optimize your travel time and create an efficient journey with AI
            and interactive maps.
          </p>
        </header>

        {/* Travel input form */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-md md:p-8">
          <h2 className="mb-2 text-2xl font-bold text-gray-800">
            Optimize Your Journey
          </h2>

          <p className="mb-6 text-sm text-gray-500">
            Enter your travel details to receive an intelligent travel plan.
          </p>

          <div className="grid gap-5 md:grid-cols-2">

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Starting Location
              </span>

              <input
                value={startingLocation}
                onChange={(e) => setStartingLocation(e.target.value)}
                placeholder="Example: Bengaluru"
                maxLength={100}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Travel Destination
              </span>

              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Example: Goa"
                maxLength={100}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Total Budget (₹)
              </span>

              <input
                type="number"
                min="1"
                max="100000000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Number of Travellers
              </span>

              <input
                type="number"
                min="1"
                max="100"
                step="1"
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Number of Travel Days
              </span>

              <input
                type="number"
                min="1"
                max="365"
                step="1"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-semibold text-gray-700">
                Preferred Transport
              </span>

              <select
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option>Train</option>
                <option>Bus</option>
                <option>Car</option>
                <option>Bike</option>
                <option>Flight</option>
                <option>Any economical option</option>
              </select>
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block font-semibold text-gray-700">
                Travel Interests
              </span>

              <select
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option>Sightseeing</option>
                <option>Adventure</option>
                <option>Nature</option>
                <option>Historical Places</option>
                <option>Food and Culture</option>
                <option>Relaxation</option>
              </select>
            </label>

          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">

            <button
              onClick={generateOptimization}
              disabled={loading}
              className="rounded-xl bg-blue-600 px-7 py-3 font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Optimizing Your Journey..." : "✨ Optimize My Journey"}
            </button>

            <button
              onClick={showRouteOnMap}
              disabled={mapLoading}
              className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mapLoading ? "Loading Map..." : "🗺️ Show Route on Map"}
            </button>

            <button
              onClick={resetForm}
              disabled={loading || mapLoading}
              className="rounded-xl border border-gray-300 px-7 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Reset
            </button>

          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          {mapError && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              {mapError}
            </p>
          )}
        </section>

        {/* Map loading */}
        {mapLoading && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow">
            <div className="mb-3 text-4xl">🗺️</div>

            <h3 className="font-bold text-gray-800">
              Finding your locations...
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Please wait while VoyageAI prepares your map and nearby places.
            </p>
          </div>
        )}

        {/* Map and route information */}
        {mapRoute && (
          <section className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-md md:p-8">

            <h2 className="mb-2 text-2xl font-bold text-gray-800">
              🗺️ Your Travel Route
            </h2>

            <p className="mb-5 text-sm text-gray-500">
              This map displays an estimated road route between your starting
              point and destination. It does not represent train, bus or flight
              routes.
            </p>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-700">
                  Starting Location
                </p>

                <p className="mt-1 font-bold text-gray-800">
                  {mapRoute.start.name}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-700">
                  Destination
                </p>

                <p className="mt-1 font-bold text-gray-800">
                  {mapRoute.destination.name}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-sm text-gray-500">
                  Estimated Road Distance
                </p>

                <p className="mt-1 text-2xl font-bold text-gray-800">
                  {mapRoute.distanceKm.toLocaleString("en-IN")} km
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-sm text-gray-500">
                  Estimated Driving Time
                </p>

                <p className="mt-1 text-2xl font-bold text-gray-800">
                  {Math.floor(mapRoute.durationMinutes / 60)} hr{" "}
                  {mapRoute.durationMinutes % 60} min
                </p>
              </div>

            </div>

            <div className="mb-4 flex flex-wrap gap-4 text-sm text-gray-600">
              <span>🟢 A: Starting point</span>
              <span>🔵 B: Destination</span>
              <span>🔷 Blue line: Road route</span>
              <span>🟣 Attractions</span>
              <span>🟠 Hotels</span>
              <span>🟡 Restaurants</span>
            </div>

            <TravelMap route={mapRoute} />

            {/* Nearby places */}
            <div className="mt-6 grid gap-5 md:grid-cols-3">

              {placeSections.map((section) => (
                <div
                  key={section.title}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <h3 className="mb-3 font-bold text-gray-800">
                    {section.emoji} {section.title} ({section.items.length})
                  </h3>

                  {section.items.length > 0 ? (
                    <ul className="max-h-64 space-y-3 overflow-y-auto">
                      {section.items.map((place) => (
                        <li
                          key={place.id}
                          className="border-b border-gray-100 pb-2 last:border-0"
                        >
                          <p className="text-sm font-semibold text-gray-800">
                            {place.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {place.address}
                          </p>

                          <a
                            className="mt-1 inline-block text-xs font-semibold text-blue-700 underline"
                            href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=17/${place.lat}/${place.lon}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View on OpenStreetMap
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No mapped places found in this category.
                    </p>
                  )}
                </div>
              ))}

            </div>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Map data © OpenStreetMap contributors. Nearby place information
              depends on community mapping and may be incomplete. Road distance
              and driving time are estimates from OSRM, not live traffic
              predictions or public transport schedules.
            </p>

          </section>
        )}

        {/* Feature cards */}
        <section className="mt-8 grid gap-4 md:grid-cols-3">

          {featureCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 text-3xl">{card.icon}</div>

              <h3 className="mb-2 font-bold text-gray-800">
                {card.title}
              </h3>

              <p className="text-sm leading-6 text-gray-500">
                {card.description}
              </p>
            </div>
          ))}

        </section>

        {/* AI loading */}
        {loading && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow">
            <div className="mb-3 text-4xl">🧭</div>

            <h3 className="font-bold text-gray-800">
              VoyageAI is optimizing your journey!
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Comparing travel options and preparing your optimized itinerary...
            </p>
          </div>
        )}

        {/* AI generated result */}
        {result && (
          <section className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-md md:p-8">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-gray-800">
                🧭 Your Optimized Travel Plan
              </h2>

              <button
                onClick={copyResult}
                className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                {copied ? "Copied!" : "Copy Plan"}
              </button>
            </div>

            <div className="overflow-x-auto break-words leading-7 text-gray-700 [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-blue-800 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-blue-700 [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:mb-3 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2 [&_strong]:font-bold [&_strong]:text-gray-900 [&_table]:my-5 [&_table]:w-full [&_table]:min-w-[600px] [&_table]:border-collapse [&_th]:border [&_th]:bg-blue-50 [&_th]:p-3 [&_th]:text-left [&_td]:border [&_td]:p-3">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {cleanMarkdown(result)}
              </ReactMarkdown>
            </div>

          </section>
        )}

        {/* Important note */}
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          <strong>Important Note:</strong> Travel recommendations and prices
          are AI-generated estimates. The map shows an estimated driving route,
          not live traffic or confirmed public transport information. Verify
          current transport schedules, prices and availability before travelling.
        </div>

      </div>
    </main>
  );
}
