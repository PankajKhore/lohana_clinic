import { CalendarDays, ShieldCheck, Sparkles, HeartPulse, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[#edf7f8]">
        <div className="mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#087f8c] shadow-sm"><ShieldCheck size={14} /> Trusted dental care</span>
            <h1 className="mt-5 max-w-xl text-5xl font-bold leading-[1.08] tracking-tight text-[#102a33] md:text-6xl">
              Healthy smiles begin with <span className="text-[#087f8c]">trusted care.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">Personalized dental services, advanced technology, and a team that makes every visit comfortable.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/book" className="inline-flex items-center gap-2 rounded-lg bg-[#087f8c] px-6 py-3.5 font-bold text-white shadow-lg shadow-teal-900/10">Book Appointment <ArrowRight size={18} /></a>
              <a href="/services" className="rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-bold text-slate-700">Explore Services</a>
            </div>
            <div className="mt-9 flex items-center gap-4 text-sm text-slate-600">
              <div className="flex -space-x-2"><span className="size-9 rounded-full border-2 border-white bg-[#b8dde1]" /><span className="size-9 rounded-full border-2 border-white bg-[#8fc4c9]" /><span className="size-9 rounded-full border-2 border-white bg-[#5aa4ac]" /></div>
              <span><strong className="text-slate-900">4.9/5</strong> from 1,200+ patients</span>
            </div>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-lg">
            <div className="absolute inset-5 rounded-[48%_48%_24px_24px] bg-[#b9e1e4]" />
            <div className="absolute bottom-0 left-1/2 h-[390px] w-[330px] -translate-x-1/2 rounded-t-[180px] bg-white shadow-xl">
              <div className="absolute inset-x-12 top-16 grid aspect-square place-items-center rounded-full bg-[#087f8c]/10"><Sparkles size={120} strokeWidth={0.8} className="text-[#087f8c]" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">Our services</p><h2 className="mt-2 text-3xl font-bold text-[#102a33]">Care for every smile</h2></div>
          <a href="/services" className="hidden text-sm font-bold text-[#087f8c] sm:block">View all services →</a>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["Preventive Care", "Checkups and cleaning for lifelong oral health.", HeartPulse],
            ["Cosmetic Dentistry", "Whitening, veneers, and smile transformations.", Sparkles],
            ["Restorative Care", "Implants and treatments that restore confidence.", ShieldCheck],
          ].map(([title, text, Icon]) => {
            const CardIcon = Icon as typeof HeartPulse;
            return <article key={title as string} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid size-12 place-items-center rounded-xl bg-[#edf7f8] text-[#087f8c]"><CardIcon size={24} /></span><h3 className="mt-5 text-xl font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text as string}</p><a href="/services" className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#087f8c]">Learn more <ArrowRight size={14} /></a></article>;
          })}
        </div>
      </section>

      <section className="bg-[#102a33] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-3">
          {[["12+", "Years of experience"], ["25k+", "Happy patients"], ["98%", "Patient satisfaction"]].map(([value, label]) => <div key={label} className="text-center"><strong className="text-4xl text-[#77c5c9]">{value}</strong><p className="mt-2 text-sm text-slate-300">{label}</p></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="rounded-3xl bg-[#087f8c] px-6 py-10 text-center text-white md:px-12">
          <CalendarDays className="mx-auto" size={36} />
          <h2 className="mt-4 text-3xl font-bold">Ready for a healthier smile?</h2>
          <p className="mt-3 text-teal-50">Choose a convenient time and our team will confirm your visit.</p>
          <a href="/book" className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-bold text-[#087f8c]">Book an appointment</a>
        </div>
      </section>
    </main>
  );
}
