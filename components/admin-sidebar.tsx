"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Users, CalendarDays, Stethoscope, Star, Mail, Settings, Menu, X, LogOut } from "lucide-react";
import { Brand } from "@/components/brand";

const items = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Patients", "/admin/patients", Users],
  ["Appointments", "/admin/appointments", CalendarDays],
  ["Services", "/admin/services", Stethoscope],
  ["Dentists", "/admin/dentists", Users],
  ["Reviews", "/admin/reviews", Star],
  ["Email logs", "/admin/emails", Mail],
  ["Settings", "/admin/settings", Settings],
] as const;

export function AdminSidebar({ name, role }: { name: string; role: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }
  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed left-4 top-4 z-40 grid size-11 place-items-center border border-slate-200 bg-white shadow-sm lg:hidden"><Menu size={20}/></button>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between border-b px-5"><Brand /><button className="liquid-button grid size-11 place-items-center px-0 lg:hidden" onClick={() => setOpen(false)}><X size={20}/></button></div>
        <nav className="flex-1 px-3 py-5">
          {items.map(([label, href, Icon]) => <a key={href} href={href} className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-[#edf7f8] hover:text-[#087f8c]"><Icon size={18}/>{label}</a>)}
        </nav>
        <div className="border-t p-4"><div className="mb-3 text-xs"><strong className="block text-slate-700">{name}</strong><span className="text-slate-400">{role}</span></div><button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"><LogOut size={17}/> Sign out</button></div>
      </aside>
    </>
  );
}
