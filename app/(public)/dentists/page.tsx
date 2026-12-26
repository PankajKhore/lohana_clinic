export default function DentistsPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">Our team</p>
      <h1 className="mt-2 text-4xl font-bold">Experienced dentists</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid h-72 place-items-center bg-[#e7f3f4] text-7xl text-[#087f8c]">ML</div>
          <div className="p-6"><h2 className="text-xl font-bold">Dr. Mayank Lohana</h2><p className="mt-1 text-sm font-semibold text-[#087f8c]">General & Cosmetic Dentistry</p><p className="mt-3 text-sm leading-6 text-slate-500">Patient-first dental care with a focus on comfort and complete oral health.</p></div>
        </article>
      </div>
    </main>
  );
}
