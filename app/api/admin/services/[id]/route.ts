import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const serviceUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(2000).optional(),
  price: z.number().positive().optional(),
  duration: z.number().int().positive().max(480).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  imageUrl: z.string().trim().url().or(z.literal("")).optional(),
  active: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = serviceUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the service details", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const service = await prisma.$transaction(async (tx) => {
      const updated = await tx.service.update({
        where: { id },
        data: {
          ...parsed.data,
          imageUrl: parsed.data.imageUrl === undefined ? undefined : parsed.data.imageUrl || null,
        },
      });
      await tx.auditLog.create({ data: { actorId: session.id, action: "UPDATE", entity: "Service", entityId: id } });
      return updated;
    });
    return NextResponse.json(service);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "A service with this name already exists" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    throw error;
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({error:"Unauthorized"}, {status:401});
  const { id } = await params;
  await prisma.service.update({where:{id},data:{active:false}});
  await prisma.auditLog.create({data:{actorId:session.id,action:"DEACTIVATE",entity:"Service",entityId:id}});
  return NextResponse.json({ok:true});
}
