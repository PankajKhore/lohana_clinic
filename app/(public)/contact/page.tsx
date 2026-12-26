import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="text-4xl font-bold">Contact us</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {[["Phone", "+1 (555) 000-0000", Phone], ["Email", "hello@lohanaclinic.com", Mail], ["Address", "284 Dental Avenue", MapPin]].map(([label, value, Icon]) => { const I = Icon as typeof Phone; return <article key={label as string} className="rounded-2xl border border-slate-200 bg-white p-6"><I className="text-[#087f8c]" /><h2 className="mt-4 font-bold">{label as string}</h2><p className="mt-2 text-sm text-slate-500">{value as string}</p></article>; })}
      </div>
    </main>
  );
}
