
"use client";

import { useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function StudentTravelPage() {
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("5000");
  const [students, setStudents] = useState("2");
  const [days, setDays] = useState("3");
  const [transport, setTransport] = useState("Bus");
  const [interests, setInterests] = useState("Sightseeing");

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Fix escaped Markdown characters returned by AI
  function cleanMarkdown(value: string) {
    return value
      .replace(/\r\n/g, "\n")
      .replace(/\\([#*_`[\]()])/g, "$1")
      .trim();
  }

  // Generate AI student travel plan
  async function generateStudentPlan() {
    if (!destination.trim()) {
      setError("Please enter your travel destination.");
      return;
    }

    if (
      !Number.isFinite(Number(budget)) ||
      !Number.isFinite(Number(students)) ||
      !Number.isFinite(Number(days)) ||
      Number(budget) <= 0 ||
      Number(students) <= 0 ||
      Number(days) <= 0
    ) {
      setError("Please enter valid budget, student and travel day values.");
      return;
    }

    setLoading(true);
    setError("");
    setPlan("");
    setCopied(false);

    try {
      const response = await fetch("/api/generate-student-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination: destination.trim(),
          budget,
          students,
          days,
          transport,
          interests,
        }),
      });

      // Check that the server returned JSON
      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error(
          "The API did not return JSON. Please check your API route and restart the server."
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to generate your student travel plan."
        );
      }

      if (!data.plan) {
        throw new Error("The AI did not return a travel plan. Please try again.");
      }

      setPlan(cleanMarkdown(data.plan));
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

  // Copy generated plan
  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(plan);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy the plan. Please try selecting the text manually.");
    }
  }

  // Reset planner
  function resetPlanner() {
    setDestination("");
    setBudget("5000");
    setStudents("2");
    setDays("3");
    setTransport("Bus");
    setInterests("Sightseeing");
    setPlan("");
    setError("");
    setCopied(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Back to Home */}
        <Link
          href="/"
          className="mb-6 inline-flex rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          ← Back to Home
        </Link>

        {/* Header */}
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white shadow-lg">
          <div className="mb-3 text-5xl">🎓</div>

          <h1 className="mb-3 text-3xl font-bold md:text-4xl">
            Student Travel Planner
          </h1>

          <p className="max-w-2xl text-indigo-100">
            Explore more, spend less! Plan affordable student trips with
            intelligent recommendations, budget-friendly stays and exciting
            experiences.
          </p>
        </div>

        {/* Travel Form */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-md md:p-8">

          <h2 className="mb-2 text-2xl font-bold text-gray-800">
            Plan Your Student Trip
          </h2>

          <p className="mb-6 text-sm text-gray-500">
            Enter your travel details to receive a personalized student travel plan.
          </p>

          <div className="grid gap-5 md:grid-cols-2">

            {/* Destination */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Travel Destination
              </label>

              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Example: Goa, Manali, Coorg"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Total Budget (₹)
              </label>

              <input
                type="number"
                min="1"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Students */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Number of Students
              </label>

              <input
                type="number"
                min="1"
                value={students}
                onChange={(e) => setStudents(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Days */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Number of Travel Days
              </label>

              <input
                type="number"
                min="1"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Transport */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Preferred Transport
              </label>

              <select
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-indigo-500"
              >
                <option>Bus</option>
                <option>Train</option>
                <option>Car</option>
                <option>Bike</option>
                <option>Flight</option>
              </select>
            </div>

            {/* Interests */}
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Travel Interests
              </label>

              <select
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-indigo-500"
              >
                <option>Sightseeing</option>
                <option>Adventure</option>
                <option>Nature</option>
                <option>Historical Places</option>
                <option>Food and Culture</option>
                <option>Relaxation</option>
              </select>
            </div>

          </div>

          {/* Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">

            <button
              onClick={generateStudentPlan}
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-7 py-3 font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Creating Your Student Plan..."
                : "✨ Generate Student Travel Plan"}
            </button>

            <button
              onClick={resetPlanner}
              disabled={loading}
              className="rounded-xl border border-gray-300 px-7 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Reset
            </button>

          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

        </section>

        {/* Feature Cards */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <div className="mb-3 text-3xl">💰</div>
            <h3 className="mb-2 font-bold text-gray-800">
              Affordable Travel
            </h3>
            <p className="text-sm text-gray-500">
              Discover ways to travel while spending less.
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <div className="mb-3 text-3xl">🏨</div>
            <h3 className="mb-2 font-bold text-gray-800">
              Budget Stays
            </h3>
            <p className="text-sm text-gray-500">
              Explore hostels and economical accommodation ideas.
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <div className="mb-3 text-3xl">🎒</div>
            <h3 className="mb-2 font-bold text-gray-800">
              Student Experiences
            </h3>
            <p className="text-sm text-gray-500">
              Find activities suitable for student travellers.
            </p>
          </div>

        </section>

        {/* Loading */}
        {loading && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow">
            <div className="mb-3 text-4xl">✈️</div>

            <h3 className="font-bold text-gray-800">
              VoyageAI is planning your student trip!
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Finding affordable travel ideas and student-friendly experiences...
            </p>
          </div>
        )}

        {/* Generated Travel Plan */}
        {plan && (
          <section className="mt-8 rounded-2xl border border-indigo-100 bg-white p-6 shadow-md md:p-8">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-2xl font-bold text-gray-800">
                🎓 Your Student Travel Plan
              </h2>

              <button
                onClick={copyPlan}
                className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                {copied ? "✓ Copied!" : "Copy Plan"}
              </button>

            </div>

            {/* Markdown Renderer */}
            <article
              className="
                break-words text-gray-700 leading-7
                [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-2xl
                [&_h1]:font-bold [&_h1]:text-indigo-800
                [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-xl
                [&_h2]:font-bold [&_h2]:text-indigo-700
                [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg
                [&_h3]:font-semibold [&_h3]:text-indigo-600
                [&_p]:mb-4
                [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6
                [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6
                [&_li]:mb-2
                [&_strong]:font-bold [&_strong]:text-gray-900
                [&_table]:my-5 [&_table]:w-full
                [&_table]:border-collapse [&_table]:text-sm
                [&_th]:border [&_th]:border-gray-300
                [&_th]:bg-indigo-50 [&_th]:p-3
                [&_th]:text-left [&_th]:font-bold
                [&_td]:border [&_td]:border-gray-300
                [&_td]:p-3
                [&_blockquote]:my-4 [&_blockquote]:border-l-4
                [&_blockquote]:border-indigo-400
                [&_blockquote]:bg-indigo-50
                [&_blockquote]:p-4
                [&_a]:text-indigo-600 [&_a]:underline
              "
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {cleanMarkdown(plan)}
              </ReactMarkdown>
            </article>

          </section>
        )}

        {/* Disclaimer */}
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Note:</strong> Travel costs and accommodation suggestions
          are AI-generated estimates, not confirmed prices or bookings.
          Verify current prices and availability before travelling.
        </div>

      </div>
    </main>
  );
}
