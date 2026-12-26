import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminPatientCreateSchema } from "@/lib/validations/admin-management";

function parseBirthDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = adminPatientCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the patient details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dateOfBirth = parseBirthDate(parsed.data.dateOfBirth);
  if (dateOfBirth === undefined) {
    return NextResponse.json({ error: "Enter a valid date of birth" }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  try {
    const patient = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name: parsed.data.name,
          phone: parsed.data.phone || null,
          role: "PATIENT",
        },
      });
      const created = await tx.patient.create({
        data: {
          userId: user.id,
          dateOfBirth,
          address: parsed.data.address || null,
          medicalNotes: parsed.data.medicalNotes || null,
        },
      });
      await tx.auditLog.create({
        data: { actorId: session.id, action: "CREATE", entity: "Patient", entityId: created.id },
      });
      return created;
    });

    return NextResponse.json({ id: patient.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    throw error;
  }
}
