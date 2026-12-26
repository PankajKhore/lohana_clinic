import { redirect } from "next/navigation";
import { Mail, Phone, Star, UserRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ReviewDialog } from "@/components/review-dialog";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { name: true, email: true, phone: true },
  });
  if (!user) redirect("/login");

  const nameParts = user.name.trim().split(/\s+/).filter((part) => !/^dr\.?$/i.test(part));
  const initials = [nameParts[0]?.[0], nameParts.length > 1 ? nameParts[nameParts.length - 1]?.[0] : undefined]
    .filter(Boolean)
    .join("")
    .toUpperCase() || "?";
  const appointmentsHref = session.role === "PATIENT" ? "/patient" : "/admin/appointments";
  const patient = session.role === "PATIENT"
    ? await prisma.patient.findUnique({ where: { userId: session.id }, select: { id: true } })
    : null;
  const reviews = patient
    ? await prisma.review.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: "desc" } })
    : [];

  return (
    <main className="min-h-[650px] bg-gradient-to-b from-[#edf7f8] to-white px-5 py-12">
      <div className="mx-auto max-w-4xl">
        <a href={appointmentsHref} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#087f8c] hover:underline">
          <span aria-hidden="true">←</span> Back to appointments
        </a>
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          <div className="bg-gradient-to-r from-[#087f8c] to-[#0d9aa5] px-7 py-9 text-white sm:px-10">
            <div className="flex items-center gap-5">
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white/70 bg-white/15 text-xl font-bold shadow-inner">
                {initials}
              </span>
              <div>
                <p className="text-sm font-semibold text-teal-50">Personal details</p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{user.name}</h1>
                <p className="mt-1 text-sm text-teal-50">Your contact information for clinic appointments.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e2f4f4] text-[#087f8c]"><UserRound size={20} /></span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Full name</p>
                <p className="mt-1 break-words font-semibold text-slate-800">{user.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e2f4f4] text-[#087f8c]"><Mail size={20} /></span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email address</p>
                <p className="mt-1 break-words font-semibold text-slate-800">{user.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:col-span-2">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e2f4f4] text-[#087f8c]"><Phone size={20} /></span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phone number</p>
                <p className="mt-1 font-semibold text-slate-800">{user.phone || "Not provided"}</p>
              </div>
            </div>
          </div>
        </section>
        {session.role === "PATIENT" ? (
          <>
            <div className="mt-8 flex justify-end"><ReviewDialog /></div>
            <section className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Your reviews</h2>
                  <p className="mt-1 text-sm text-slate-500">Submitted reviews stay here until they are approved.</p>
                </div>
                <a href="/reviews" className="text-sm font-semibold text-[#087f8c] hover:underline">View public reviews</a>
              </div>
              {reviews.length ? (
                <div className="mt-4 grid gap-3">
                  {reviews.map((review) => (
                    <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-0.5 text-amber-400">
                            {Array.from({ length: 5 }, (_, index) => (
                              <Star key={index} size={16} fill={index < review.rating ? "currentColor" : "none"} />
                            ))}
                          </div>
                          <span className="text-xs font-semibold text-slate-500">{review.rating}/5</span>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${review.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : review.status === "PENDING" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                          {review.status === "PENDING" ? "Awaiting approval" : review.status === "APPROVED" ? "Published" : review.status.toLowerCase()}
                        </span>
                      </div>
                      {review.title && <h3 className="mt-3 font-bold text-slate-900">{review.title}</h3>}
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{review.comment}</p>
                      <time className="mt-3 block text-xs text-slate-400" dateTime={review.createdAt.toISOString()}>
                        {review.createdAt.toLocaleDateString()}
                      </time>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
                  You haven&apos;t submitted a review yet.
                </p>
              )}
            </section>
          </>
        ) : (
          <p className="mt-8 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            Ratings and reviews can be submitted from a patient account.
          </p>
        )}
      </div>
    </main>
  );
}
