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

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-4xl font-bold">Patient reviews</h1>
          <p className="mt-2 text-slate-600">Hear from our patients and share your experience.</p>
        </div>
        {session?.role === "PATIENT" ? (
          <ReviewDialog />
        ) : !session ? (
          <Link href="/login" className="liquid-button inline-flex px-5 py-3 text-sm font-bold text-white">
            Patient sign in
          </Link>
        ) : null}
      </header>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Approved reviews</h2>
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
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf7f8] text-[#087f8c]">
              <Star size={22} />
            </div>
            <h3 className="mt-4 font-bold text-slate-800">No approved reviews yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {session?.role === "PATIENT"
                ? "Once your review is approved, it will appear here for everyone to see."
                : "Approved patient reviews will appear here."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
