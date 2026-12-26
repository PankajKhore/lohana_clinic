import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CalendarDays } from "lucide-react";

export default async function PatientPage() {
  const session=await getSession();
  if(!session) redirect("/login");
  const patient=await prisma.patient.findUnique({where:{userId:session.id}});
  const appointments=patient ? await prisma.appointment.findMany({where:{patientId:patient.id},orderBy:{startAt:"desc"},include:{service:true,dentist:{include:{user:true}}}}):[];
  return <main className="mx-auto max-w-5xl px-5 py-10"><div className="flex items-end justify-between"><div><p className="text-sm text-slate-500">Patient portal</p><h1 className="text-3xl font-bold">My appointments</h1></div><a href="/book" className="liquid-button inline-flex items-center px-4 py-2.5 text-sm font-bold text-white">Book appointment</a></div><div className="mt-6 grid gap-4">{appointments.length?appointments.map(a=><article key={a.id} className="flex items-center gap-4 rounded-xl border bg-white p-5"><span className="grid size-12 place-items-center rounded-lg bg-[#edf7f8] text-[#087f8c]"><CalendarDays/></span><div className="flex-1"><h2 className="font-bold">{a.service.name}</h2><p className="text-sm text-slate-500">{a.dentist.user.name} · {new Date(a.startAt).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{a.status}</span></article>):<div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-white text-center"><div><CalendarDays className="mx-auto text-slate-300"/><p className="mt-3 font-bold">No appointments yet</p><a href="/book" className="mt-2 inline-block text-sm font-bold text-[#087f8c]">Schedule your first visit</a></div></div>}</div></main>;
}
