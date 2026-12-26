import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({error:"Unauthorized"}, {status:401});
  const { id } = await params;
  const body = await request.json();
  const service = await prisma.service.update({ where:{id}, data:{
    name: body.name,
    description: body.description,
    price: body.price ? body.price : undefined,
    duration: body.duration,
    category: body.category,
    active: typeof body.active === "boolean" ? body.active : undefined,
  }});
  await prisma.auditLog.create({data:{actorId:session.id,action:"UPDATE",entity:"Service",entityId:id}});
  return NextResponse.json(service);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({error:"Unauthorized"}, {status:401});
  const { id } = await params;
  await prisma.service.update({where:{id},data:{active:false}});
  await prisma.auditLog.create({data:{actorId:session.id,action:"DEACTIVATE",entity:"Service",entityId:id}});
  return NextResponse.json({ok:true});
}
