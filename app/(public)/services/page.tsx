import { ArrowRight } from "lucide-react";

const services = [
  ["Teeth Whitening", "Safe, professional teeth whitening for a brighter smile.", "Preventive"],
  ["Cosmetic Procedures", "Personalized cosmetic treatments for a confident smile.", "Cosmetic"],
  ["Dental Implants", "Natural-looking and durable tooth replacement.", "Restorative"],
  ["Extractions", "Safe and comfortable tooth removal.", "Surgical"],
  ["Fillings and Sealants", "Protect and restore teeth affected by decay.", "Restorative"],
  ["Oral Surgery", "Careful surgical treatment planned for your needs.", "Surgical"],
  ["Root Canals", "Gentle treatment to preserve infected or damaged teeth.", "Restorative"],
  ["Teeth Cleaning", "Professional plaque and tartar removal.", "Preventive"],
  ["X-ray", "Detailed dental imaging for accurate diagnosis.", "Diagnostic"],
];

export default function ServicesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">What we do</p>
      <h1 className="mt-2 text-4xl font-bold">Complete dental care</h1>
      <p className="mt-4 max-w-2xl text-slate-600">Modern, comfortable treatment options tailored to your needs.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {services.map(([name, description, category]) => (
          <article key={name} className="rounded-2xl border border-slate-200 bg-white p-6">
            <span className="text-xs font-bold text-[#087f8c]">{category}</span>
            <h2 className="mt-3 text-xl font-bold">{name}</h2>
            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">{description}</p>
            <div className="mt-5 flex items-center justify-between border-t pt-5"><strong>Call for pricing</strong><a href="/book" className="inline-flex items-center gap-1 text-sm font-bold text-[#087f8c]">Book <ArrowRight size={14} /></a></div>
          </article>
        ))}
      </div>
    </main>
  );
}
