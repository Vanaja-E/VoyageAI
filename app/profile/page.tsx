
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  // Load the currently logged-in user's details
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load your profile.");
        }

        const data = await response.json();

        if (!data.user) {
          router.replace("/login");
          return;
        }

        if (active) {
          setUser(data.user);
        }
      } catch {
        if (active) {
          setError("Unable to load your profile. Please log in again.");
          router.replace("/login");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  // Log out the user
  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      setUser(null);
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setLoggingOut(false);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-blue-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 font-medium text-gray-600">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  const accountDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <main className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-blue-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">

        {/* Back to homepage */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-blue-700 transition hover:text-blue-900"
        >
          ← Back to VoyageAI
        </Link>

        {/* Profile card */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-xl">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-8 py-10 text-white">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/20 text-3xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h1 className="text-3xl font-extrabold">
                  My Profile
                </h1>

                <p className="mt-2 text-blue-100">
                  Welcome to your VoyageAI account!
                </p>
              </div>
            </div>
          </div>

          {/* Profile details */}
          <div className="p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View your registered account details.
            </p>

            <div className="mt-7 space-y-5">

              {/* Name */}
              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl">
                  👤
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">
                    Full Name
                  </p>
                  <p className="mt-1 break-words font-semibold text-gray-900">
                    {user.name}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-xl">
                  📧
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">
                    Email Address
                  </p>
                  <p className="mt-1 break-all font-semibold text-gray-900">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Account created */}
              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-xl">
                  📅
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Account Created
                  </p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {accountDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-wrap gap-3">

              <Link
                href="/my-trips"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                🧳 My Trips
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl border border-red-200 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? "Logging out..." : "Log out"}
              </button>
            </div>
          </div>
        </section>

        {/* Footer note */}
        <p className="mt-6 text-center text-sm text-gray-400">
          Thank you for choosing VoyageAI. Happy travelling! ✈️
        </p>
      </div>
    </main>
  );
}
