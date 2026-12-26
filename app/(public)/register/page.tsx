"use client";

import { useState } from "react";
import { Brand } from "@/components/brand";

export default function RegisterPage() {
  const [error,setError]=useState("");
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const response=await fetch("/api/auth/register",{method:"POST",headers:{ "Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(form.entries()))});
    const data=await response.json();
    if(!response.ok){setError(data.error);return;}
    window.location.href=data.redirect;
  }
  return <main className="grid min-h-[680px] place-items-center bg-[#edf7f8] px-5 py-12"><form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl"><Brand/><h1 className="mt-8 text-2xl font-bold">Create patient account</h1>{error&&<p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}<div className="mt-6 grid gap-4"><label className="text-sm font-bold">Full name<input required name="name" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal"/></label><label className="text-sm font-bold">Email<input required type="email" name="email" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal"/></label><label className="text-sm font-bold">Phone<input required name="phone" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal"/></label><label className="text-sm font-bold">Password<input required type="password" minLength={8} name="password" className="mt-2 w-full rounded-[18px_18px_18px_30px] border px-3 py-3 font-normal"/></label><button className="liquid-button py-3.5 font-bold text-white">Create account</button></div></form></main>;
}
