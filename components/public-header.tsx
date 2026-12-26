"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Dentists", "/dentists"],
  ["Reviews", "/reviews"],
  ["Contact", "/contact"],
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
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
          <a href="/login" className="rounded-lg px-4 py-2.5 text-sm font-bold text-[#087f8c]">Log in</a>
          <a href="/book" className="liquid-button rounded-lg px-5 py-2.5 text-sm font-bold text-white">
            Book Appointment
          </a>
        </div>
        <button className="grid size-11 place-items-center border border-slate-200 bg-white shadow-sm sm:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className="border-t bg-white px-5 py-4 sm:hidden">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="block border-b border-slate-100 py-3 text-sm font-semibold">{label}</a>
          ))}
          <a href="/book" className="liquid-button mt-4 block px-4 py-3 text-center text-sm font-bold text-white">Book Appointment</a>
        </nav>
      )}
    </header>
  );
}
