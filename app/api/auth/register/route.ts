import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

const schema = z.object({
  name:z.string().trim().min(2),
  email:z.email(),
  phone:z.string().trim().min(7),
  password:z.string().min(8),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({
      error: "Please check the registration details",
      issues: parsed.error.issues.map((issue) => `${issue.path.join(".") || "form"}: ${issue.message}`),
    }, { status: 400 });
  }
  const email = parsed.data.email.toLowerCase();
  if (await prisma.user.findUnique({where:{email}})) return NextResponse.json({error:"An account already exists for this email"}, {status:409});
  const passwordHash = await bcrypt.hash(parsed.data.password,12);
  const user = await prisma.user.create({
    data:{name:parsed.data.name,email,phone:parsed.data.phone,passwordHash,role:"PATIENT",patient:{create:{}}},
  });
  await createSession({id:user.id,email:user.email,name:user.name,role:"PATIENT"});
  return NextResponse.json({redirect:"/patient"});
}
