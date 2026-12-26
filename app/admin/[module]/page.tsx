import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Plus, Search, Star } from "lucide-react";
import { ReviewModerationActions } from "@/components/review-moderation-actions";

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

  if (module === "reviews") {
    const [reviews, session] = await Promise.all([
      prisma.review.findMany({
        take: 100,
        orderBy: { createdAt: "desc" },
        include: { patient: { include: { user: { select: { name: true, email: true } } } } },
      }),
      getSession(),
    ]);
    const pendingCount = reviews.filter((review) => review.status === "PENDING").length;
    const publishedCount = reviews.filter((review) => review.status === "APPROVED").length;

    return (
      <main className="p-5 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#087f8c]">Moderation</p>
            <h2 className="mt-1 text-2xl font-bold">Patient reviews</h2>
            <p className="mt-1 text-sm text-slate-500">Approve reviews to publish them on the public reviews page.</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">Pending</p>
              <p className="mt-1 text-lg font-bold text-amber-600">{pendingCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">Published</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{publishedCount}</p>
            </div>
          </div>
        </div>

        {reviews.length ? (
          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            {reviews.map((review) => {
              const statusLabel = review.status === "PENDING"
                ? "Pending approval"
                : review.status === "APPROVED"
                  ? "Published"
                  : review.status.toLowerCase();
              const statusStyle = review.status === "APPROVED"
                ? "bg-emerald-50 text-emerald-700"
                : review.status === "PENDING"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600";

              return (
                <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star key={index} size={17} fill={index < review.rating ? "currentColor" : "none"} />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{review.rating}/5</span>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle}`}>{statusLabel}</span>
                  </div>
                  {review.title && <h3 className="mt-4 text-lg font-bold text-slate-900">{review.title}</h3>}
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{review.comment}</p>
                  <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{review.patient.user.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{review.patient.user.email}</p>
                      <p className="mt-1 text-xs text-slate-400">{review.createdAt.toLocaleDateString()}</p>
                    </div>
                    {session?.role === "ADMIN" && (
                      <ReviewModerationActions reviewId={review.id} status={review.status} />
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Star className="mx-auto text-slate-300" size={28} />
            <p className="mt-3 font-semibold text-slate-700">No reviews yet</p>
            <p className="mt-1 text-sm text-slate-500">Patient submissions will appear here for moderation.</p>
          </div>
        )}
      </main>
    );
  }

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
  } else if (module === "emails") {
    const items = await prisma.emailNotification.findMany({ take:100, orderBy:{createdAt:"desc"} });
    rows = items.map(i => ({ id:i.id, primary:i.subject, secondary:i.recipientEmail, meta:i.error ?? "No errors", status:i.status }));
  } else if (module === "settings") {
    const settings = await prisma.clinicSettings.findMany({ take:1 });
    rows = settings.map(i => ({ id:i.id, primary:i.clinicName, secondary:i.email ?? "No email", meta:i.address ?? "No address", status:"Configured" }));
  }

  return (
    <main className="p-5 lg:p-8">
      <div className="flex items-center justify-between gap-4"><div><p className="text-sm text-slate-500">Administration</p><h2 className="text-2xl font-bold">{titles[module]}</h2></div>{!["settings","emails","reviews"].includes(module) && <button className="liquid-button inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white"><Plus size={17}/> Add new</button>}</div>
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center border-b px-5 py-4"><div className="flex w-full max-w-sm items-center gap-2 rounded-lg border px-3"><Search size={16} className="text-slate-400"/><input placeholder={`Search ${titles[module].toLowerCase()}`} className="w-full py-2.5 text-sm outline-none"/></div></div>
        {rows.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Details</th><th className="px-5 py-3">Additional</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"/></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t"><td className="px-5 py-4 font-semibold">{row.primary}</td><td className="px-5 py-4 text-slate-500">{row.secondary}</td><td className="max-w-xs px-5 py-4 text-slate-500">{row.meta}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{row.status}</span></td><td className="px-5 py-4 text-right text-xs font-bold text-[#087f8c]">Manage</td></tr>)}</tbody></table></div> : <div className="grid min-h-64 place-items-center text-center"><div><p className="font-bold">No records yet</p><p className="mt-1 text-sm text-slate-400">New records will appear here.</p></div></div>}
      </div>
    </main>
  );
}
