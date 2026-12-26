import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminDentistCreateSchema } from "@/lib/validations/admin-management";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = adminDentistCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the dentist details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  try {
    const dentist = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name: parsed.data.name,
          phone: parsed.data.phone || null,
          role: "DENTIST",
        },
      });
      const created = await tx.dentist.create({
        data: {
          userId: user.id,
          specialization: parsed.data.specialization,
          experience: parsed.data.experience,
          bio: parsed.data.bio || null,
          imageUrl: parsed.data.imageUrl || null,
        },
      });
      await tx.auditLog.create({
        data: { actorId: session.id, action: "CREATE", entity: "Dentist", entityId: created.id },
      });
      return created;
    });

    return NextResponse.json({ id: dentist.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    throw error;
  }
}
