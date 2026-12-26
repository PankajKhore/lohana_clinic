"use client";

import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { PasswordInput } from "@/components/password-input";
import { getApiErrorMessage } from "@/lib/api-error";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      if (!response.ok) {
        setError(await getApiErrorMessage(response));
        return;
      }

      const data: unknown = await response.json();
      if (typeof data !== "object" || data === null || !("redirect" in data) || typeof data.redirect !== "string") {
        setError("The server returned an invalid sign-in response. Please try again.");
        return;
      }
      window.location.href = data.redirect;
    } catch {
      setError("Unable to sign in right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[680px] place-items-center bg-[#edf7f8] px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Brand />
        <h1 className="mt-8 text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to manage your appointments.</p>
        {error && <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <label className="mt-6 block text-sm font-bold">Email<input required type="email" name="email" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
        <label htmlFor="login-password" className="mt-4 block text-sm font-bold">Password</label>
        <PasswordInput id="login-password" required name="password" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
        <button disabled={loading} className="liquid-button mt-6 w-full py-3.5 font-bold text-white disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
        <p className="mt-5 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-[#087f8c] hover:underline">Create one</Link>
        </p>
      </form>
    </main>
  );
}
