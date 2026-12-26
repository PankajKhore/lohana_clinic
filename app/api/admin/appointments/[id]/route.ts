import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { appointmentEmailTemplate, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { adminAppointmentUpdateSchema } from "@/lib/validations/admin-management";

const appointmentStaffRoles = ["ADMIN", "DENTIST", "RECEPTIONIST"];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !appointmentStaffRoles.includes(session.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = adminAppointmentUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the appointment details", issues: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const requestedStartAt = data.startAt ? new Date(data.startAt) : undefined;
  if (requestedStartAt && requestedStartAt <= new Date()) {
    return NextResponse.json({ error: "Please choose a future date and time" }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findUnique({
        where: { id },
        include: {
          patient: { include: { user: true } },
          dentist: { include: { user: true } },
          service: true,
        },
      });
      if (!existing) throw new Error("ADMIN_APPOINTMENT_NOT_FOUND");

      const dentistId = data.dentistId ?? existing.dentistId;
      const serviceId = data.serviceId ?? existing.serviceId;
      const startAt = requestedStartAt ?? existing.startAt;
      const schedulingChanged = Boolean(data.dentistId || data.serviceId || requestedStartAt);

      let dentistName = existing.dentist.user.name;
      let serviceName = existing.service.name;
      let duration = existing.service.duration;
      if (schedulingChanged) {
        const [dentist, service] = await Promise.all([
          tx.dentist.findUnique({ where: { id: dentistId }, include: { user: true } }),
          tx.service.findUnique({ where: { id: serviceId } }),
        ]);
        if (!dentist?.active || !dentist.user.active || !service?.active) {
          throw new Error("ADMIN_APPOINTMENT_REFERENCE_UNAVAILABLE");
        }
        dentistName = dentist.user.name;
        serviceName = service.name;
        duration = service.duration;

        if (dentistId !== existing.dentistId || startAt.getTime() !== existing.startAt.getTime()) {
          const conflict = await tx.appointment.findFirst({
            where: { id: { not: id }, dentistId, startAt },
            select: { id: true },
          });
          if (conflict) throw new Error("ADMIN_APPOINTMENT_SLOT_TAKEN");
        }
      }

      const statusChanged = data.status !== undefined && data.status !== existing.status;
      const updated = await tx.appointment.update({
        where: { id },
        data: {
          dentistId: data.dentistId,
          serviceId: data.serviceId,
          startAt: requestedStartAt,
          endAt: schedulingChanged ? new Date(startAt.getTime() + duration * 60_000) : undefined,
          reason: data.reason,
          notes: data.notes === undefined ? undefined : data.notes || null,
          status: data.status,
          rejectionReason: data.rejectionReason === undefined ? undefined : data.rejectionReason || null,
          cancelledAt: statusChanged ? (data.status === "CANCELLED" ? new Date() : null) : undefined,
        },
        include: {
          patient: { include: { user: true } },
          dentist: { include: { user: true } },
          service: true,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: session.id,
          action: "UPDATE",
          entity: "Appointment",
          entityId: id,
          metadata: { status: updated.status },
        },
      });
      return { appointment: updated, statusChanged, dentistName, serviceName };
    });

    if (result.statusChanged && data.status) {
      const { appointment } = result;
      const html = appointmentEmailTemplate(`Appointment ${data.status.toLowerCase()}`, {
        Patient: appointment.patient.user.name,
        Service: result.serviceName,
        Dentist: result.dentistName,
        Date: appointment.startAt.toLocaleDateString(),
        Time: appointment.startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      try {
        await sendEmail({
          to: appointment.patient.user.email,
          subject: `Appointment ${data.status.toLowerCase()} - Dr. Lohana Dental Care`,
          html,
        });
      } catch (error) {
        await prisma.emailNotification.create({
          data: {
            recipientEmail: appointment.patient.user.email,
            recipientName: appointment.patient.user.name,
            subject: `Appointment ${data.status}`,
            body: html,
            status: "FAILED",
            error: String(error),
            appointmentId: id,
            actorId: session.id,
          },
        });
      }
    }

    return NextResponse.json(result.appointment);
  } catch (error) {
    if (error instanceof Error && error.message === "ADMIN_APPOINTMENT_NOT_FOUND") {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "ADMIN_APPOINTMENT_REFERENCE_UNAVAILABLE") {
      return NextResponse.json({ error: "Choose an active dentist and service" }, { status: 400 });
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
