"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";


type BudgetBreakdown = {
  accommodation: number;
  food: number;
  transport: number;
  activities: number;
  other: number;
};

const destinations = [
  {
    name: "Manali",
    country: "Himachal Pradesh, India",
    description: "Mountains, snow and adventure",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800",
    tag: "Mountain Escape",
  },
  {
    name: "Goa",
    country: "India",
    description: "Beaches, sunsets and relaxation",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800",
    tag: "Beach Paradise",
  },
  {
    name: "Coorg",
    country: "Karnataka, India",
    description: "Green hills and coffee plantations",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800",
    tag: "Nature Retreat",
  },
  {
    name: "Bali",
    country: "Indonesia",
    description: "Tropical beaches and culture",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    tag: "Tropical Getaway",
  },
];

const features = [
  {
    icon: "💰",
    title: "Smart Budget Planner",
    description: "Plan trips within your budget with estimated costs and affordable alternatives.",
    color: "bg-blue-50",
    href: "/budget-planner",
  },
  {
    icon: "🛡️",
    title: "Solo Travel Safety",
    description: "Explore useful safety guidance, emergency information and travel tips.",
    color: "bg-green-50",
    href: "/solo-travel-safety",
  },
  {
    icon: "🎓",
    title: "Student Travel",
    description: "Discover affordable destinations and experiences suitable for students.",
    color: "bg-purple-50",
    href: "/student-travel",
  },
  {
    icon: "👥",
    title: "Group Travel",
    description: "Plan trips together, coordinate activities and share travel expenses.",
    color: "bg-orange-50",
    href: "/group-travel",
  },
  {
    icon: "🧭",
    title: "Smart Travel Optimizer",
    description: "Find better routes and organize your journey efficiently.",
    color: "bg-pink-50",
    href: "/travel-optimizer",
  },
  {
    icon: "🤖",
    title: "AI Travel Assistant",
    description: "Get personalized travel suggestions with an intelligent assistant.",
    color: "bg-yellow-50",
    href: "/ai-assistant",
  },
];

const budgetCategories = [
  { key: "accommodation", label: "Accommodation", icon: "🏨" },
  { key: "food", label: "Food", icon: "🍽️" },
  { key: "transport", label: "Transport", icon: "🚕" },
  { key: "activities", label: "Activities", icon: "🎟️" },
  { key: "other", label: "Other expenses", icon: "🧳" },
] as const;

