import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminPatientUpdateSchema } from "@/lib/validations/admin-management";

function parseBirthDate(value: string | undefined) {
  if (value === undefined || value === "") return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = adminPatientUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the patient details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dateOfBirth = parseBirthDate(parsed.data.dateOfBirth);
  if (dateOfBirth === undefined) {
    return NextResponse.json({ error: "Enter a valid date of birth" }, { status: 400 });
  }

  const patient = await prisma.patient.findUnique({ where: { id }, select: { userId: true } });
  if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

  const email = parsed.data.email?.trim().toLowerCase();
  if (email) {
    const duplicate = await prisma.user.findFirst({
      where: { email, id: { not: patient.userId } },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  try {
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const userData = {
        name: parsed.data.name,
        email,
        phone: parsed.data.phone === undefined ? undefined : parsed.data.phone || null,
        active: parsed.data.active,
      };
      if (Object.values(userData).some((value) => value !== undefined)) {
        await tx.user.update({ where: { id: patient.userId }, data: userData });
      }

      const patientData = {
        dateOfBirth: parsed.data.dateOfBirth === undefined ? undefined : dateOfBirth,
        address: parsed.data.address === undefined ? undefined : parsed.data.address || null,
        medicalNotes: parsed.data.medicalNotes === undefined ? undefined : parsed.data.medicalNotes || null,
      };
      if (Object.values(patientData).some((value) => value !== undefined)) {
        await tx.patient.update({ where: { id }, data: patientData });
      }
      await tx.auditLog.create({ data: { actorId: session.id, action: "UPDATE", entity: "Patient", entityId: id } });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    if (error instanceof Error && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }
    throw error;
  }
}
