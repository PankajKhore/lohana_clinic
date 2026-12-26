import { ArrowRight } from "lucide-react";

const services = [
  ["Dental Checkup", "Comprehensive oral examination and preventive care.", "$85", "Preventive"],
  ["Teeth Cleaning", "Professional plaque and tartar removal.", "$120", "Preventive"],
  ["Teeth Whitening", "Safe in-clinic brightening for a confident smile.", "$299", "Cosmetic"],
  ["Dental Implants", "Durable, natural-looking tooth replacement.", "$1,800", "Restorative"],
  ["Root Canal Treatment", "Gentle treatment to save infected teeth.", "$650", "Restorative"],
  ["Braces Treatment", "Modern orthodontic care for straighter teeth.", "$2,200", "Orthodontics"],
];

export default function ServicesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">What we do</p>
      <h1 className="mt-2 text-4xl font-bold">Complete dental care</h1>
      <p className="mt-4 max-w-2xl text-slate-600">Modern, comfortable treatment options tailored to your needs.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {services.map(([name, description, price, category]) => (
          <article key={name} className="rounded-2xl border border-slate-200 bg-white p-6">
            <span className="text-xs font-bold text-[#087f8c]">{category}</span>
            <h2 className="mt-3 text-xl font-bold">{name}</h2>
            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">{description}</p>
            <div className="mt-5 flex items-center justify-between border-t pt-5"><strong>{price}</strong><a href="/book" className="inline-flex items-center gap-1 text-sm font-bold text-[#087f8c]">Book <ArrowRight size={14} /></a></div>
          </article>
        ))}
      </div>
    </main>
  );
}
