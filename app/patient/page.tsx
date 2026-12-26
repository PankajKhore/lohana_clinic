import { redirect } from "next/navigation";
import { CalendarDays, Star } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ReviewForm } from "@/components/review-form";

export default async function PatientPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const patient = await prisma.patient.findUnique({ where: { userId: session.id } });
  const appointments = patient
    ? await prisma.appointment.findMany({
        where: { patientId: patient.id },
        orderBy: { startAt: "desc" },
        include: { service: true, dentist: { include: { user: true } } },
      })
    : [];
  const reviews = patient
    ? await prisma.review.findMany({
        where: { patientId: patient.id },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10">
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Patient portal</p>
            <h1 className="text-3xl font-bold">My appointments</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/book" className="liquid-button inline-flex items-center px-4 py-2.5 text-sm font-bold text-white">Book appointment</a>
            <a href="#leave-review" className="inline-flex items-center rounded-xl border border-[#087f8c] px-4 py-2.5 text-sm font-bold text-[#087f8c] transition hover:bg-[#e2f4f4]">Rate your experience</a>
          </div>
        </div>
        <div className="mt-6 grid gap-4">
          {appointments.length ? appointments.map((appointment) => (
            <article key={appointment.id} className="flex items-center gap-4 rounded-xl border bg-white p-5">
              <span className="grid size-12 place-items-center rounded-lg bg-[#edf7f8] text-[#087f8c]"><CalendarDays /></span>
              <div className="flex-1">
                <h2 className="font-bold">{appointment.service.name}</h2>
                <p className="text-sm text-slate-500">
                  {appointment.dentist.user.name} · {new Date(appointment.startAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{appointment.status}</span>
            </article>
          )) : (
            <div className="grid min-h-64 place-items-center rounded-xl border border-dashed bg-white text-center">
              <div>
                <CalendarDays className="mx-auto text-slate-300" />
                <p className="mt-3 font-bold">No appointments yet</p>
                <a href="/book" className="mt-2 inline-block text-sm font-bold text-[#087f8c]">Schedule your first visit</a>
              </div>
            </div>
          )}
        </div>
      </section>

      <div id="leave-review"><ReviewForm /></div>

      <section>
        <h2 className="text-xl font-bold">My reviews</h2>
        {reviews.length ? (
          <div className="mt-4 grid gap-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-1 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} size={16} fill={index < review.rating ? "currentColor" : "none"} />
                    ))}
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                    {review.status.toLowerCase()}
                  </span>
                </div>
                {review.title && <h3 className="mt-3 font-bold">{review.title}</h3>}
                <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>
                <p className="mt-3 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed bg-white p-5 text-sm text-slate-500">You haven&apos;t submitted a review yet.</p>
        )}
      </section>
    </main>
  );
}
