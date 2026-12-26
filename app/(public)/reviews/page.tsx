import Link from "next/link";
import { Star } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ReviewDialog } from "@/components/review-dialog";

function ReviewStars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-1 text-amber-400">
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={16} fill={index < rating ? "currentColor" : "none"} />
      ))}
    </div>
  );
}

function reviewerName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
}

export default async function ReviewsPage() {
  const session = await getSession();
  const reviews = await prisma.review.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { patient: { select: { user: { select: { name: true } } } } },
  });

  const patient = session?.role === "PATIENT"
    ? await prisma.patient.findUnique({ where: { userId: session.id }, select: { id: true } })
    : null;
  const myReviews = patient
    ? await prisma.review.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: "desc" } })
    : [];

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="text-4xl font-bold">Patient reviews</h1>
      <p className="mt-2 text-slate-600">Hear from our patients and share your experience.</p>

      <div className="mt-8">
        {session?.role === "PATIENT" ? (
          <ReviewDialog />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-[#f7fbfb] p-6">
            <h2 className="text-xl font-bold">Share your experience</h2>
            <p className="mt-1 text-sm text-slate-600">
              {session
                ? "Review submissions are available to patient accounts."
                : "Sign in with a patient account to leave a rating and review."}
            </p>
            {!session && (
              <Link href="/login" className="liquid-button mt-4 inline-flex px-5 py-3 text-sm font-bold text-white">
                Patient sign in
              </Link>
            )}
          </div>
        )}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Published reviews</h2>
        {reviews.length ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => {
              const name = reviewerName(review.patient.user.name);
              return (
                <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <ReviewStars rating={review.rating} />
                  {review.title && <h3 className="mt-4 font-bold text-slate-900">{review.title}</h3>}
                  <p className="mt-3 leading-7 text-slate-600">{review.comment}</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-[#edf7f8] font-bold text-[#087f8c]">
                      {name[0]?.toUpperCase() ?? "P"}
                    </span>
                    <div>
                      <strong className="block text-sm">{name}</strong>
                      <time className="text-xs text-slate-400" dateTime={review.createdAt.toISOString()}>
                        {review.createdAt.toLocaleDateString()}
                      </time>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            No published reviews yet.
          </p>
        )}
      </section>

      {session?.role === "PATIENT" && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Your submitted reviews</h2>
          {myReviews.length ? (
            <div className="mt-5 grid gap-4">
              {myReviews.map((review) => (
                <article key={review.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-4">
                    <ReviewStars rating={review.rating} />
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                      {review.status === "PENDING" ? "Awaiting approval" : review.status.toLowerCase()}
                    </span>
                  </div>
                  {review.title && <h3 className="mt-3 font-bold">{review.title}</h3>}
                  <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>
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
      )}
    </main>
  );
}
