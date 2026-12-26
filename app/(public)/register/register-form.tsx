"use client";

import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { PasswordInput } from "@/components/password-input";
import { getApiErrorMessage } from "@/lib/api-error";

export function RegisterForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      if (!response.ok) {
        setError(await getApiErrorMessage(response));
        return;
      }

      const data: unknown = await response.json();
      if (typeof data !== "object" || data === null || !("redirect" in data) || typeof data.redirect !== "string") {
        setError("The server returned an invalid registration response. Please try again.");
        return;
      }
      window.location.href = data.redirect;
    } catch {
      setError("Unable to create your account right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[680px] place-items-center bg-[#edf7f8] px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Brand />
        <h1 className="mt-8 text-2xl font-bold">Create patient account</h1>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="mt-6 grid gap-4">
          <label className="text-sm font-bold">Full name<input required name="name" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal" /></label>
          <label className="text-sm font-bold">Email<input required type="email" name="email" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal" /></label>
          <label className="text-sm font-bold">Phone<input required name="phone" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal" /></label>
          <div>
            <label htmlFor="register-password" className="text-sm font-bold">Password</label>
            <PasswordInput id="register-password" required minLength={8} name="password" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal" />
          </div>
          <button disabled={loading} className="liquid-button py-3.5 font-bold text-white disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
        </div>
        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#087f8c] hover:underline">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
