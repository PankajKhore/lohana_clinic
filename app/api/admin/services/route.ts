import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  price: z.number().positive(),
  duration: z.number().int().positive().max(480),
  category: z.string().trim().min(2).max(100),
  imageUrl: z.string().trim().url().or(z.literal("")).optional(),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = serviceSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the service details", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const service = await prisma.$transaction(async (tx) => {
      const created = await tx.service.create({
        data: { ...parsed.data, imageUrl: parsed.data.imageUrl || null },
      });
      await tx.auditLog.create({
        data: { actorId: session.id, action: "CREATE", entity: "Service", entityId: created.id },
      });
      return created;
    });
    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "A service with this name already exists" }, { status: 409 });
    }
    throw error;
  }
}
