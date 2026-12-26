"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold">Rate your experience</h2>
      <p className="mt-1 text-sm text-slate-500">Your review helps other patients choose their care.</p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}
      <form onSubmit={submit} className="mt-5 grid gap-4">
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">Your rating</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="cursor-pointer rounded-md p-1 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#087f8c]">
                <input
                  className="sr-only"
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  required
                />
                <Star
                  aria-hidden="true"
                  size={28}
                  className={value <= rating ? "text-amber-400" : "text-slate-300"}
                  fill={value <= rating ? "currentColor" : "none"}
                />
                <span className="sr-only">{value} {value === 1 ? "star" : "stars"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm font-semibold text-slate-700">
          Review title <span className="font-normal text-slate-400">(optional)</span>
          <input name="title" maxLength={120} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-[#087f8c]" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Your review
          <textarea required minLength={5} maxLength={2000} name="comment" rows={4} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-[#087f8c]" />
        </label>
        <button disabled={loading || rating === 0} className="liquid-button w-fit px-5 py-3 font-bold text-white disabled:opacity-60">
          {loading ? "Submitting..." : "Submit review"}
        </button>
      </form>
    </section>
  );
}
