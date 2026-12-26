import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Link from "next/link";

export default async function PatientLayout({children}:{children:React.ReactNode}) {
  const session=await getSession();
  if(!session||session.role!=="PATIENT") redirect("/login");
  return <div className="min-h-screen bg-[#f4f7f8]"><header className="border-b bg-white px-5"><div className="mx-auto flex h-20 max-w-5xl items-center justify-between"><Link href="/" className="font-bold text-[#087f8c]">Dr. Lohana Dental Care</Link><span className="text-sm text-slate-500">{session.name}</span></div></header>{children}</div>;
}
