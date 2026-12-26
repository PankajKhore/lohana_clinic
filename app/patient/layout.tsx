import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PublicHeader } from "@/components/public-header";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") redirect("/login");

  return (
    <div className="min-h-screen bg-[#f4f7f8]">
      <PublicHeader session={{ name: session.name, role: session.role }} />
      {children}
    </div>
  );
}
