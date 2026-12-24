
"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";

type Contact = {
  id: number;
  name: string;
  phone: string;
  relation: string;
};

const safetyTasks = [
  { id: 1, title: "Share your travel itinerary with family or friends", category: "Before travel" },
  { id: 2, title: "Research the destination and local safety rules", category: "Before travel" },
  { id: 3, title: "Book accommodation with verified reviews", category: "Before travel" },
  { id: 4, title: "Save emergency numbers for your destination", category: "Before travel" },
  { id: 5, title: "Keep digital and physical copies of important documents", category: "Documents" },
  { id: 6, title: "Carry sufficient cash and keep it separately", category: "Documents" },
  { id: 7, title: "Keep your phone charged and carry a power bank", category: "During travel" },
  { id: 8, title: "Use trusted transportation services", category: "During travel" },
  { id: 9, title: "Avoid sharing your live location publicly", category: "During travel" },
  { id: 10, title: "Check in regularly with a trusted person", category: "During travel" },
];

const documents = [
  "Government-issued identity proof",
  "Travel tickets and booking confirmations",
  "Accommodation details",
  "Emergency contact information",
  "Travel insurance details, if applicable",
  "Copies of important documents",
];

function cleanMarkdown(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    // Remove unwanted escape characters before Markdown symbols.
    .replace(/\\([#*_`[\]()])/g, "$1")
    // Put headings on separate lines if the AI returns one long paragraph.
    .replace(/[ \t]+(?=#{1,6}\s)/g, "\n\n")
    // Put bullet points on separate lines.
    .replace(/\s+(?=-\s)/g, "\n")
    .trim();
}

export default function SoloTravelSafetyPage() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("3");
  const [transport, setTransport] = useState("Train");
  const [accommodation, setAccommodation] = useState("Hotel");

  const [checkedTasks, setCheckedTasks] = useState<number[]>([]);
  const [checkedDocuments, setCheckedDocuments] = useState<string[]>([]);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactRelation, setContactRelation] = useState("Family");

  const [guidance, setGuidance] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const progress = Math.round(
    (checkedTasks.length / safetyTasks.length) * 100
  );

  const documentProgress = useMemo(
    () => Math.round((checkedDocuments.length / documents.length) * 100),
    [checkedDocuments]
  );

  function toggleTask(id: number) {
    setCheckedTasks((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleDocument(document: string) {
    setCheckedDocuments((current) =>
      current.includes(document)
        ? current.filter((item) => item !== document)
        : [...current, document]
    );
  }

  function addContact() {
    if (!contactName.trim() || !contactPhone.trim()) {
      alert("Please enter the contact name and phone number.");
      return;
    }

    setContacts((current) => [
      ...current,
      {
        id: Date.now(),
        name: contactName.trim(),
        phone: contactPhone.trim(),
        relation: contactRelation,
      },
    ]);

    setContactName("");
    setContactPhone("");
    setContactRelation("Family");
  }

  function removeContact(id: number) {
    setContacts((current) =>
      current.filter((contact) => contact.id !== id)
    );
  }

  async function generateGuidance() {
    if (!destination.trim()) {
      setError("Please enter your travel destination first.");
      return;
    }

    if (!Number.isInteger(Number(days)) || Number(days) < 1 || Number(days) > 365) {
      setError("Please enter a valid travel duration between 1 and 365 days.");
      return;
    }

    setLoading(true);
    setError("");
    setGuidance("");

    try {
      const response = await fetch("/api/generate-safety", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination: destination.trim(),
          days,
          transport,
          accommodation,
        }),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "The server returned an invalid response. Please check your safety API route."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to generate safety guidance."
        );
      }

      if (!data.guidance) {
        throw new Error("The AI did not return any safety guidance.");
      }

      setGuidance(cleanMarkdown(data.guidance));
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

  function resetChecklist() {
    setCheckedTasks([]);
    setCheckedDocuments([]);
    setContacts([]);
    setGuidance("");
    setError("");
    setContactName("");
    setContactPhone("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-5xl">

        <a
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
        >
          ← Back to VoyageAI Home
        </a>

        {/* Header */}
        <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-600 p-7 text-white shadow-lg sm:p-10">
          <div className="mb-3 text-4xl">🛡️</div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Solo Travel Safety
          </h1>
          <p className="mt-3 max-w-2xl text-blue-100">
            Travel independently with confidence. Prepare your safety
            checklist, organise emergency contacts and get destination-aware
            travel guidance.
          </p>
        </section>

        {/* Travel Details */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            1. Your Travel Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Travel destination
              </label>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Example: Goa"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Number of travel days
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Transportation
              </label>
              <select
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
              >
                <option>Train</option>
                <option>Bus</option>
                <option>Flight</option>
                <option>Car</option>
                <option>Taxi</option>
                <option>Two-wheeler</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Accommodation
              </label>
              <select
                value={accommodation}
                onChange={(e) => setAccommodation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
              >
                <option>Hotel</option>
                <option>Hostel</option>
                <option>Homestay</option>
                <option>Guest house</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateGuidance}
            disabled={loading}
            className="mt-5 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Preparing your safety guidance..."
              : "Generate AI Safety Guidance"}
          </button>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          {/* Proper Markdown rendering */}
          {guidance && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 sm:p-7">
              <h3 className="mb-5 text-xl font-bold text-blue-900">
                Your Destination Safety Guidance
              </h3>

              <article className="space-y-4 text-sm leading-7 text-slate-700
                [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-blue-950
                [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-blue-900
                [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-bold [&_h3]:text-blue-900
                [&_p]:mb-3
                [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                [&_li]:pl-1
                [&_strong]:font-bold [&_strong]:text-slate-900
                [&_a]:text-blue-700 [&_a]:underline"
              >
                <ReactMarkdown>
                  {guidance}
                </ReactMarkdown>
              </article>

              <p className="mt-6 border-t border-blue-200 pt-4 text-xs leading-5 text-slate-500">
                AI-generated guidance may not reflect current local conditions.
                Verify important information with official local sources.
              </p>
            </div>
          )}
        </section>

        {/* Safety Checklist */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              2. Personal Safety Checklist
            </h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">
              {checkedTasks.length}/{safetyTasks.length} completed
            </span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {progress}% of your safety preparation completed
          </p>

          <div className="mt-5 space-y-5">
            {["Before travel", "Documents", "During travel"].map((category) => (
              <div key={category}>
                <h3 className="mb-3 font-bold text-slate-700">
                  {category}
                </h3>

                <div className="space-y-3">
                  {safetyTasks
                    .filter((task) => task.category === category)
                    .map((task) => (
                      <label
                        key={task.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={checkedTasks.includes(task.id)}
                          onChange={() => toggleTask(task.id)}
                          className="mt-1 h-4 w-4 accent-blue-600"
                        />
                        <span
                          className={
                            checkedTasks.includes(task.id)
                              ? "text-slate-400 line-through"
                              : "text-slate-700"
                          }
                        >
                          {task.title}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Documents */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              3. Important Documents
            </h2>
            <span className="text-sm font-semibold text-blue-700">
              {checkedDocuments.length}/{documents.length} ready
            </span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${documentProgress}%` }}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {documents.map((document) => (
              <label
                key={document}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={checkedDocuments.includes(document)}
                  onChange={() => toggleDocument(document)}
                  className="mt-1 h-4 w-4 accent-emerald-600"
                />
                <span
                  className={
                    checkedDocuments.includes(document)
                      ? "text-slate-400 line-through"
                      : "text-slate-700"
                  }
                >
                  {document}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Emergency Contacts */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold">
            4. Emergency Contacts
          </h2>

          <p className="mb-5 text-sm text-slate-500">
            Add trusted people you can contact during your journey.
            Contacts are currently stored in page memory and reset on refresh.
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Contact name"
              className="rounded-xl border border-slate-300 px-4 py-3"
            />

            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Phone number"
              className="rounded-xl border border-slate-300 px-4 py-3"
            />

            <select
              value={contactRelation}
              onChange={(e) => setContactRelation(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option>Family</option>
              <option>Friend</option>
              <option>Relative</option>
              <option>Other</option>
            </select>
          </div>

          <button
            onClick={addContact}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            + Add Emergency Contact
          </button>

          <div className="mt-5 space-y-3">
            {contacts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No emergency contacts added yet.
              </p>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="font-bold">{contact.name}</p>
                    <p className="text-sm text-slate-500">
                      {contact.relation} · {contact.phone}
                    </p>
                  </div>

                  <button
                    onClick={() => removeContact(contact.id)}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Safety Tips */}
        <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="mb-4 text-xl font-bold text-amber-900">
            5. Important Solo Travel Safety Tips
          </h2>

          <ul className="list-disc space-y-3 pl-5 text-sm leading-6 text-amber-950">
            <li>Share your itinerary and accommodation details with someone you trust.</li>
            <li>Check accommodation reviews and confirm the booking through a trusted channel.</li>
            <li>Use recognised transportation providers and check vehicle and driver details.</li>
            <li>Avoid isolated areas, especially when unfamiliar with the destination.</li>
            <li>Keep valuables and important documents secure.</li>
            <li>Be careful when sharing personal information with strangers.</li>
            <li>Know how to contact local emergency services before you travel.</li>
          </ul>
        </section>

        {/* Emergency Preparation */}
        <section className="mb-8 rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-bold text-red-700">
            6. Emergency Preparation
          </h2>

          <p className="mb-4 text-sm leading-6 text-slate-600">
            Before starting your journey, save the official emergency number
            for your destination, the contact details of your accommodation,
            and the nearest appropriate medical facility. Keep this
            information available offline.
          </p>

          <div className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-900">
            <strong>Remember:</strong> If you feel unsafe, move to a public
            place, contact someone you trust and seek help from local
            authorities or emergency services. Do not rely only on this
            website in an emergency.
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={resetChecklist}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Reset Safety Checklist
          </button>

          <a
            href="/"
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back to Home
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          VoyageAI · Plan smart, travel safe.
        </p>
      </div>
    </main>
  );
}
