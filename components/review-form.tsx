"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareText, Send, Star } from "lucide-react";

export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ratingLabel = ["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get("title") ?? "").trim();
    const comment = String(form.get("comment") ?? "");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title: title || undefined, comment }),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error
          : `Unable to submit review (server returned ${response.status}).`;
        setError(message);
        return;
      }

      formElement.reset();
      setRating(0);
      setSuccess("Thank you! Your review has been submitted and is awaiting approval.");
      router.refresh();
    } catch {
      setError("Unable to submit your review right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-4 border-b border-slate-100 bg-gradient-to-r from-[#edf7f8] to-white p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-[#087f8c] shadow-sm">
          <MessageSquareText size={21} />
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Rate your experience</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Tell us how your visit went and help other patients feel confident about their care.</p>
        </div>
      </div>
      <div className="p-6">
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}
        <form onSubmit={submit} className="grid gap-5">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">How would you rate your visit?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className={`relative grid size-12 cursor-pointer place-items-center rounded-xl border transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#087f8c] ${value <= rating ? "border-amber-300 bg-amber-50 text-amber-500" : "border-slate-200 bg-white text-slate-300 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-400"}`}>
                <input
                  className="sr-only"
                  type="radio"
                  name="rating"
                  value={value}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  required
                />
                <Star aria-hidden="true" size={23} fill={value <= rating ? "currentColor" : "none"} />
              </label>
            ))}
            </div>
            <p className="mt-2 min-h-5 text-sm font-medium text-amber-700">
              {rating ? `${rating} out of 5 · ${ratingLabel}` : "Select a star rating"}
            </p>
          </fieldset>
          <label className="text-sm font-semibold text-slate-800">
            Review title <span className="font-normal text-slate-400">(optional)</span>
            <input name="title" maxLength={120} placeholder="Give your review a short title" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#087f8c] focus:ring-2 focus:ring-[#087f8c]/15" />
          </label>
          <label className="text-sm font-semibold text-slate-800">
            Your review
            <textarea required minLength={5} maxLength={2000} name="comment" rows={4} placeholder="What went well during your visit?" className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#087f8c] focus:ring-2 focus:ring-[#087f8c]/15" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">Your review will be published after approval.</p>
            <button disabled={loading || rating === 0} className="liquid-button inline-flex items-center gap-2 px-5 py-3 font-bold text-white disabled:opacity-60">
              <Send aria-hidden="true" size={16} />
              {loading ? "Submitting..." : "Submit review"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