function formatCurrency(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function formatInline(text: string): ReactNode[] {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-gray-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

function ItineraryContent({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-3">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) return <div key={index} className="h-1" />;

        if (line.startsWith("# ")) {
          return (
            <h2 key={index} className="border-b border-blue-100 pb-3 pt-3 text-2xl font-extrabold text-blue-800">
              {formatInline(line.replace(/^#+\s*/, ""))}
            </h2>
          );
        }

        if (line.startsWith("## ") || line.startsWith("### ")) {
          return (
            <h3 key={index} className="mt-5 rounded-lg bg-blue-50 px-4 py-3 text-lg font-bold text-blue-800">
              {formatInline(line.replace(/^#+\s*/, ""))}
            </h3>
          );
        }

        if (/^Day\s+\d+/i.test(line.replace(/^#+\s*/, ""))) {
          return (
            <div key={index} className="mt-6 flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white shadow-sm">
              <span className="text-2xl">📅</span>
              <h3 className="text-lg font-bold">
                {formatInline(line.replace(/^#+\s*/, ""))}
              </h3>
            </div>
          );
        }

        if (/^\|?[\s:|-]+\|?$/.test(line) && line.includes("-")) {
          return null;
        }

        if (line.includes("|")) {
          const cells = line.split("|").map((cell) => cell.trim()).filter(Boolean);

          if (cells.length > 0) {
            return (
              <div key={index} className="grid grid-cols-2 gap-3 rounded-lg border-b border-gray-100 px-3 py-3 text-sm">
                <span className="font-medium text-gray-700">
                  {formatInline(cells[0])}
                </span>
                <span className="text-right font-semibold text-gray-900">
                  {formatInline(cells.slice(1).join(" | "))}
                </span>
              </div>
            );
          }
        }

        if (/^[-*•]\s/.test(line)) {
          return (
            <div key={index} className="flex items-start gap-3 pl-2 text-sm leading-7 text-gray-700 md:text-base">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
              <p>{formatInline(line.replace(/^[-*•]\s*/, ""))}</p>
            </div>
          );
        }

        if (/^\d+\.\s/.test(line)) {
          return (
            <p key={index} className="pl-3 text-sm leading-7 text-gray-700 md:text-base">
              {formatInline(line)}
            </p>
          );
        }

        return (
          <p key={index} className="text-sm leading-7 text-gray-700 md:text-base">
            {formatInline(line)}
          </p>
        );
      })}
    </div>
  );
}

function SmartBudgetTracker({
  budget,
  breakdown,
}: {
  budget: number;
  breakdown: BudgetBreakdown;
}) {
  const totalEstimated = Object.values(breakdown).reduce(
    (total, amount) => total + amount,
    0
  );

  const remaining = budget - totalEstimated;
  const percentage = budget > 0 ? (totalEstimated / budget) * 100 : 0;
  const isOverBudget = remaining < 0;

  return (
    <section className="mb-9 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-blue-100">VOYAGEAI MONEY MANAGER</p>
            <h3 className="mt-1 text-2xl font-extrabold">💰 Smart Budget Tracker</h3>
            <p className="mt-2 text-sm text-blue-100">
              Estimated expenses for your entire trip
            </p>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-2 text-xs font-bold">
            AI ESTIMATE
          </span>
        </div>
      </div>

      <div className="p-5 md:p-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-sm font-medium text-gray-500">Your total budget</p>
            <p className="mt-2 text-2xl font-extrabold text-blue-800">
              {formatCurrency(budget)}
            </p>
          </div>

          <div className="rounded-xl bg-purple-50 p-4">
            <p className="text-sm font-medium text-gray-500">Estimated spending</p>
            <p className="mt-2 text-2xl font-extrabold text-purple-800">
              {formatCurrency(totalEstimated)}
            </p>
          </div>

          <div className={`rounded-xl p-4 ${isOverBudget ? "bg-red-50" : "bg-green-50"}`}>
            <p className="text-sm font-medium text-gray-500">
              {isOverBudget ? "Amount over budget" : "Remaining budget"}
            </p>
            <p className={`mt-2 text-2xl font-extrabold ${isOverBudget ? "text-red-700" : "text-green-700"}`}>
              {formatCurrency(Math.abs(remaining))}
            </p>
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-bold text-gray-800">Budget usage</p>
            <p className={`text-sm font-bold ${isOverBudget ? "text-red-600" : "text-blue-700"}`}>
              {percentage.toFixed(1)}% used
            </p>
          </div>

          <div className="h-4 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-all duration-700 ${isOverBudget ? "bg-red-500" : "bg-blue-600"}`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>

          <p className={`mt-3 text-sm font-semibold ${isOverBudget ? "text-red-700" : "text-green-700"}`}>
            {isOverBudget
              ? "⚠️ Your estimated trip cost is higher than your budget. Consider reducing some expenses."
              : "✅ Your estimated trip cost is within your budget."}
          </p>
        </div>

        <div className="mt-8">
          <h4 className="mb-4 text-lg font-bold text-gray-900">
            Expense breakdown
          </h4>

          <div className="space-y-5">
            {budgetCategories.map((category) => {
              const amount = breakdown[category.key];
              const categoryPercentage =
                totalEstimated > 0 ? (amount / totalEstimated) * 100 : 0;

              return (
                <div key={category.key}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-medium text-gray-700">
                      {category.icon} {category.label}
                    </span>
                    <span className="font-bold text-gray-900">
                      {formatCurrency(amount)}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${categoryPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-900">
            <strong>Note:</strong> These are AI-generated estimates, not live
            prices or confirmed bookings. Actual costs may change depending on
            travel dates, location, accommodation and personal choices.
            Confirm prices before making payments.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Home() {

  const [currentUser, setCurrentUser] = useState<{
  id: string;
  name: string;
  email: string;
} | null>(null);

const [authLoading, setAuthLoading] = useState(true);
const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

useEffect(() => {
  let active = true;

  async function checkUser() {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (active) {
        setCurrentUser(data.user ?? null);
      }
    } catch {
      if (active) setCurrentUser(null);
    } finally {
      if (active) setAuthLoading(false);
    }
  }

  checkUser();

  return () => {
    active = false;
  };
}, []);

async function handleLogout() {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Unable to log out.");
    }

    setCurrentUser(null);
    window.location.href = "/";
  } catch (error) {
    alert(error instanceof Error ? error.message : "Logout failed.");
  }
}

  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("");
  const [travellers, setTravellers] = useState("");
  const [days, setDays] = useState("");
  const [preference, setPreference] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [submittedTrip, setSubmittedTrip] = useState(false);
  const [itinerary, setItinerary] = useState("");
  const [budgetBreakdown, setBudgetBreakdown] = useState<BudgetBreakdown | null>(null);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  function clearPreviousResult() {
    setSubmittedTrip(false);
    setItinerary("");
    setBudgetBreakdown(null);
    setError("");
    setCopyMessage("");
    setSavedMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsGenerating(true);
    setSubmittedTrip(true);
    setItinerary("");
    setBudgetBreakdown(null);
    setError("");
    setCopyMessage("");
    setSavedMessage("");

    try {
      const response = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination,
          budget: Number(budget),
          travellers,
          days: Number(days),
          preference,
        }),
      });

      const responseText = await response.text();

      let data: {
        error?: string;
        itinerary?: string;
        budgetBreakdown?: BudgetBreakdown;
      } = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `The server returned an invalid response (${response.status}). Check the VS Code terminal.`
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate your itinerary.");
      }

      if (!data.itinerary || !data.budgetBreakdown) {
        throw new Error(
          "The AI did not return the complete itinerary and budget. Please try again."
        );
      }

      const categories = [
        "accommodation",
        "food",
        "transport",
        "activities",
        "other",
      ] as const;

      const validBudget = categories.every((category) => {
        const amount = data.budgetBreakdown?.[category];
        return typeof amount === "number" && Number.isFinite(amount) && amount >= 0;
      });

      if (!validBudget) {
        throw new Error("The AI returned an invalid budget breakdown. Please try again.");
      }

      setItinerary(data.itinerary);
      setBudgetBreakdown(data.budgetBreakdown);
    } catch (err) {
      console.error("Trip planning error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate your itinerary. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function copyItinerary() {
    try {
      const budgetText = budgetBreakdown
        ? `\n\nEstimated Budget:\n${budgetCategories
            .map(
              (category) =>
                `${category.label}: ${formatCurrency(budgetBreakdown[category.key])}`
            )
            .join("\n")}`
        : "";

      await navigator.clipboard.writeText(itinerary + budgetText);
      setCopyMessage("Itinerary and budget copied successfully!");
    } catch {
      setCopyMessage("Unable to copy. Please select and copy the text manually.");
    }
  }


  async function saveTrip() {
    setSavedMessage("");

    // The planner uses descriptive labels, while the database stores a number.
    const travellerCounts: Record<string, number> = {
      "Solo": 1,
      "2 people": 2,
      "3–5 people": 4,
      "More than 5": 6,
    };
    const travellerCount = travellerCounts[travellers];

    if (!destination.trim() || !budget || !days || !preference || !itinerary.trim()) {
      setSavedMessage("Please generate a complete trip before saving it.");
      return;
    }

    if (!travellerCount) {
      setSavedMessage("Please choose the number of travellers again, then save your trip.");
      return;
    }

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${destination.trim()} trip`,
          destination: destination.trim(),
          budget: Number(budget),
          travellers: travellerCount,
          days: Number(days),
          transport: preference,
          interest: preference,
          itinerary,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to save trip.");
      }

      setSavedMessage("Trip saved to your account. Open My Trips to view it.");
    } catch (err) {
      setSavedMessage(
        err instanceof Error && err.message.toLowerCase().includes("log in")
          ? "Please log in or create an account before saving this trip."
          : err instanceof Error
            ? err.message
            : "Unable to save this trip."
      );
    }
  }

  function resetPlanner() {
    setItinerary("");
    setBudgetBreakdown(null);
    setError("");
    setSubmittedTrip(false);
    setDestination("");
    setBudget("");
    setTravellers("");
    setDays("");
    setPreference("");
    document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      
{/* Navigation */}
<nav className="sticky top-0 z-20 flex items-center justify-between border-b bg-white/95 px-6 py-4 shadow-sm backdrop-blur md:px-12">
  <a href="#" className="text-2xl font-extrabold text-blue-600">
    ✈ VoyageAI
  </a>

  <div className="hidden items-center gap-8 font-medium text-gray-600 md:flex">
    <a href="#" className="text-blue-600">Home</a>
    <a href="#features" className="hover:text-blue-600">Features</a>
    <a href="#planner" className="hover:text-blue-600">Plan a Trip</a>
  </div>

  <div className="relative flex items-center gap-3">
    {!authLoading && currentUser ? (
      <>
        {/* Profile icon */}
        <button
          type="button"
          onClick={() => setIsProfileMenuOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-blue-200 bg-blue-50 text-lg font-bold text-blue-700 transition hover:bg-blue-100"
          aria-label="Open profile menu"
          aria-expanded={isProfileMenuOpen}
          aria-haspopup="menu"
        >
          {currentUser.name.charAt(0).toUpperCase()}
        </button>

        {/* Profile dropdown */}
        {isProfileMenuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
          >
            <div className="border-b border-gray-100 px-5 py-4">
              <p className="font-bold text-gray-900">{currentUser.name}</p>
              <p className="mt-1 truncate text-sm text-gray-500">
                {currentUser.email}
              </p>
            </div>

            <div className="p-2">
              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setIsProfileMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
              >
                <span aria-hidden="true">👤</span>
                Your Profile
              </Link>

              <Link
                href="/my-trips"
                role="menuitem"
                onClick={() => setIsProfileMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
              >
                <span aria-hidden="true">🕘</span>
                History (My Trips)
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <span aria-hidden="true">↪</span>
                Log out
              </button>
            </div>
          </div>
        )}
      </>
    ) : !authLoading ? (
      <>
        <Link
          href="/login"
          className="rounded-full border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          Log in
        </Link>

        <Link
          href="/register"
          className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Sign up
        </Link>
      </>
    ) : null}
  </div>
</nav>

      {/* Hero section */}
      <section
        className="relative flex min-h-[680px] items-center justify-center overflow-hidden bg-cover bg-center px-6 py-24 md:min-h-[calc(100vh-76px)]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.48), rgba(255,255,255,0.42)), url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=2000&q=90")',
        }}
      >
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex rounded-full bg-blue-100/90 px-5 py-2 text-sm font-bold tracking-wide text-blue-700 shadow-sm">
            ✨ YOUR PERSONAL AI TRAVEL COMPANION
          </span>

          <h1 className="mt-9 text-5xl font-extrabold leading-tight tracking-tight text-gray-950 md:text-7xl">
            Discover the World,
            <span className="mt-2 block text-blue-600">Your Way.</span>
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-9 text-gray-700 md:text-xl">
            Travel smarter with AI-powered planning. Discover destinations,
            manage your budget and create unforgettable journeys.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#planner"
              className="rounded-full bg-blue-600 px-9 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
            >
              Plan My Journey →
            </a>
            <a
              href="#features"
              className="rounded-full bg-white px-9 py-4 font-bold text-gray-800 shadow-md transition hover:-translate-y-1 hover:bg-blue-50"
            >
              Explore Features
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm font-medium text-gray-700 md:text-base">
            <span>🌍 Explore destinations</span>
            <span>💰 Manage your budget</span>
            <span>✨ Travel smarter</span>
          </div>
        </div>
      </section>

      {/* Trip Planner */}
      <section id="planner" className="bg-blue-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-blue-100 bg-white p-7 shadow-xl md:p-10">
            <div className="mb-7 text-center">
              <span className="font-semibold text-blue-600">LET'S PLAN</span>
              <h2 className="mt-2 text-2xl font-bold">Where would you like to go?</h2>
              <p className="mt-2 text-gray-500">Tell us about your dream trip.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <label className="mb-2 block font-semibold text-gray-700">📍 Destination</label>
                  <input
                    type="text"
                    placeholder="Enter a destination"
                    value={destination}
                    onChange={(e) => { setDestination(e.target.value); clearPreviousResult(); }}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">💰 Total Budget (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter budget"
                    value={budget}
                    onChange={(e) => { setBudget(e.target.value); clearPreviousResult(); }}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">👥 Travellers</label>
                  <select
                    value={travellers}
                    onChange={(e) => { setTravellers(e.target.value); clearPreviousResult(); }}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-blue-500"
                  >
                    <option value="">Choose travellers</option>
                    <option value="Solo">Solo</option>
                    <option value="2 people">2 people</option>
                    <option value="3–5 people">3–5 people</option>
                    <option value="More than 5">More than 5</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">📅 Number of Days</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="Number of days"
                    value={days}
                    onChange={(e) => { setDays(e.target.value); clearPreviousResult(); }}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">✨ Travel Preferences</label>
                  <select
                    value={preference}
                    onChange={(e) => { setPreference(e.target.value); clearPreviousResult(); }}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-blue-500"
                  >
                    <option value="">Choose your preference</option>
                    <option value="Relaxation">🏖️ Relaxation</option>
                    <option value="Adventure">🏔️ Adventure</option>
                    <option value="Sightseeing">🏛️ Sightseeing</option>
                    <option value="Nature">🌿 Nature</option>
                    <option value="Food & Culture">🍜 Food & Culture</option>
                    <option value="Mixed Experience">🎯 Mixed Experience</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="mt-7 w-full rounded-xl bg-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {isGenerating ? "🤖 Generating Your AI Itinerary..." : "Start Planning My Trip →"}
              </button>
            </form>

            {submittedTrip && (
              <div className="mt-7 rounded-2xl border border-green-200 bg-green-50 p-6">
                <h3 className="text-xl font-bold text-green-800">🎉 Your trip details</h3>
                <div className="mt-4 grid gap-3 text-gray-700 sm:grid-cols-2">
                  <p><strong>Destination:</strong> {destination}</p>
                  <p><strong>Budget:</strong> {formatCurrency(Number(budget))}</p>
                  <p><strong>Travellers:</strong> {travellers}</p>
                  <p><strong>Duration:</strong> {days} days</p>
                  <p><strong>Preference:</strong> {preference}</p>
                </div>
              </div>
            )}

            {isGenerating && (
              <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-7 text-center" role="status">
                <div className="animate-bounce text-4xl">✈️</div>
                <h3 className="mt-3 text-lg font-bold text-blue-800">VoyageAI is planning your journey!</h3>
                <p className="mt-2 text-sm text-blue-700">
                  Preparing your itinerary and expense breakdown. Please wait...
                </p>
                <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-blue-200">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
                </div>
              </div>
            )}

            {error && (
              <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-6" role="alert">
                <h3 className="font-bold text-red-800">⚠️ Unable to generate trip plan</h3>
                <p className="mt-2 text-sm text-red-700">{error}</p>
                <p className="mt-2 text-sm text-red-700">
                  Check the VS Code terminal for more details, then try again.
                </p>
              </div>
            )}

            {itinerary && (
              <section className="mt-9 overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-lg">
                <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-7 text-white md:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-bold tracking-wider">
                      ✨ YOUR PERSONAL AI TRAVEL PLAN
                    </span>
                    <span className="rounded-full bg-green-300/20 px-3 py-1.5 text-xs font-semibold text-white">
                      AI GENERATED
                    </span>
                  </div>

                  <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">
                    Your {destination} Adventure
                  </h2>

                  <p className="mt-3 text-blue-100">
                    Your journey, thoughtfully planned with VoyageAI.
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div className="rounded-xl bg-white/15 p-4">
                      <p className="text-xs text-blue-100">Destination</p>
                      <p className="mt-1 font-bold">{destination}</p>
                    </div>
                    <div className="rounded-xl bg-white/15 p-4">
                      <p className="text-xs text-blue-100">Total budget</p>
                      <p className="mt-1 font-bold">{formatCurrency(Number(budget))}</p>
                    </div>
                    <div className="rounded-xl bg-white/15 p-4">
                      <p className="text-xs text-blue-100">Duration</p>
                      <p className="mt-1 font-bold">{days} days</p>
                    </div>
                    <div className="rounded-xl bg-white/15 p-4">
                      <p className="text-xs text-blue-100">Travellers</p>
                      <p className="mt-1 font-bold">{travellers}</p>
                    </div>
                  </div>
                </div>

                <div className="p-5 md:p-8">
                  {budgetBreakdown && (
                    <SmartBudgetTracker
                      budget={Number(budget)}
                      breakdown={budgetBreakdown}
                    />
                  )}

                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900">Your travel itinerary</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Your personalized day-by-day travel plan
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={copyItinerary}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                      >
                        📋 Copy Plan
                      </button>
                      <button
                        type="button"
                        onClick={saveTrip}
                        className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        💾 Save Trip
                      </button>
                    </div>
                  </div>

                  {copyMessage && (
                    <p className="mb-4 text-sm font-medium text-green-700" role="status">
                      {copyMessage}
                    </p>
                  )}
                  {savedMessage && (
                    <p className="mb-4 text-sm font-medium text-blue-700" role="status">
                      {savedMessage} {savedMessage.startsWith("Trip saved") && <Link href="/my-trips" className="underline">View My Trips</Link>}
                      {savedMessage.startsWith("Please log in") && <Link href="/login" className="underline">Log in</Link>}
                    </p>
                  )}

                  <ItineraryContent content={itinerary} />

                  <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                    <h4 className="font-bold text-amber-900">⚠️ Important travel reminder</h4>
                    <p className="mt-2 text-sm leading-6 text-amber-800">
                      Prices and travel suggestions are AI-generated estimates, not live verified information.
                      Confirm current prices, availability, opening hours, transport and local safety information
                      before booking or travelling.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={resetPlanner}
                    className="mt-7 w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700"
                  >
                    ✈️ Plan Another Trip
                  </button>
                </div>
              </section>
            )}

            <p className="mt-5 text-center text-xs text-gray-400">
              Your personalized travel-planning experience starts here.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <span className="font-semibold text-blue-600">EVERYTHING IN ONE PLACE</span>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Explore What VoyageAI Offers</h2>
            <p className="mx-auto mt-4 max-w-xl text-gray-500">
              From budget planning to smarter routes, everything you need for a better travel experience.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link
                href={feature.href}
                key={feature.title}
                className="group block rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div
                  className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${feature.color}`}
                >
                  {feature.icon}
                </div>

                <h3 className="mb-3 text-xl font-bold transition group-hover:text-blue-600">
                  {feature.title}
                </h3>

                <p className="leading-7 text-gray-500">
                  {feature.description}
                </p>

                <div className="mt-5 font-semibold text-blue-600">
                  Explore Feature →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular destinations */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <span className="font-semibold text-blue-600">FIND YOUR NEXT ADVENTURE</span>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Popular Destinations</h2>
            <p className="mt-4 text-gray-500">
              Explore beautiful places and discover your next journey.
            </p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((place) => (
              <div key={place.name} className="group overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-2 hover:shadow-xl">
                <div className="relative h-64 bg-cover bg-center" style={{ backgroundImage: `url("${place.image}")` }}>
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-600">
                    {place.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold">{place.name}</h3>
                  <p className="mt-1 text-sm text-blue-600">{place.country}</p>
                  <p className="mt-3 text-sm text-gray-500">{place.description}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDestination(place.name);
                      clearPreviousResult();
                      document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="mt-5 font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Plan a Trip →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-bold text-blue-400">✈ VoyageAI</h2>
        <p className="mt-3 text-gray-400">
          Making every journey smarter and more memorable.
        </p>
        <p className="mt-6 text-sm text-gray-500">
          © 2026 VoyageAI. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
