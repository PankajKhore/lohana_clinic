"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, EyeOff, X } from "lucide-react";

type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
type ModerationStatus = Exclude<ReviewStatus, "PENDING">;

const actions: Record<ReviewStatus, { status: ModerationStatus; label: string; icon: typeof Check; style: string }[]> = {
  PENDING: [
    { status: "APPROVED", label: "Approve", icon: Check, style: "bg-emerald-600 text-white hover:bg-emerald-700" },
    { status: "REJECTED", label: "Reject", icon: X, style: "border border-red-200 bg-white text-red-700 hover:bg-red-50" },
  ],
  APPROVED: [
    { status: "HIDDEN", label: "Hide", icon: EyeOff, style: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" },
  ],
  REJECTED: [
    { status: "APPROVED", label: "Approve", icon: Check, style: "bg-emerald-600 text-white hover:bg-emerald-700" },
  ],
  HIDDEN: [
    { status: "APPROVED", label: "Publish", icon: Check, style: "bg-emerald-600 text-white hover:bg-emerald-700" },
  ],
};

export function ReviewModerationActions({
  reviewId,
  status: initialStatus,
}: {
  reviewId: string;
  status: ReviewStatus;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function updateStatus(nextStatus: ModerationStatus) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error
          : `Unable to update review (server returned ${response.status}).`;
        setError(message);
        return;
      }

      setStatus(nextStatus);
      router.refresh();
    } catch {
      setError("Unable to update review. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {actions[status].map(({ status: nextStatus, label, icon: Icon, style }) => (
          <button
            key={nextStatus}
            type="button"
            disabled={loading}
            onClick={() => updateStatus(nextStatus)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-wait disabled:opacity-60 ${style}`}
          >
            <Icon size={14} />
            {loading ? "Saving..." : label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 max-w-48 text-xs text-red-700">{error}</p>}
    </div>
  );
}
