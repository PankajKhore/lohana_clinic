import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !["ADMIN", "DENTIST", "RECEPTIONIST"].includes(session.role)) redirect("/login");

  const nameParts = session.name.trim().split(/\s+/).filter((part) => !/^dr\.?$/i.test(part));
  const initials = [nameParts[0]?.[0], nameParts.length > 1 ? nameParts[nameParts.length - 1]?.[0] : undefined]
    .filter(Boolean)
    .join("")
    .toUpperCase() || "?";

  return (
    <div className="min-h-screen bg-[#f4f7f8]">
      <AdminSidebar name={session.name} role={session.role} />
      <div className="min-h-screen lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between overflow-hidden border-b border-[#dceef0] bg-gradient-to-r from-white via-[#fbfefe] to-[#edf8f9] px-5 shadow-[0_4px_24px_rgba(8,127,140,0.05)] lg:px-8">
          <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-36 rotate-45 rounded-[50%_50%_50%_8px] bg-[#d9f2f2]/70" />
          <span aria-hidden="true" className="pointer-events-none absolute right-28 top-10 size-12 -rotate-45 rounded-[50%_50%_50%_8px] bg-[#bfe8e9]/45" />
          <div className="relative">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#087f8c]">
              <span className="size-1.5 rounded-full bg-[#38aeb2]" />
              Clinic workspace
            </p>
            <h1 className="mt-1 font-bold text-[#102a33]">Dr. Lohana Dental Care</h1>
          </div>
          <div className="relative flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-bold text-slate-800">{session.name}</p>
              <p className="text-xs capitalize text-slate-500">{session.role.toLowerCase()}</p>
            </div>
            <div className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-[#087f8c] to-[#34aeb3] text-sm font-bold text-white shadow-md shadow-[#087f8c]/20 ring-2 ring-white">
              {initials}
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
