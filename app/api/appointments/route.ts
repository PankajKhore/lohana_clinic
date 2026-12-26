import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { appointmentSchema } from "@/lib/validations/appointment";
import { sendEmail, appointmentEmailTemplate } from "@/lib/email";

export async function POST(request: NextRequest) {
  const parsed = appointmentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check your appointment details", issues: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const startAt = new Date(`${data.date}T${data.time}:00`);
  if (Number.isNaN(startAt.getTime()) || startAt <= new Date()) {
    return NextResponse.json({ error: "Please choose a future date and time" }, { status: 400 });
  }

  let result;
  try {
  result = await prisma.$transaction(async (tx: { dentist: { findUnique: (arg0: { where: { id: string; }; include: { user: boolean; }; }) => any; }; service: { findUnique: (arg0: { where: { id: string; }; }) => any; }; appointment: { findFirst: (arg0: { where: { dentistId: any; startAt: Date; status: { in: string[]; }; }; }) => any; create: (arg0: { data: { patientId: any; dentistId: any; serviceId: any; startAt: Date; endAt: Date; reason: string; notes: string | undefined; }; }) => any; }; user: { findUnique: (arg0: { where: { email: string; }; }) => any; create: (arg0: { data: { email: string; name: string; phone: string; passwordHash: string; role: string; patient: { create: {}; }; }; }) => any; }; patient: { upsert: (arg0: { where: { userId: any; }; update: {}; create: { userId: any; }; }) => any; }; }) => {
    const dentist = await tx.dentist.findUnique({ where: { id: data.dentistId }, include: { user: true } });
    const service = await tx.service.findUnique({ where: { id: data.serviceId } });
    if (!dentist || !dentist.active || !service || !service.active) throw new Error("UNAVAILABLE");

    const endAt = new Date(startAt.getTime() + service.duration * 60000);
    const conflict = await tx.appointment.findFirst({
      where: { dentistId: dentist.id, startAt, status: { in: ["PENDING", "CONFIRMED"] } },
    });
    if (conflict) throw new Error("DOUBLE_BOOKING");

    let user = await tx.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user) {
      user = await tx.user.create({
        data: {
          email: data.email.toLowerCase(),
          name: data.patientName,
          phone: data.phone,
          passwordHash: await bcrypt.hash(Math.random().toString(36).slice(2) + "A1!", 12),
          role: "PATIENT",
          patient: { create: {} },
        },
      });
    }
    const patient = await tx.patient.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });
    const appointment = await tx.appointment.create({
      data: { patientId: patient.id, dentistId: dentist.id, serviceId: service.id, startAt, endAt, reason: data.reason, notes: data.notes },
    });
    return { appointment, dentistName: dentist.user.name, serviceName: service.name };
  });
  } catch (error) {
    if (error instanceof Error && error.message === "DOUBLE_BOOKING") {
      return NextResponse.json({ error: "This time slot is no longer available" }, { status: 409 });
    }
    return NextResponse.json({ error: "The dentist or service is unavailable" }, { status: 400 });
  }

  const details = {
    Patient: data.patientName,
    Service: result.serviceName,
    Dentist: result.dentistName,
    Date: startAt.toLocaleDateString(),
    Time: startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
  const html = appointmentEmailTemplate("Your appointment request is received", details);
  try {
    await sendEmail({ to: data.email, subject: "Appointment request received - Dr. Lohana Dental Care", html });
  } catch (error) {
    await prisma.emailNotification.create({
      data: { recipientEmail: data.email, subject: "Appointment request received", body: html, status: "FAILED", error: String(error), appointmentId: result.appointment.id },
    });
  }

  return NextResponse.json({ ok: true, appointmentId: result.appointment.id });
}
