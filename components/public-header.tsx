"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ChevronDown, Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";

type HeaderSession = {
  name: string;
  role: "ADMIN" | "DENTIST" | "RECEPTIONIST" | "PATIENT";
};

function AccountMenu({
  session,
  appointmentsHref,
  loggingOut,
  onLogout,
}: {
  session: HeaderSession;
  appointmentsHref: string;
  loggingOut: boolean;
  onLogout: () => void;
}) {
  const nameParts = session.name.trim().split(/\s+/).filter((part) => !/^dr\.?$/i.test(part));
  const initials = [nameParts[0]?.[0], nameParts.length > 1 ? nameParts[nameParts.length - 1]?.[0] : undefined]
    .filter(Boolean)
    .join("")
    .toUpperCase() || "?";

  return (
    <details className="relative">
      <summary
        aria-label={`Open account menu for ${session.name}`}
        title={session.name}
        className="relative grid size-10 cursor-pointer list-none place-items-center rounded-full bg-[#087f8c] text-sm font-bold text-white shadow-sm ring-2 ring-teal-100 transition hover:bg-[#066d78] hover:ring-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087f8c] [&::-webkit-details-marker]:hidden"
      >
        {initials}
        <ChevronDown aria-hidden="true" size={12} className="absolute -bottom-0.5 -right-1 rounded-full bg-white text-[#087f8c]" />
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 text-sm shadow-xl">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="truncate font-bold text-slate-800">{session.name}</p>
          <p className="mt-0.5 text-xs capitalize text-slate-500">{session.role.toLowerCase()}</p>
        </div>
        <a href="/profile" className="block px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50">My Profile</a>
        <a href={appointmentsHref} className="block px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50">View Appointments</a>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="block w-full border-t border-slate-100 px-4 py-2.5 text-left font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    </details>
  );
}

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Dentists", "/dentists"],
  ["Reviews", "/reviews"],
  ["Contact", "/contact"],
];

export function PublicHeader({ session }: { session: HeaderSession | null }) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const router = useRouter();
  const appointmentsHref = session?.role === "PATIENT" ? "/patient" : "/admin/appointments";

  async function logout() {
    setLoggingOut(true);
    setLogoutError("");
    setOpen(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setLogoutError(`Unable to sign out (server returned ${response.status}). Please try again.`);
        return;
      }
      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please check your connection and try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5">
        <Brand />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-sm font-semibold text-slate-600 transition hover:text-[#087f8c]">
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          {!session && <a href="/login" className="rounded-lg px-4 py-2.5 text-sm font-bold text-[#087f8c]">Log in</a>}
          <a href="/book" className="liquid-button inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-white">
            <CalendarPlus aria-hidden="true" size={17} />
            Book Appointment
          </a>
          {session && <AccountMenu session={session} appointmentsHref={appointmentsHref} loggingOut={loggingOut} onLogout={logout} />}
        </div>
        <div className="ml-auto flex items-center gap-2 sm:hidden">
          <button className="grid size-11 place-items-center border border-slate-200 bg-white shadow-sm" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          {session && <AccountMenu session={session} appointmentsHref={appointmentsHref} loggingOut={loggingOut} onLogout={logout} />}
        </div>
      </div>
      {open && (
        <nav className="border-t bg-white px-5 py-4 sm:hidden">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="block border-b border-slate-100 py-3 text-sm font-semibold">{label}</a>
          ))}
          {!session && (
            <a href="/login" className="block border-b border-slate-100 py-3 text-sm font-semibold text-[#087f8c]">Log in</a>
          )}
          <a href="/book" className="liquid-button mt-4 flex items-center justify-center gap-2 px-4 py-3 text-center text-sm font-bold text-white">
            <CalendarPlus aria-hidden="true" size={17} />
            Book Appointment
          </a>
        </nav>
      )}
      {logoutError && <p role="alert" className="mx-auto max-w-7xl px-5 pb-2 text-sm text-red-700">{logoutError}</p>}
    </header>
  );
}
