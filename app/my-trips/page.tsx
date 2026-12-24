
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

type Trip = {
  id: string;
  title: string;
  destination: string;
  startingLocation?: string | null;
  budget: number;
  travellers: number;
  days: number;
  transport?: string | null;
  interest?: string | null;
  itinerary?: string | null;
  createdAt: string;
};

type EditForm = {
  title: string;
  startingLocation: string;
  destination: string;
  budget: string;
  travellers: string;
  days: string;
  transport: string;
  interest: string;
};

const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

const emptyForm: EditForm = {
  title: "",
  startingLocation: "",
  destination: "",
  budget: "",
  travellers: "1",
  days: "1",
  transport: "",
  interest: "",
};

export default function MyTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function loadTrips() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/trips", {
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        setNeedsLogin(true);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to load saved trips.");
      }

      setNeedsLogin(false);
      setTrips(data.trips || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load trips."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTrips();
  }, []);

  function startEditing(trip: Trip) {
    setEditingTripId(trip.id);
    setError("");

    setEditForm({
      title: trip.title || "",
      startingLocation: trip.startingLocation || "",
      destination: trip.destination || "",
      budget: String(trip.budget),
      travellers: String(trip.travellers),
      days: String(trip.days),
      transport: trip.transport || "",
      interest: trip.interest || "",
    });
  }

  function cancelEditing() {
    setEditingTripId(null);
    setEditForm(emptyForm);
    setError("");
  }

  function updateForm(field: keyof EditForm, value: string) {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingTripId) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/trips/${editingTripId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editForm.title.trim() || `${editForm.destination.trim()} trip`,
          startingLocation: editForm.startingLocation.trim() || null,
          destination: editForm.destination.trim(),
          budget: Number(editForm.budget),
          travellers: Number(editForm.travellers),
          days: Number(editForm.days),
          transport: editForm.transport.trim() || null,
          interest: editForm.interest.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update trip.");
      }

      setTrips((previous) =>
        previous.map((trip) =>
          trip.id === editingTripId ? data.trip : trip
        )
      );

      setEditingTripId(null);
      setEditForm(emptyForm);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update trip."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteTrip(id: string) {
    if (!window.confirm("Delete this saved trip?")) return;

    try {
      const response = await fetch(`/api/trips/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete trip.");
      }

      setTrips((previous) =>
        previous.filter((trip) => trip.id !== id)
      );

      if (editingTripId === id) {
        cancelEditing();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete trip."
      );
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/"
          className="inline-flex rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          ← Back to Home
        </Link>

        <header className="mt-6 rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-600 p-8 text-white shadow-lg">
          <div className="text-5xl">🧳</div>

          <h1 className="mt-3 text-3xl font-bold">
            My Saved Trips
          </h1>

          <p className="mt-2 text-blue-100">
            View and manage the trips saved to your VoyageAI account.
          </p>
        </header>

        {needsLogin ? (
          <section className="mt-6 rounded-2xl bg-white p-7 shadow">
            <h2 className="text-xl font-bold">
              Log in to see your trips
            </h2>

            <div className="mt-4 flex gap-3">
              <Link
                href="/login"
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="rounded-xl border px-5 py-3 font-semibold text-blue-700"
              >
                Sign up
              </Link>
            </div>
          </section>
        ) : loading ? (
          <p className="mt-6 rounded-xl bg-white p-6 text-gray-600">
            Loading saved trips...
          </p>
        ) : trips.length ? (
          <div className="mt-6 space-y-4">

            {trips.map((trip) => (
              <article
                key={trip.id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {trip.title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {trip.startingLocation
                        ? `${trip.startingLocation} → `
                        : ""}
                      {trip.destination}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        editingTripId === trip.id
                          ? cancelEditing()
                          : startEditing(trip)
                      }
                      className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      {editingTripId === trip.id ? "Close Edit" : "✏️ Edit"}
                    </button>

                    <button
                      onClick={() => void deleteTrip(trip.id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {editingTripId === trip.id ? (
                  <form
                    onSubmit={saveChanges}
                    className="mt-5 space-y-4 rounded-xl border border-blue-100 bg-blue-50/50 p-5"
                  >
                    <h3 className="text-lg font-bold text-blue-900">
                      Edit Trip Details
                    </h3>

                    <div>
                      <label className="mb-1 block text-sm font-semibold text-gray-700">
                        Trip Title
                      </label>
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          updateForm("title", e.target.value)
                        }
                        maxLength={120}
                        placeholder="Enter trip title"
                        className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Starting Location
                        </label>
                        <input
                          type="text"
                          value={editForm.startingLocation}
                          onChange={(e) =>
                            updateForm("startingLocation", e.target.value)
                          }
                          maxLength={120}
                          placeholder="e.g. Bengaluru"
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Destination *
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.destination}
                          onChange={(e) =>
                            updateForm("destination", e.target.value)
                          }
                          maxLength={120}
                          placeholder="Enter destination"
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Budget (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="100000000"
                          value={editForm.budget}
                          onChange={(e) =>
                            updateForm("budget", e.target.value)
                          }
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Number of Travellers *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="100"
                          step="1"
                          value={editForm.travellers}
                          onChange={(e) =>
                            updateForm("travellers", e.target.value)
                          }
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Duration (Days) *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="365"
                          step="1"
                          value={editForm.days}
                          onChange={(e) =>
                            updateForm("days", e.target.value)
                          }
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-semibold text-gray-700">
                          Transport Preference
                        </label>
                        <input
                          type="text"
                          value={editForm.transport}
                          onChange={(e) =>
                            updateForm("transport", e.target.value)
                          }
                          maxLength={60}
                          placeholder="e.g. Train, Bus, Flight"
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-semibold text-gray-700">
                        Interests
                      </label>
                      <input
                        type="text"
                        value={editForm.interest}
                        onChange={(e) =>
                          updateForm("interest", e.target.value)
                        }
                        maxLength={120}
                        placeholder="e.g. Beaches, Adventure, Food"
                        className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={saving}
                        className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <span className="text-gray-500">Budget</span>
                        <p className="font-bold text-blue-800">
                          {money(trip.budget)}
                        </p>
                      </div>

                      <div className="rounded-lg bg-blue-50 p-3">
                        <span className="text-gray-500">Duration</span>
                        <p className="font-bold text-blue-800">
                          {trip.days} days
                        </p>
                      </div>

                      <div className="rounded-lg bg-blue-50 p-3">
                        <span className="text-gray-500">Travellers</span>
                        <p className="font-bold text-blue-800">
                          {trip.travellers}
                        </p>
                      </div>
                    </div>

                    {trip.itinerary && (
                      <details className="mt-5 overflow-hidden rounded-xl border border-blue-100">
                        <summary className="cursor-pointer bg-blue-50 px-4 py-3 font-semibold text-blue-700 hover:bg-blue-100">
                          🗺️ View saved itinerary
                        </summary>

                        <div className="bg-white p-5 text-sm leading-7 text-gray-700">
                          <ReactMarkdown
                            components={{
                              h1: ({ children }) => (
                                <h1 className="mb-4 mt-5 text-2xl font-bold text-blue-800">
                                  {children}
                                </h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className="mb-3 mt-6 border-b border-blue-100 pb-2 text-xl font-bold text-blue-800">
                                  {children}
                                </h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className="mb-2 mt-4 text-lg font-bold text-gray-900">
                                  {children}
                                </h3>
                              ),
                              p: ({ children }) => (
                                <p className="mb-3 text-gray-700">
                                  {children}
                                </p>
                              ),
                              strong: ({ children }) => (
                                <strong className="font-bold text-gray-900">
                                  {children}
                                </strong>
                              ),
                              ul: ({ children }) => (
                                <ul className="mb-4 ml-6 list-disc space-y-2">
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="mb-4 ml-6 list-decimal space-y-2">
                                  {children}
                                </ol>
                              ),
                              li: ({ children }) => (
                                <li className="pl-1 text-gray-700">
                                  {children}
                                </li>
                              ),
                              blockquote: ({ children }) => (
                                <blockquote className="my-4 border-l-4 border-blue-400 bg-blue-50 px-4 py-3 text-gray-700">
                                  {children}
                                </blockquote>
                              ),
                              hr: () => (
                                <hr className="my-5 border-gray-200" />
                              ),
                              code: ({ children }) => (
                                <code className="rounded bg-gray-100 px-1.5 py-1 text-blue-700">
                                  {children}
                                </code>
                              ),
                            }}
                          >
                            {trip.itinerary}
                          </ReactMarkdown>
                        </div>
                      </details>
                    )}
                  </>
                )}
              </article>
            ))}

          </div>
        ) : (
          <section className="mt-6 rounded-2xl bg-white p-7 text-center shadow">
            <div className="text-4xl">🗺️</div>

            <h2 className="mt-3 text-xl font-bold">
              No saved trips yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Generate a travel plan and save it to your account.
            </p>

            <Link
              href="/"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
            >
              Plan a trip
            </Link>
          </section>
        )}

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

      </div>
    </main>
  );
}
