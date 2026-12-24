"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

type Message = { role: "user" | "assistant"; content: string };

export default function AITravelAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!content || loading) return;
    setMessage(""); setError(""); setMessages((previous) => [...previous, { role: "user", content }]); setLoading(true);
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, conversationId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to get an answer.");
      setConversationId(data.conversationId);
      setMessages((previous) => [...previous, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setLoading(false); }
  }

  return <main className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-blue-50 px-4 py-10"><div className="mx-auto max-w-4xl">
    <Link href="/" className="inline-flex rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700">← Back to Home</Link>
    <header className="mt-6 rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-700 p-8 text-white shadow-lg"><div className="mb-3 text-5xl">🤖</div><h1 className="text-3xl font-bold">AI Travel Assistant</h1><p className="mt-2 max-w-2xl leading-7 text-blue-100">Ask questions about destinations, itineraries, budgets and travel preparation. Log in to save your conversation history.</p></header>
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-md sm:p-7">
      {messages.length === 0 ? <div className="py-10 text-center"><div className="text-4xl">✈️</div><h2 className="mt-3 text-xl font-bold text-gray-800">Where would you like to go?</h2><p className="mt-2 text-sm text-gray-500">Try asking: “Plan a 3-day budget trip to Goa from Bengaluru.”</p><div className="mt-5 flex flex-wrap justify-center gap-2">{["Plan a weekend trip to Coorg", "How can I save money while travelling?", "What should I pack for a beach trip?"] .map((item) => <button key={item} onClick={() => setMessage(item)} className="rounded-full border border-blue-200 px-3 py-2 text-sm text-blue-700 hover:bg-blue-50">{item}</button>)}</div></div> : <div className="max-h-[560px] space-y-4 overflow-y-auto">{messages.map((item, index) => <div key={index} className={`rounded-2xl p-4 ${item.role === "user" ? "ml-8 bg-blue-600 text-white" : "mr-8 bg-gray-50 text-gray-800"}`}><p className="mb-2 text-xs font-bold uppercase opacity-70">{item.role === "user" ? "You" : "VoyageAI"}</p><div className="prose prose-sm max-w-none"><ReactMarkdown>{item.content}</ReactMarkdown></div></div>)}</div>}
      {loading && <p className="mt-4 text-sm text-gray-500">VoyageAI is thinking...</p>}
      {error && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error} {error.includes("log in") && <Link href="/login" className="font-bold underline">Log in</Link>}</p>}
      <form onSubmit={sendMessage} className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row"><textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={2} maxLength={4000} placeholder="Ask your travel question..." className="min-h-14 flex-1 resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500" /><button disabled={loading || !message.trim()} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50">Send</button></form>
      <button onClick={() => { setMessages([]); setConversationId(null); setError(""); }} className="mt-3 text-sm font-semibold text-gray-500 hover:text-blue-700">Start a new conversation</button>
    </section>
    <p className="mt-5 text-xs leading-5 text-gray-500">AI responses may contain errors. Verify current prices, transport schedules, bookings and safety information with official sources.</p>
  </div></main>;
}
