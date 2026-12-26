import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminDentistUpdateSchema } from "@/lib/validations/admin-management";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = adminDentistUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the dentist details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dentist = await prisma.dentist.findUnique({ where: { id }, select: { userId: true } });
  if (!dentist) return NextResponse.json({ error: "Dentist not found" }, { status: 404 });

  const email = parsed.data.email?.trim().toLowerCase();
  if (email) {
    const duplicate = await prisma.user.findFirst({
      where: { email, id: { not: dentist.userId } },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  try {
    await prisma.$transaction(async (tx) => {
      const userData = {
        name: parsed.data.name,
        email,
        phone: parsed.data.phone === undefined ? undefined : parsed.data.phone || null,
        active: parsed.data.active,
      };
      if (Object.values(userData).some((value) => value !== undefined)) {
        await tx.user.update({ where: { id: dentist.userId }, data: userData });
      }

      const dentistData = {
        specialization: parsed.data.specialization,
        experience: parsed.data.experience,
        bio: parsed.data.bio === undefined ? undefined : parsed.data.bio || null,
        imageUrl: parsed.data.imageUrl === undefined ? undefined : parsed.data.imageUrl || null,
        active: parsed.data.active,
      };
      if (Object.values(dentistData).some((value) => value !== undefined)) {
        await tx.dentist.update({ where: { id }, data: dentistData });
      }
      await tx.auditLog.create({ data: { actorId: session.id, action: "UPDATE", entity: "Dentist", entityId: id } });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Dentist not found" }, { status: 404 });
    }
    throw error;
  }
}
