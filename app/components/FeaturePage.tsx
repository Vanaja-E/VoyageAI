
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";

type FeatureKind =
  | "budget"
  | "safety"
  | "student"
  | "group"
  | "optimizer"
  | "assistant";

type FeaturePageProps = {
  kind: FeatureKind;
};

type Expense = {
  id: number;
  name: string;
  category: string;
  amount: number;
};

const categories = [
  "Accommodation",
  "Food",
  "Transport",
  "Activities",
  "Shopping",
  "Other",
];

const pageInfo: Record<
  FeatureKind,
  { icon: string; title: string; description: string }
> = {
  budget: {
    icon: "💰",
    title: "Smart Budget Planner",
    description: "Plan your journey and keep track of every rupee.",
  },
  safety: {
    icon: "🛡️",
    title: "Solo Travel Safety",
    description: "Prepare for a safer and more confident solo journey.",
  },
  student: {
    icon: "🎓",
    title: "Student Travel",
    description: "Discover affordable travel ideas designed for students.",
  },
  group: {
    icon: "👥",
    title: "Group Travel",
    description: "Organize group trips and divide expenses fairly.",
  },
  optimizer: {
    icon: "🧭",
    title: "Smart Travel Optimizer",
    description: "Create a practical itinerary based on your travel needs.",
  },
  assistant: {
    icon: "🤖",
    title: "AI Travel Assistant",
    description: "Get personalized travel planning help with AI.",
  },
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

function SubmitButton({
  children,
  disabled = false,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="w-full rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function Result({ children }: { children: ReactNode }) {
  return (
    <div className="mt-7 whitespace-pre-wrap rounded-2xl border border-blue-100 bg-blue-50 p-5 leading-7 text-gray-700">
      {children}
    </div>
  );
}

export default function FeaturePage({ kind }: FeaturePageProps) {
  const info = pageInfo[kind];

  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("10000");
  const [travellers, setTravellers] = useState("1");
  const [days, setDays] = useState("3");
  const [preference, setPreference] = useState("Adventure");
  const [question, setQuestion] = useState("");
  const [expenses, setExpenses] = useState("0");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // Smart Budget Planner states
  const [budgetReady, setBudgetReady] = useState(false);
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] =
    useState("Food");
  const [expenseList, setExpenseList] = useState<Expense[]>([]);

  const totalBudget = Number(budget) || 0;

  const totalSpent = expenseList.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  const usagePercentage =
    totalBudget > 0
      ? Math.min((totalSpent / totalBudget) * 100, 100)
      : 0;

  const categoryTotals = categories.map((category) => ({
    name: category,
    amount: expenseList
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0),
  }));

  function handleBudgetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (totalBudget <= 0 || Number(days) <= 0 || Number(travellers) <= 0) {
      setResult("Please enter valid positive numbers.");
      return;
    }

    setBudgetReady(true);
    setResult("");
  }

  function handleAddExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = Number(expenseAmount);

    if (!expenseName.trim() || amount <= 0 || !Number.isFinite(amount)) {
      return;
    }

    const newExpense: Expense = {
      id: Date.now(),
      name: expenseName.trim(),
      category: expenseCategory,
      amount,
    };

    setExpenseList((previous) => [...previous, newExpense]);

    setExpenseName("");
    setExpenseAmount("");
  }

  function handleDeleteExpense(id: number) {
    setExpenseList((previous) =>
      previous.filter((expense) => expense.id !== id)
    );
  }

  function handleResetBudget() {
    setExpenseList([]);
    setBudgetReady(false);
    setExpenseName("");
    setExpenseAmount("");
    setResult("");
  }

  function handleSafetySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const place = destination.trim() || "your destination";

    setResult(
      `YOUR SOLO TRAVEL SAFETY PLAN FOR ${place.toUpperCase()}

BEFORE YOU TRAVEL
1. Research the destination and local customs.
2. Book verified accommodation.
3. Share your itinerary with someone you trust.
4. Save important documents securely.
5. Check local transport options.

DURING YOUR JOURNEY
1. Keep your phone charged.
2. Avoid sharing your live location publicly.
3. Use trusted transport services.
4. Keep valuables secure.
5. Stay aware of your surroundings.

EMERGENCY PREPARATION
1. Save the local emergency number.
2. Keep emergency contacts accessible.
3. Know your accommodation address.
4. Keep emergency money separately.
5. Identify nearby hospitals and police stations.

CHECKLIST
☐ Accommodation confirmed
☐ Emergency contacts saved
☐ Travel documents ready
☐ Phone and power bank charged
☐ Family or friends informed

Check current local safety guidance before travelling.`
    );
  }

  function handleStudentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const total = Number(budget);
    const tripDays = Number(days);

    if (!destination.trim() || total <= 0 || tripDays <= 0) {
      setResult("Enter a destination, valid budget and trip duration.");
      return;
    }

    setResult(
      `STUDENT TRAVEL PLAN

Destination: ${destination}
Total budget: ${formatCurrency(total)}
Duration: ${tripDays} days
Daily budget: ${formatCurrency(total / tripDays)}

STUDENT-FRIENDLY TRAVEL TIPS

1. Compare bus and train fares.
2. Check for student discounts.
3. Look for verified budget accommodation.
4. Prefer affordable local food.
5. Use public transport where practical.
6. Explore free attractions.
7. Keep emergency money separately.

SUGGESTED BUDGET

Accommodation: ${formatCurrency(total * 0.3)}
Food: ${formatCurrency(total * 0.25)}
Transport: ${formatCurrency(total * 0.25)}
Activities: ${formatCurrency(total * 0.1)}
Emergency: ${formatCurrency(total * 0.1)}

These are estimates, not live travel prices.`
    );
  }

  function handleGroupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const total = Number(expenses);
    const people = Number(travellers);

    if (total < 0 || people <= 0) {
      setResult("Enter valid expenses and number of travellers.");
      return;
    }

    setResult(
      `GROUP EXPENSE SUMMARY

Total group expenses: ${formatCurrency(total)}
Number of travellers: ${people}

EQUAL SHARE PER PERSON:
${formatCurrency(total / people)}

Each person should contribute an equal share.`
    );
  }

  async function handleAIRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!destination.trim()) {
      setResult("Please enter your destination.");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destination,
          budget: Number(budget),
          travellers: Number(travellers),
          days: Number(days),
          preference:
            kind === "assistant" && question.trim()
              ? `${preference}. Additional travel request: ${question}`
              : preference,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to generate your travel plan."
        );
      }

      const generated =
        data.itinerary ?? data.plan ?? data.message ?? data.result;

      setResult(
        typeof generated === "string"
          ? generated
          : JSON.stringify(generated ?? data, null, 2)
      );
    } catch (error) {
      setResult(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 px-5 py-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          ← Back to Home
        </Link>

        <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-7 shadow-lg sm:p-10">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl">
            {info.icon}
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            VoyageAI Travel Tools
          </p>

          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            {info.title}
          </h1>

          <p className="mt-3 leading-7 text-gray-500">
            {info.description}
          </p>

          <div className="my-8 border-t border-gray-100" />

          {/* SMART BUDGET PLANNER */}

          {kind === "budget" && (
            <div className="space-y-8">
              <form onSubmit={handleBudgetSubmit} className="space-y-5">
                <h2 className="text-xl font-bold text-gray-800">
                  1. Set Your Travel Budget
                </h2>

                <Field label="Total budget (₹)">
                  <input
                    type="number"
                    min="1"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Number of travellers">
                  <input
                    type="number"
                    min="1"
                    value={travellers}
                    onChange={(e) => setTravellers(e.target.value)}
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Number of travel days">
                  <input
                    type="number"
                    min="1"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    required
                    className={inputClass}
                  />
                </Field>

                <SubmitButton>Start Budget Tracking</SubmitButton>
              </form>

              {budgetReady && (
                <div className="space-y-7 border-t border-gray-100 pt-7">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      2. Your Budget Overview
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Track your expenses as you travel.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-blue-50 p-5">
                      <p className="text-sm text-gray-500">
                        Total Budget
                      </p>
                      <p className="mt-2 text-2xl font-bold text-blue-700">
                        {formatCurrency(totalBudget)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-orange-50 p-5">
                      <p className="text-sm text-gray-500">
                        Total Spent
                      </p>
                      <p className="mt-2 text-2xl font-bold text-orange-600">
                        {formatCurrency(totalSpent)}
                      </p>
                    </div>

                    <div
                      className={`rounded-2xl p-5 ${
                        remainingBudget >= 0
                          ? "bg-green-50"
                          : "bg-red-50"
                      }`}
                    >
                      <p className="text-sm text-gray-500">
                        {remainingBudget >= 0
                          ? "Remaining"
                          : "Over Budget"}
                      </p>
                      <p
                        className={`mt-2 text-2xl font-bold ${
                          remainingBudget >= 0
                            ? "text-green-700"
                            : "text-red-600"
                        }`}
                      >
                        {formatCurrency(Math.abs(remainingBudget))}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="font-bold text-gray-800">
                        Budget Usage
                      </h3>
                      <span className="font-semibold text-blue-600">
                        {usagePercentage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          remainingBudget < 0
                            ? "bg-red-500"
                            : usagePercentage >= 80
                              ? "bg-orange-500"
                              : "bg-blue-600"
                        }`}
                        style={{ width: `${usagePercentage}%` }}
                      />
                    </div>

                    <p className="mt-3 text-sm text-gray-500">
                      {remainingBudget < 0
                        ? "You have exceeded your planned budget. Review your expenses."
                        : usagePercentage >= 80
                          ? "You have used most of your budget. Be careful with additional spending."
                          : "Your spending is currently within your budget."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-5">
                    <h3 className="mb-5 text-lg font-bold text-gray-800">
                      3. Add a New Expense
                    </h3>

                    <form
                      onSubmit={handleAddExpense}
                      className="space-y-4"
                    >
                      <Field label="Expense name">
                        <input
                          value={expenseName}
                          onChange={(e) =>
                            setExpenseName(e.target.value)
                          }
                          placeholder="Example: Hotel booking"
                          required
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Amount (₹)">
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={expenseAmount}
                          onChange={(e) =>
                            setExpenseAmount(e.target.value)
                          }
                          placeholder="Enter amount"
                          required
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Expense category">
                        <select
                          value={expenseCategory}
                          onChange={(e) =>
                            setExpenseCategory(e.target.value)
                          }
                          className={inputClass}
                        >
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </Field>

                      <SubmitButton>Add Expense</SubmitButton>
                    </form>
                  </div>

                  <div>
                    <h3 className="mb-4 text-lg font-bold text-gray-800">
                      4. Your Expense History
                    </h3>

                    {expenseList.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center">
                        <p className="text-3xl">🧾</p>
                        <p className="mt-3 font-semibold text-gray-700">
                          No expenses added yet
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          Add your first expense using the form above.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {expenseList.map((expense) => (
                          <div
                            key={expense.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-800">
                                {expense.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                {expense.category}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <p className="font-bold text-gray-800">
                                {formatCurrency(expense.amount)}
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteExpense(expense.id)
                                }
                                aria-label={`Delete ${expense.name}`}
                                className="rounded-lg px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-5">
                    <h3 className="mb-5 text-lg font-bold text-gray-800">
                      5. Category-wise Breakdown
                    </h3>

                    <div className="space-y-5">
                      {categoryTotals.map((item) => {
                        const percentage =
                          totalSpent > 0
                            ? (item.amount / totalSpent) * 100
                            : 0;

                        return (
                          <div key={item.name}>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                              <span className="font-medium text-gray-700">
                                {item.name}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {formatCurrency(item.amount)}
                              </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                              <div
                                className="h-full rounded-full bg-blue-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetBudget}
                    className="w-full rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Reset Budget Tracker
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SOLO TRAVEL SAFETY */}

          {kind === "safety" && (
            <form onSubmit={handleSafetySubmit} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800">
                Prepare for your solo trip
              </h2>

              <Field label="Where are you travelling?">
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Example: Goa"
                  className={inputClass}
                />
              </Field>

              <SubmitButton>Generate Safety Plan</SubmitButton>
            </form>
          )}

          {/* STUDENT TRAVEL */}

          {kind === "student" && (
            <form onSubmit={handleStudentSubmit} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800">
                Plan an affordable student trip
              </h2>

              <Field label="Destination">
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Example: Coorg"
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Your total budget (₹)">
                <input
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of days">
                <input
                  type="number"
                  min="1"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <SubmitButton>Create Student Travel Plan</SubmitButton>
            </form>
          )}

          {/* GROUP TRAVEL */}

          {kind === "group" && (
            <form onSubmit={handleGroupSubmit} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800">
                Split your group expenses
              </h2>

              <Field label="Total group expenses (₹)">
                <input
                  type="number"
                  min="0"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of people">
                <input
                  type="number"
                  min="1"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <SubmitButton>Split Group Expenses</SubmitButton>
            </form>
          )}

          {/* SMART TRAVEL OPTIMIZER */}

          {kind === "optimizer" && (
            <form onSubmit={handleAIRequest} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800">
                Optimize your journey
              </h2>

              <Field label="Destination">
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Example: Manali"
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Total budget (₹)">
                <input
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of travellers">
                <input
                  type="number"
                  min="1"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of days">
                <input
                  type="number"
                  min="1"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Travel preference">
                <select
                  value={preference}
                  onChange={(e) => setPreference(e.target.value)}
                  className={inputClass}
                >
                  <option>Adventure</option>
                  <option>Relaxation</option>
                  <option>Nature</option>
                  <option>Food and Culture</option>
                  <option>Family Friendly</option>
                  <option>Budget Travel</option>
                </select>
              </Field>

              <SubmitButton disabled={loading}>
                {loading ? "Optimizing Your Trip..." : "Optimize My Trip"}
              </SubmitButton>
            </form>
          )}

          {/* AI TRAVEL ASSISTANT */}

          {kind === "assistant" && (
            <form onSubmit={handleAIRequest} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800">
                Ask your AI travel assistant
              </h2>

              <Field label="Where would you like to travel?">
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Example: Goa"
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Your budget (₹)">
                <input
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of travellers">
                <input
                  type="number"
                  min="1"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Number of days">
                <input
                  type="number"
                  min="1"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="What kind of trip do you prefer?">
                <select
                  value={preference}
                  onChange={(e) => setPreference(e.target.value)}
                  className={inputClass}
                >
                  <option>Adventure</option>
                  <option>Relaxation</option>
                  <option>Nature</option>
                  <option>Food and Culture</option>
                  <option>Family Friendly</option>
                  <option>Budget Travel</option>
                </select>
              </Field>

              <Field label="Ask your travel question">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Example: Suggest affordable places to visit and local food to try."
                  rows={4}
                  className={inputClass}
                />
              </Field>

              <SubmitButton disabled={loading}>
                {loading ? "AI is Preparing Your Plan..." : "Ask VoyageAI"}
              </SubmitButton>
            </form>
          )}

          {result && <Result>{result}</Result>}
        </section>

        <p className="mt-6 text-center text-sm text-gray-500">
          VoyageAI — Plan smarter, travel better.
        </p>
      </div>
    </main>
  );
}
