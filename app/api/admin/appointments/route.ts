import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { appointmentEmailTemplate, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { adminAppointmentSchema } from "@/lib/validations/admin-management";

const appointmentStaffRoles = ["ADMIN", "DENTIST", "RECEPTIONIST"];

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || !appointmentStaffRoles.includes(session.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = adminAppointmentSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the appointment details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const startAt = new Date(data.startAt);
  if (startAt <= new Date()) {
    return NextResponse.json({ error: "Please choose a future date and time" }, { status: 400 });
  }

  try {
    const appointment = await prisma.$transaction(async (tx) => {
      const [patient, dentist, service] = await Promise.all([
        tx.patient.findUnique({ where: { id: data.patientId }, include: { user: true } }),
        tx.dentist.findUnique({ where: { id: data.dentistId }, include: { user: true } }),
        tx.service.findUnique({ where: { id: data.serviceId } }),
      ]);

      if (!patient?.user.active || !dentist?.active || !dentist.user.active || !service?.active) {
        throw new Error("ADMIN_APPOINTMENT_REFERENCE_UNAVAILABLE");
      }

      const conflict = await tx.appointment.findFirst({
        where: { dentistId: dentist.id, startAt },
        select: { id: true },
      });
      if (conflict) throw new Error("ADMIN_APPOINTMENT_SLOT_TAKEN");

      const created = await tx.appointment.create({
        data: {
          patientId: patient.id,
          dentistId: dentist.id,
          serviceId: service.id,
          startAt,
          endAt: new Date(startAt.getTime() + service.duration * 60_000),
          reason: data.reason,
          notes: data.notes || null,
          status: data.status ?? "PENDING",
          rejectionReason: data.rejectionReason || null,
          cancelledAt: data.status === "CANCELLED" ? new Date() : null,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: session.id,
          action: "CREATE",
          entity: "Appointment",
          entityId: created.id,
          metadata: { status: created.status },
        },
      });
      return { ...created, patientName: patient.user.name, patientEmail: patient.user.email, dentistName: dentist.user.name, serviceName: service.name };
    });

    const html = appointmentEmailTemplate(`Appointment ${appointment.status.toLowerCase()}`, {
      Patient: appointment.patientName,
      Service: appointment.serviceName,
      Dentist: appointment.dentistName,
      Date: appointment.startAt.toLocaleDateString(),
      Time: appointment.startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    try {
      await sendEmail({
        to: appointment.patientEmail,
        subject: `Appointment ${appointment.status.toLowerCase()} - Dr. Lohana Dental Care`,
        html,
      });
    } catch (error) {
      await prisma.emailNotification.create({
        data: {
          recipientEmail: appointment.patientEmail,
          recipientName: appointment.patientName,
          subject: `Appointment ${appointment.status}`,
          body: html,
          status: "FAILED",
          error: String(error),
          appointmentId: appointment.id,
          actorId: session.id,
        },
      });
    }

    return NextResponse.json({ id: appointment.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "ADMIN_APPOINTMENT_REFERENCE_UNAVAILABLE") {
      return NextResponse.json({ error: "Choose an active patient, dentist, and service" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "ADMIN_APPOINTMENT_SLOT_TAKEN") {
      return NextResponse.json({ error: "That dentist already has an appointment at this time" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That dentist already has an appointment at this time" }, { status: 409 });
    }
    throw error;
  }
}
