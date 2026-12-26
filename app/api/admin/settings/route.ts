import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminSettingsSchema } from "@/lib/validations/admin-management";

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = adminSettingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the clinic settings", issues: parsed.error.flatten() }, { status: 400 });
  }

  const settings = await prisma.$transaction(async (tx) => {
    const current = await tx.clinicSettings.findFirst({ orderBy: { createdAt: "asc" } });
    const values = {
      ...parsed.data,
      logoUrl: parsed.data.logoUrl || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      workingHours: parsed.data.workingHours || null,
    };
    const updated = current
      ? await tx.clinicSettings.update({ where: { id: current.id }, data: values })
      : await tx.clinicSettings.create({ data: values });

    await tx.auditLog.create({
      data: { actorId: session.id, action: current ? "UPDATE" : "CREATE", entity: "ClinicSettings", entityId: updated.id },
    });
    return updated;
  });

  return NextResponse.json(settings);
}
