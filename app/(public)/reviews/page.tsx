import { Star } from "lucide-react";

export default function ReviewsPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="text-4xl font-bold">Patient reviews</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[["S", "Sarah M.", "The team made my procedure comfortable and stress-free."], ["J", "James R.", "Professional, efficient, and genuinely caring."], ["A", "Amelia K.", "Excellent communication and a beautiful result."]].map(([initial, name, text]) => (
          <article key={name} className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex gap-1 text-amber-400">{[1,2,3,4,5].map(n => <Star key={n} size={16} fill="currentColor" />)}</div><p className="mt-4 leading-7 text-slate-600">“{text}”</p><div className="mt-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#edf7f8] font-bold text-[#087f8c]">{initial}</span><strong className="text-sm">{name}</strong></div></article>
        ))}
      </div>
    </main>
  );
}
