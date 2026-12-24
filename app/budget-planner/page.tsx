"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";

type Expense = { id: string; name: string; category: string; amount: number; spentAt: string };
type Budget = { id: string; name: string; total: number; expenses: Expense[] };
const categories = ["Accommodation", "Food", "Transport", "Activities", "Shopping", "Other"];
const money = (amount: number) => `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BudgetPlannerPage() {
  const [budget, setBudget] = useState<Budget | null>(null);
  const [budgetAmount, setBudgetAmount] = useState("10000");
  const [budgetName, setBudgetName] = useState("My travel budget");
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function loadBudget() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/budgets", { cache: "no-store" });
      const data = await response.json();
      if (response.status === 401) { setNeedsLogin(true); return; }
      if (!response.ok) throw new Error(data.error || "Unable to load budgets.");
      setNeedsLogin(false);
      const first = data.budgets?.[0] as Budget | undefined;
      if (first) { setBudget(first); setBudgetAmount(String(first.total)); setBudgetName(first.name); }
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load your budget."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void loadBudget(); }, []);

  const spent = useMemo(() => budget?.expenses.reduce((sum, item) => sum + item.amount, 0) ?? 0, [budget]);
  const remaining = (budget?.total ?? 0) - spent;
  const percentage = budget?.total ? Math.min(spent / budget.total * 100, 100) : 0;

  async function createBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch("/api/budgets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: budgetName, total: Number(budgetAmount) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to create budget.");
      setBudget({ ...data.budget, expenses: [] });
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to create budget."); }
    finally { setSaving(false); }
  }

  async function addExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!budget) return;
    setSaving(true); setError("");
    try {
      const response = await fetch(`/api/budgets/${budget.id}/expenses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: expenseName, category, amount: Number(expenseAmount) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to add expense.");
      setBudget({ ...budget, expenses: [data.expense, ...budget.expenses] }); setExpenseName(""); setExpenseAmount("");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to add expense."); }
    finally { setSaving(false); }
  }

  async function deleteExpense(id: string) {
    if (!budget) return;
    const response = await fetch(`/api/budgets/${budget.id}/expenses/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to delete expense."); return; }
    setBudget({ ...budget, expenses: budget.expenses.filter((item) => item.id !== id) });
  }

  async function resetBudget() {
    if (!budget || !window.confirm("Delete this budget and all its expenses?")) return;
    const response = await fetch(`/api/budgets/${budget.id}`, { method: "DELETE" });
    if (!response.ok) { const data = await response.json(); setError(data.error || "Unable to delete budget."); return; }
    setBudget(null);
  }

  const totals = categories.map((item) => ({ category: item, amount: budget?.expenses.filter((expense) => expense.category === item).reduce((sum, expense) => sum + expense.amount, 0) ?? 0 }));

  return <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 px-4 py-10"><div className="mx-auto max-w-4xl">
    <Link href="/" className="inline-flex rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700">← Back to Home</Link>
    <header className="mt-6 rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-600 p-8 text-white shadow-lg"><div className="text-5xl">💰</div><h1 className="mt-3 text-3xl font-bold">Smart Budget Planner</h1><p className="mt-2 text-blue-100">Set a travel budget, record expenses and track how much money remains. Your budget is saved to your account.</p></header>
    {needsLogin ? <section className="mt-6 rounded-2xl bg-white p-7 shadow"><h2 className="text-xl font-bold">Log in to save your budget</h2><p className="mt-2 text-gray-600">Create an account or log in to store your travel expenses in PostgreSQL.</p><div className="mt-4 flex gap-3"><Link href="/login" className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Log in</Link><Link href="/register" className="rounded-xl border px-5 py-3 font-semibold text-blue-700">Sign up</Link></div></section> : loading ? <p className="mt-8 rounded-xl bg-white p-6 text-gray-600">Loading your saved budget...</p> : !budget ? <form onSubmit={createBudget} className="mt-6 space-y-4 rounded-2xl bg-white p-7 shadow"><h2 className="text-xl font-bold text-gray-800">Create your travel budget</h2><label className="block text-sm font-semibold text-gray-700">Budget name<input required maxLength={120} value={budgetName} onChange={(e) => setBudgetName(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3" /></label><label className="block text-sm font-semibold text-gray-700">Total budget (₹)<input required type="number" min="1" value={budgetAmount} onChange={(e) => setBudgetAmount(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3" /></label><button disabled={saving} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white disabled:opacity-50">{saving ? "Saving..." : "Start Budget Tracking"}</button></form> : <section className="mt-6 space-y-6 rounded-2xl bg-white p-6 shadow md:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold text-gray-800">{budget.name}</h2><p className="text-sm text-gray-500">Your saved travel budget</p></div><button onClick={resetBudget} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">Delete budget</button></div>
      <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-blue-50 p-4"><p className="text-sm text-gray-500">Total budget</p><p className="mt-1 text-2xl font-bold text-blue-700">{money(budget.total)}</p></div><div className="rounded-xl bg-orange-50 p-4"><p className="text-sm text-gray-500">Total spent</p><p className="mt-1 text-2xl font-bold text-orange-700">{money(spent)}</p></div><div className={`rounded-xl p-4 ${remaining >= 0 ? "bg-green-50" : "bg-red-50"}`}><p className="text-sm text-gray-500">{remaining >= 0 ? "Remaining" : "Over budget"}</p><p className={`mt-1 text-2xl font-bold ${remaining >= 0 ? "text-green-700" : "text-red-700"}`}>{money(Math.abs(remaining))}</p></div></div>
      <div><div className="mb-2 flex justify-between text-sm font-semibold"><span>Budget usage</span><span>{percentage.toFixed(1)}%</span></div><div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className={`h-full ${remaining < 0 ? "bg-red-500" : "bg-blue-600"}`} style={{ width: `${percentage}%` }} /></div></div>
      <form onSubmit={addExpense} className="grid gap-3 rounded-xl border border-gray-100 p-5 md:grid-cols-2"><h3 className="font-bold md:col-span-2">Add a new expense</h3><label className="text-sm font-semibold text-gray-700">Expense name<input required value={expenseName} onChange={(e) => setExpenseName(e.target.value)} placeholder="Hotel booking" className="mt-2 w-full rounded-xl border px-3 py-3 font-normal" /></label><label className="text-sm font-semibold text-gray-700">Amount (₹)<input required type="number" min="0.01" step="0.01" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} className="mt-2 w-full rounded-xl border px-3 py-3 font-normal" /></label><label className="text-sm font-semibold text-gray-700">Category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border bg-white px-3 py-3 font-normal">{categories.map((item) => <option key={item}>{item}</option>)}</select></label><div className="flex items-end"><button disabled={saving} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-50">Add Expense</button></div></form>
      <div><h3 className="mb-3 font-bold">Expense history</h3>{budget.expenses.length ? <ul className="divide-y rounded-xl border">{budget.expenses.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 p-4"><div><p className="font-semibold text-gray-800">{item.name}</p><p className="text-xs text-gray-500">{item.category} · {new Date(item.spentAt).toLocaleDateString("en-IN")}</p></div><div className="flex items-center gap-3"><span className="font-bold">{money(item.amount)}</span><button onClick={() => void deleteExpense(item.id)} className="text-sm font-semibold text-red-600">Delete</button></div></li>)}</ul> : <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">No expenses added yet.</p>}</div>
      <div><h3 className="mb-3 font-bold">Category breakdown</h3><div className="grid gap-2 sm:grid-cols-2">{totals.map((item) => <div key={item.category} className="flex justify-between rounded-lg bg-gray-50 p-3 text-sm"><span>{item.category}</span><strong>{money(item.amount)}</strong></div>)}</div></div>
    </section>}
    {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
  </div></main>;
}
