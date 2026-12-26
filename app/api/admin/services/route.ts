import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const serviceSchema = z.object({
  name:z.string().min(2),
  description:z.string().min(5),
  price:z.number().positive(),
  duration:z.number().int().positive(),
  category:z.string().min(2),
  imageUrl:z.string().optional(),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({error:"Unauthorized"}, {status:401});
  const parsed = serviceSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({error:"Invalid service details"}, {status:400});
  const service = await prisma.service.create({ data:{...parsed.data, price: parsed.data.price} });
  await prisma.auditLog.create({ data:{actorId:session.id,action:"CREATE",entity:"Service",entityId:service.id}});
  return NextResponse.json(service);
}
