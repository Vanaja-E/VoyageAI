"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to continue.");
      router.push("/"); router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setLoading(false); }
  }

  return <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-blue-50 px-4 py-10">
    <section className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-7 shadow-lg sm:p-9">
      <Link href="/" className="text-sm font-semibold text-blue-700">← Back to VoyageAI</Link>
      <div className="mb-6 mt-7 text-4xl">🧭</div>
      <h1 className="text-3xl font-extrabold text-gray-900">{isRegister ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm text-gray-500">{isRegister ? "Create an account to save your trips and travel expenses." : "Log in to access your saved trips and travel plans."}</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        {isRegister && <label className="block text-sm font-semibold text-gray-700">Full name<input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-blue-500" placeholder="Your name" /></label>}
        <label className="block text-sm font-semibold text-gray-700">Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-blue-500" placeholder="you@example.com" /></label>
        <label className="block text-sm font-semibold text-gray-700">Password<input required type="password" minLength={isRegister ? 8 : 1} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-blue-500" placeholder={isRegister ? "At least 8 characters" : "Your password"} /></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-60">{loading ? "Please wait..." : isRegister ? "Create account" : "Log in"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">{isRegister ? "Already have an account?" : "New to VoyageAI?"} <Link className="font-semibold text-blue-700 hover:underline" href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
    </section>
  </main>;
}
