"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function DashboardChart({ data }: { data: { label: string; appointments: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs><linearGradient id="appointments" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#087f8c" stopOpacity={0.25}/><stop offset="95%" stopColor="#087f8c" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill:"#94a3b8", fontSize:12 }}/>
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill:"#94a3b8", fontSize:12 }}/>
          <Tooltip />
          <Area type="monotone" dataKey="appointments" stroke="#087f8c" strokeWidth={3} fill="url(#appointments)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
