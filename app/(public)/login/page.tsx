"use client";

import { useState } from "react";
import { Brand } from "@/components/brand";

export default function LoginPage() {
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error); return; }
    window.location.href = data.redirect;
  }
  return (
    <main className="grid min-h-[680px] place-items-center bg-[#edf7f8] px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <Brand /><h1 className="mt-8 text-2xl font-bold">Welcome back</h1><p className="mt-1 text-sm text-slate-500">Sign in to manage your appointments.</p>
        {error && <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <label className="mt-6 block text-sm font-bold">Email<input required type="email" name="email" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
        <label className="mt-4 block text-sm font-bold">Password<input required type="password" name="password" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" /></label>
        <button className="mt-6 w-full rounded-lg bg-[#087f8c] py-3.5 font-bold text-white">Sign in</button>
      </form>
    </main>
  );
}
