import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Plus, Search } from "lucide-react";

const titles: Record<string, string> = {
  patients: "Patients",
  appointments: "Appointments",
  services: "Dental services",
  dentists: "Dentists",
  reviews: "Patient reviews",
  emails: "Email notifications",
  settings: "Clinic settings",
};

export default async function ManagementPage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!titles[module]) notFound();
  let rows: { id:string; primary:string; secondary:string; meta:string; status:string }[] = [];

  if (module === "patients") {
    const items = await prisma.patient.findMany({ take:100, orderBy:{createdAt:"desc"}, include:{user:true} });
    rows = items.map(i => ({ id:i.id, primary:i.user.name, secondary:i.user.email, meta:i.user.phone ?? "No phone", status:i.user.active ? "Active":"Inactive" }));
  } else if (module === "appointments") {
    const items = await prisma.appointment.findMany({ take:100, orderBy:{startAt:"desc"}, include:{patient:{include:{user:true}},dentist:{include:{user:true}},service:true} });
    rows = items.map(i => ({ id:i.id, primary:i.patient.user.name, secondary:i.service.name, meta:new Date(i.startAt).toLocaleString(), status:i.status }));
  } else if (module === "services") {
    const items = await prisma.service.findMany({ take:100, orderBy:{name:"asc"} });
    rows = items.map(i => ({ id:i.id, primary:i.name, secondary:i.category, meta:`$${Number(i.price).toFixed(2)} · ${i.duration} min`, status:i.active ? "Active":"Inactive" }));
  } else if (module === "dentists") {
    const items = await prisma.dentist.findMany({ take:100, include:{user:true} });
    rows = items.map(i => ({ id:i.id, primary:i.user.name, secondary:i.specialization, meta:`${i.experience} years experience`, status:i.active ? "Active":"Inactive" }));
  } else if (module === "reviews") {
    const items = await prisma.review.findMany({ take:100, orderBy:{createdAt:"desc"}, include:{patient:{include:{user:true}}} });
    rows = items.map(i => ({ id:i.id, primary:i.patient.user.name, secondary:"★".repeat(i.rating), meta:i.comment, status:i.status }));
  } else if (module === "emails") {
    const items = await prisma.emailNotification.findMany({ take:100, orderBy:{createdAt:"desc"} });
    rows = items.map(i => ({ id:i.id, primary:i.subject, secondary:i.recipientEmail, meta:i.error ?? "No errors", status:i.status }));
  } else if (module === "settings") {
    const settings = await prisma.clinicSettings.findMany({ take:1 });
    rows = settings.map(i => ({ id:i.id, primary:i.clinicName, secondary:i.email ?? "No email", meta:i.address ?? "No address", status:"Configured" }));
  }

  return (
    <main className="p-5 lg:p-8">
      <div className="flex items-center justify-between gap-4"><div><p className="text-sm text-slate-500">Administration</p><h2 className="text-2xl font-bold">{titles[module]}</h2></div>{!["settings","emails","reviews"].includes(module) && <button className="inline-flex items-center gap-2 rounded-lg bg-[#087f8c] px-4 py-2.5 text-sm font-bold text-white"><Plus size={17}/> Add new</button>}</div>
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center border-b px-5 py-4"><div className="flex w-full max-w-sm items-center gap-2 rounded-lg border px-3"><Search size={16} className="text-slate-400"/><input placeholder={`Search ${titles[module].toLowerCase()}`} className="w-full py-2.5 text-sm outline-none"/></div></div>
        {rows.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Details</th><th className="px-5 py-3">Additional</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"/></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t"><td className="px-5 py-4 font-semibold">{row.primary}</td><td className="px-5 py-4 text-slate-500">{row.secondary}</td><td className="max-w-xs px-5 py-4 text-slate-500">{row.meta}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{row.status}</span></td><td className="px-5 py-4 text-right text-xs font-bold text-[#087f8c]">Manage</td></tr>)}</tbody></table></div> : <div className="grid min-h-64 place-items-center text-center"><div><p className="font-bold">No records yet</p><p className="mt-1 text-sm text-slate-400">New records will appear here.</p></div></div>}
      </div>
    </main>
  );
}
