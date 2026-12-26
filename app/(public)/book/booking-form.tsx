"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CalendarDays } from "lucide-react";
import Link from "next/link";

type Option = { id: string; name: string };
type BookingDefaults = { patientName: string; email: string; phone: string };

export function BookingForm({ initialValues }: { initialValues: BookingDefaults | null }) {
  const [services, setServices] = useState<Option[]>([]);
  const [dentists, setDentists] = useState<(Option & { specialization: string })[]>([]);
  const [slots, setSlots] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dentistId, setDentistId] = useState("");
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    fetch("/api/public/options").then(r => r.json()).then(d => { setServices(d.services ?? []); setDentists(d.dentists ?? []); });
    queueMicrotask(() => setMinDate(new Date().toISOString().slice(0, 10)));
  }, []);
  useEffect(() => {
    if (dentistId && date) fetch(`/api/appointments/available?dentistId=${dentistId}&date=${date}`).then(r => r.json()).then(d => setSlots(d.slots ?? []));
  }, [dentistId, date]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const response = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to book appointment"); setLoading(false); return; }
    setSuccess(true); setLoading(false);
  }

  if (success) return (
    <main className="grid min-h-[600px] place-items-center px-5">
      <div className="max-w-md text-center"><CheckCircle2 className="mx-auto text-[#087f8c]" size={64}/><h1 className="mt-5 text-3xl font-bold">Appointment requested</h1><p className="mt-3 text-slate-600">We sent a confirmation email and will notify you when the appointment is confirmed.</p><Link href="/" className="liquid-button mt-6 inline-block px-5 py-3 font-bold text-white">Return home</Link></div>
    </main>
  );

  return (
    <main className="min-h-[700px] bg-[#edf7f8] px-5 py-12">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl">
        <div className="grid md:grid-cols-[300px_1fr]">
          <aside className="bg-[#087f8c] p-8 text-white"><CalendarDays size={34}/><h1 className="mt-5 text-3xl font-bold">Book an appointment</h1><p className="mt-3 text-sm leading-6 text-teal-50">Tell us what you need and choose a time that works for you.</p></aside>
          <form onSubmit={handleSubmit} className="grid gap-5 p-6 md:p-8">
            {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-bold">Patient name<input required name="patientName" defaultValue={initialValues?.patientName ?? ""} className="mt-2 w-full rounded-[14px_14px_14px_26px] border border-slate-300 px-3 py-3 font-normal outline-none focus:border-[#087f8c]" /></label>
              <label className="text-sm font-bold">Email address<input required type="email" name="email" defaultValue={initialValues?.email ?? ""} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-[#087f8c]" /></label>
              <label className="text-sm font-bold">Phone number<input required name="phone" defaultValue={initialValues?.phone ?? ""} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-[#087f8c]" /></label>
              <label className="text-sm font-bold">Dental service<select required name="serviceId" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal"><option value="">Select service</option>{services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <label className="text-sm font-bold">Dentist<select required name="dentistId" value={dentistId} onChange={e => setDentistId(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal"><option value="">Select dentist</option>{dentists.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
              <label className="text-sm font-bold">Appointment date<input required type="date" name="date" value={date} min={minDate} onChange={e => setDate(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
            </div>
            <fieldset><legend className="text-sm font-bold">Available time</legend><div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">{slots.length ? slots.map(slot => <label key={slot} className="cursor-pointer"><input className="peer sr-only" type="radio" name="time" value={slot} required/><span className="block rounded-lg border px-2 py-2 text-center text-sm peer-checked:border-[#087f8c] peer-checked:bg-[#087f8c] peer-checked:text-white">{slot}</span></label>) : <p className="col-span-full text-sm text-slate-400">Select a dentist and date to see times.</p>}</div></fieldset>
            <label className="text-sm font-bold">Reason for appointment<textarea required name="reason" rows={3} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
            <label className="text-sm font-bold">Additional notes<textarea name="notes" rows={2} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
            <button disabled={loading} className="liquid-button px-5 py-3.5 font-bold text-white disabled:opacity-60">{loading ? "Booking..." : "Request Appointment"}</button>
          </form>
        </div>
      </div>
    </main>
  );
}
