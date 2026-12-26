import { Cross } from "lucide-react";
import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Lohana Dental Clinic home">
      <span className="grid size-10 place-items-center rounded-xl bg-[#087f8c] text-white shadow-sm">
        <Cross size={22} strokeWidth={2.5} />
      </span>
      {!compact && (
        <span>
          <span className="block text-[15px] font-bold leading-4 text-[#102a33]">LOHANA</span>
          <span className="block text-[11px] font-semibold tracking-[0.18em] text-[#087f8c]">DENTAL CLINIC</span>
        </span>
      )}
    </Link>
  );
}
