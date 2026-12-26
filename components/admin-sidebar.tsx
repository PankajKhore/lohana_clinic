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
  const initials = name.trim().split(/\s+/).filter((part) => !/^dr\.?$/i.test(part)).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open admin menu"
        className="liquid-button fixed left-4 top-4 z-40 grid size-11 place-items-center px-0 text-white lg:hidden"
      >
        <Menu size={20} />
      </button>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[2px] lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#dceef0] bg-gradient-to-b from-white via-[#f9fefe] to-[#edf8f9] shadow-[12px_0_40px_rgba(8,127,140,0.08)] transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-[#e3f0f1] bg-white/70 px-5 backdrop-blur">
          <Brand />
          <button type="button" aria-label="Close admin menu" className="liquid-button grid size-10 place-items-center px-0 text-white lg:hidden" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#80a5aa]">Workspace</p>
          {items.map(([label, href, Icon]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 rounded-[16px_16px_16px_30px] border border-transparent px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-[#d8eeee] hover:bg-white hover:text-[#087f8c] hover:shadow-[0_8px_20px_rgba(8,127,140,0.08)]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[12px_12px_12px_24px] bg-white text-[#087f8c] shadow-sm ring-1 ring-[#e3f0f1] transition group-hover:bg-[#087f8c] group-hover:text-white group-hover:ring-[#087f8c]">
                <Icon size={17} />
              </span>
              {label}
            </a>
          ))}
        </nav>
        <div className="border-t border-[#dceef0] bg-white/60 p-4">
          <div className="rounded-[18px_18px_18px_34px] border border-[#dceef0] bg-white/80 p-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#087f8c] to-[#34aeb3] text-xs font-bold text-white shadow-md shadow-[#087f8c]/20 ring-2 ring-white">
                {initials}
              </span>
              <div className="min-w-0">
                <strong className="block truncate text-sm text-slate-800">{name}</strong>
                <span className="text-xs capitalize text-slate-500">{role.toLowerCase()}</span>
              </div>
            </div>
            <button onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-[12px_12px_12px_24px] border border-[#e4eff0] px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-100 hover:bg-red-50 hover:text-red-700">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
