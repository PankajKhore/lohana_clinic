import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { getSession } from "@/lib/auth";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const headerUser = session ? { name: session.name, role: session.role } : null;

  return <><PublicHeader session={headerUser} />{children}<PublicFooter /></>;
}
