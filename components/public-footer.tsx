import { Brand } from "@/components/brand";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-4">
        <div><Brand /><p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">Compassionate, modern dental care for every member of your family.</p></div>
        <div><h3 className="font-bold">Explore</h3><div className="mt-4 grid gap-2 text-sm text-slate-500"><a href="/about">About us</a><a href="/dentists">Our dentists</a><a href="/reviews">Patient reviews</a></div></div>
        <div><h3 className="font-bold">Services</h3><div className="mt-4 grid gap-2 text-sm text-slate-500"><a href="/services">Dental care</a><a href="/services">Cosmetic dentistry</a><a href="/services">Dental implants</a></div></div>
        <div><h3 className="font-bold">Contact</h3><div className="mt-4 grid gap-2 text-sm text-slate-500"><span>284 Dental Avenue</span><span>+1 (555) 000-0000</span><span>hello@lohanaclinic.com</span></div></div>
      </div>
      <div className="border-t py-5 text-center text-xs text-slate-400">© 2026 Lohana Dental Clinic. All rights reserved.</div>
    </footer>
  );
}
