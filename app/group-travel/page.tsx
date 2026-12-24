"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";

type Member = { id: string; name: string };
type GroupExpense = { id: string; name: string; amount: number; category: string; paidById: string; paidBy: Member; spentAt: string };
type Group = { id: string; name: string; members: Member[]; expenses: GroupExpense[] };
type Settlement = { total: number; sharePerPerson: number; balances: { memberId: string; name: string; paid: number; share: number; balance: number }[]; settlements: { from: string; to: string; amount: number }[] };
const categories = ["Accommodation", "Food", "Transport", "Activities", "Shopping", "Other"];
const money = (value: number) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function GroupTravelPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [settlement, setSettlement] = useState<Settlement | null>(null);
  const [groupName, setGroupName] = useState("My travel group");
  const [newMember, setNewMember] = useState("");
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Food");
  const [paidById, setPaidById] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function loadGroups() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/groups", { cache: "no-store" });
      const data = await response.json();
      if (response.status === 401) { setNeedsLogin(true); return; }
      if (!response.ok) throw new Error(data.error || "Unable to load groups.");
      setNeedsLogin(false); setGroups(data.groups || []);
      const first = (data.groups || [])[0] as Group | undefined;
      if (first) await loadGroup(first.id); else setGroup(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load groups."); }
    finally { setLoading(false); }
  }

  async function loadGroup(id: string) {
    const [groupResponse, settlementResponse] = await Promise.all([
      fetch(`/api/groups/${id}`, { cache: "no-store" }),
      fetch(`/api/groups/${id}/settlement`, { cache: "no-store" }),
    ]);
    const groupData = await groupResponse.json();
    const settlementData = await settlementResponse.json();
    if (!groupResponse.ok) throw new Error(groupData.error || "Unable to load group.");
    setGroup(groupData.group); setSettlement(settlementResponse.ok ? settlementData : null);
    setPaidById((current) => current || groupData.group.members?.[0]?.id || "");
  }

  useEffect(() => { void loadGroups(); }, []);

  const totalExpenses = useMemo(() => group?.expenses.reduce((sum, item) => sum + item.amount, 0) ?? 0, [group]);

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch("/api/groups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: groupName }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to create group.");
      setGroup(data.group); setGroups((previous) => [data.group, ...previous]); setPaidById(data.group.members?.[0]?.id || ""); await loadGroup(data.group.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to create group."); }
    finally { setSaving(false); }
  }

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!group) return; setSaving(true); setError("");
    try {
      const response = await fetch(`/api/groups/${group.id}/members`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newMember }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to add member.");
      setNewMember(""); await loadGroup(group.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to add member."); }
    finally { setSaving(false); }
  }

  async function addExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!group) return; setSaving(true); setError("");
    try {
      const response = await fetch(`/api/groups/${group.id}/expenses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: expenseName, amount: Number(expenseAmount), category: expenseCategory, paidById }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to add expense.");
      setExpenseName(""); setExpenseAmount(""); await loadGroup(group.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to add expense."); }
    finally { setSaving(false); }
  }

  async function deleteExpense(id: string) {
    if (!group) return;
    const response = await fetch(`/api/groups/${group.id}/expenses/${id}`, { method: "DELETE" });
    const data = await response.json(); if (!response.ok) { setError(data.error || "Unable to delete expense."); return; }
    await loadGroup(group.id);
  }

  async function deleteMember(id: string) {
    if (!group) return;
    const response = await fetch(`/api/groups/${group.id}/members/${id}`, { method: "DELETE" });
    const data = await response.json(); if (!response.ok) { setError(data.error || "Unable to remove member."); return; }
    await loadGroup(group.id);
  }

  async function deleteGroup() {
    if (!group || !window.confirm("Delete this group and all its expenses?")) return;
    const response = await fetch(`/api/groups/${group.id}`, { method: "DELETE" });
    const data = await response.json(); if (!response.ok) { setError(data.error || "Unable to delete group."); return; }
    setGroup(null); setSettlement(null); setGroups((previous) => previous.filter((item) => item.id !== group.id));
  }

  return <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 px-4 py-10"><div className="mx-auto max-w-5xl">
    <Link href="/" className="inline-flex rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700">← Back to Home</Link>
    <header className="mt-6 rounded-3xl bg-gradient-to-r from-orange-500 to-rose-600 p-8 text-white shadow-lg"><div className="text-5xl">👥</div><h1 className="mt-3 text-3xl font-bold">Group Travel</h1><p className="mt-2 text-orange-100">Add members, record shared expenses and calculate who should pay whom. Your group information is saved to your account.</p></header>
    {needsLogin ? <section className="mt-6 rounded-2xl bg-white p-7 shadow"><h2 className="text-xl font-bold">Log in to manage your group</h2><p className="mt-2 text-gray-600">Group members and expenses are stored in your PostgreSQL account.</p><div className="mt-4 flex gap-3"><Link href="/login" className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Log in</Link><Link href="/register" className="rounded-xl border px-5 py-3 font-semibold text-blue-700">Sign up</Link></div></section> : loading ? <p className="mt-8 rounded-xl bg-white p-6 text-gray-600">Loading your groups...</p> : <>
      <section className="mt-6 rounded-2xl bg-white p-6 shadow"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Your travel groups</h2>{groups.length > 0 && <label className="text-sm font-semibold text-gray-600">Select group<select value={group?.id || ""} onChange={(e) => void loadGroup(e.target.value)} className="ml-2 rounded-lg border bg-white px-3 py-2">{groups.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}</div>{!group && <form onSubmit={createGroup} className="mt-4 flex flex-col gap-3 sm:flex-row"><input required value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Group name" className="flex-1 rounded-xl border px-4 py-3" /><button disabled={saving} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">Create group</button></form>}</section>
      {group && <><section className="mt-6 rounded-2xl bg-white p-6 shadow"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">{group.name}</h2><p className="text-sm text-gray-500">{group.members.length} members · {group.expenses.length} expenses</p></div><button onClick={() => void deleteGroup()} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">Delete group</button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-blue-50 p-4"><p className="text-sm text-gray-500">Total group expenses</p><p className="mt-1 text-2xl font-bold text-blue-700">{money(totalExpenses)}</p></div><div className="rounded-xl bg-green-50 p-4"><p className="text-sm text-gray-500">Equal share per member</p><p className="mt-1 text-2xl font-bold text-green-700">{money(settlement?.sharePerPerson || 0)}</p></div></div>
        <div className="mt-6"><h3 className="mb-3 font-bold">Group members</h3><div className="flex flex-wrap gap-2">{group.members.map((member) => <span key={member.id} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-sm">{member.name}<button onClick={() => void deleteMember(member.id)} aria-label={`Remove ${member.name}`} className="font-bold text-red-600">×</button></span>)}</div><form onSubmit={addMember} className="mt-3 flex gap-2"><input required value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder="Add member name" className="min-w-0 flex-1 rounded-xl border px-4 py-3" /><button disabled={saving} className="rounded-xl border border-blue-200 px-4 py-3 font-semibold text-blue-700">Add member</button></form></div>
      </section>
      <section className="mt-6 rounded-2xl bg-white p-6 shadow"><h3 className="mb-4 text-xl font-bold">Add shared expense</h3><form onSubmit={addExpense} className="grid gap-4 md:grid-cols-2"><label className="text-sm font-semibold text-gray-700">Expense name<input required value={expenseName} onChange={(e) => setExpenseName(e.target.value)} placeholder="Hotel booking" className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label><label className="text-sm font-semibold text-gray-700">Amount (₹)<input required type="number" min="0.01" step="0.01" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label><label className="text-sm font-semibold text-gray-700">Category<select value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 font-normal">{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-sm font-semibold text-gray-700">Paid by<select required value={paidById} onChange={(e) => setPaidById(e.target.value)} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 font-normal">{group.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label><button disabled={saving || !group.members.length} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white md:col-span-2">Add expense</button></form></section>
      <section className="mt-6 rounded-2xl bg-white p-6 shadow"><h3 className="mb-4 text-xl font-bold">Expense history</h3>{group.expenses.length ? <ul className="divide-y rounded-xl border">{group.expenses.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">{item.name}</p><p className="text-xs text-gray-500">{item.category} · Paid by {item.paidBy.name} · {new Date(item.spentAt).toLocaleDateString("en-IN")}</p></div><div className="flex items-center gap-3"><strong>{money(item.amount)}</strong><button onClick={() => void deleteExpense(item.id)} className="text-sm font-semibold text-red-600">Delete</button></div></li>)}</ul> : <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">No shared expenses added yet.</p>}</section>
      <section className="mt-6 rounded-2xl bg-white p-6 shadow"><h3 className="mb-4 text-xl font-bold">Settlement summary</h3>{settlement?.balances.length ? <><div className="grid gap-3 sm:grid-cols-2">{settlement.balances.map((item) => <div key={item.memberId} className="rounded-xl bg-gray-50 p-4"><p className="font-bold">{item.name}</p><p className="mt-1 text-sm text-gray-500">Paid: {money(item.paid)} · Share: {money(item.share)}</p><p className={`mt-1 font-bold ${item.balance >= 0 ? "text-green-700" : "text-red-700"}`}>{item.balance >= 0 ? `Should receive ${money(item.balance)}` : `Should pay ${money(Math.abs(item.balance))}`}</p></div>)}</div><h4 className="mb-3 mt-6 font-bold">Suggested settlements</h4>{settlement.settlements.length ? <ul className="space-y-2">{settlement.settlements.map((item, index) => <li key={index} className="rounded-xl bg-green-50 p-4 text-sm"><strong>{item.from}</strong> pays <strong>{item.to}</strong> <strong>{money(item.amount)}</strong></li>)}</ul> : <p className="text-sm text-gray-500">Everyone is settled up.</p>}</> : <p className="text-sm text-gray-500">Add members and expenses to calculate settlements.</p>}</section></>}
    </>}
    {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
  </div></main>;
}
