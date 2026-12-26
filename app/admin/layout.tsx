import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !["ADMIN", "DENTIST", "RECEPTIONIST"].includes(session.role)) redirect("/login");
  return (
    <div className="min-h-screen bg-[#f4f7f8]">
      <AdminSidebar name={session.name} role={session.role} />
      <div className="lg:pl-[248px]"><header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8"><div><p className="text-xs font-semibold text-slate-400">Clinic workspace</p><h1 className="font-bold text-[#102a33]">Dr. Lohana Dental Care</h1></div><div className="grid size-10 place-items-center rounded-full bg-[#087f8c] text-sm font-bold text-white">{session.name.split(" ").map(n => n[0]).join("").slice(0,2)}</div></header>{children}</div>
    </div>
  );
}
