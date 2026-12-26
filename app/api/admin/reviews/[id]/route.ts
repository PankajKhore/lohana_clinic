import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusSchema = z.enum(["APPROVED", "REJECTED", "HIDDEN"]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const parsed = statusSchema.safeParse((await request.json()).status);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a valid review status" }, { status: 400 });
  }

  const { id } = await params;
  const existing = await prisma.review.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: "Review not found" }, { status: 404 });

  const review = await prisma.review.update({
    where: { id },
    data: { status: parsed.data },
    select: { status: true },
  });
  return NextResponse.json({ status: review.status });
}
