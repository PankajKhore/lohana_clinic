import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5).max(2000),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please sign in to submit a review" }, { status: 401 });
  if (session.role !== "PATIENT") return NextResponse.json({ error: "Only patients can submit reviews" }, { status: 403 });

  const parsed = reviewSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({
      error: "Please check your rating and review",
      issues: parsed.error.issues.map((issue) => `${issue.path.join(".") || "review"}: ${issue.message}`),
    }, { status: 400 });
  }

  const patient = await prisma.patient.upsert({
    where: { userId: session.id },
    update: {},
    create: { userId: session.id },
    select: { id: true },
  });

  const review = await prisma.review.create({
    data: {
      patientId: patient.id,
      rating: parsed.data.rating,
      title: parsed.data.title?.trim() || null,
      comment: parsed.data.comment,
      status: "PENDING",
    },
    select: { id: true, status: true },
  });

  return NextResponse.json({ reviewId: review.id, status: review.status }, { status: 201 });
}
