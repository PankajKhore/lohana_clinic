"use client";

import { useEffect, useState } from "react";
import { Users, CalendarDays, CheckCircle2, XCircle, DollarSign, Clock3, Stethoscope, TrendingUp } from "lucide-react";
import { DashboardChart } from "@/components/dashboard-chart";

type Dashboard = {
  stats: Record<string, number>;
  chartData: { label:string; appointments:number }[];
  recentAppointments: { id:string; patient:string; dentist:string; service:string; date:string; status:string }[];
  recentPatients: { id:string; name:string; email:string; createdAt:string }[];
};

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  useEffect(() => { fetch("/api/admin/dashboard").then(r => r.json()).then(setData); }, []);
  if (!data) return <main className="p-8"><div className="h-8 w-48 animate-pulse rounded bg-slate-200"/><div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(n => <div key={n} className="h-32 animate-pulse rounded-xl bg-white"/>)}</div></main>;
  const s = data.stats;
  const cards = [
    ["Total patients", s.totalPatients, Users, "text-blue-600", "bg-blue-50"],
    ["Today's appointments", s.todayAppointments, CalendarDays, "text-teal-600", "bg-teal-50"],
    ["Upcoming", s.upcomingAppointments, Clock3, "text-violet-600", "bg-violet-50"],
    ["Completed", s.completedAppointments, CheckCircle2, "text-emerald-600", "bg-emerald-50"],
    ["Cancelled", s.cancelledAppointments, XCircle, "text-red-600", "bg-red-50"],
    ["Total revenue", `$${s.totalRevenue.toLocaleString()}`, DollarSign, "text-amber-600", "bg-amber-50"],
    ["Pending payments", `$${s.pendingPayments.toLocaleString()}`, TrendingUp, "text-orange-600", "bg-orange-50"],
    ["Dental services", s.totalServices, Stethoscope, "text-cyan-600", "bg-cyan-50"],
  ] as const;
  return (
    <main className="p-5 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-slate-500">Overview</p><h2 className="text-2xl font-bold">Good morning</h2></div><select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"><option>This Week</option><option>Today</option><option>This Month</option><option>Custom Range</option></select></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label,value,Icon,color,bg]) => <article key={label} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><strong className="mt-2 block text-2xl">{typeof value === "number" ? value : value}</strong></div><span className={`grid size-10 place-items-center rounded-lg ${bg} ${color}`}><Icon size={20}/></span></div></article>)}</div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold">Appointment overview</h3><p className="text-xs text-slate-400">Last 7 days</p></div></div><DashboardChart data={data.chartData}/></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold">Recent patients</h3><div className="mt-4 divide-y">{data.recentPatients.map(p => <div key={p.id} className="flex items-center gap-3 py-3"><span className="grid size-9 place-items-center rounded-full bg-[#edf7f8] text-xs font-bold text-[#087f8c]">{p.name.split(" ").map(n=>n[0]).join("").slice(0,2)}</span><div className="min-w-0"><p className="truncate text-sm font-bold">{p.name}</p><p className="truncate text-xs text-slate-400">{p.email}</p></div></div>)}</div></section>
      </div>
      <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="border-b p-5"><h3 className="font-bold">Recent appointments</h3></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Service</th><th className="px-5 py-3">Dentist</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{data.recentAppointments.map(a => <tr key={a.id} className="border-t"><td className="px-5 py-4 font-semibold">{a.patient}</td><td className="px-5 py-4 text-slate-500">{a.service}</td><td className="px-5 py-4 text-slate-500">{a.dentist}</td><td className="px-5 py-4 text-slate-500">{new Date(a.date).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</td><td className="px-5 py-4"><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">{a.status}</span></td></tr>)}</tbody></table></div></section>
    </main>
  );
}
