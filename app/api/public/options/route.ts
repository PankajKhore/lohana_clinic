import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [services, dentists] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, duration: true, price: true } }),
    prisma.dentist.findMany({ where: { active: true }, include: { user: { select: { name: true } } } }),
  ]);
  return NextResponse.json({ services, dentists: dentists.map((d) => ({ id: d.id, name: d.user.name, specialization: d.specialization })) });
}
