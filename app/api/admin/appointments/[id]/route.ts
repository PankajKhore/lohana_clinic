import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sendEmail, appointmentEmailTemplate } from "@/lib/email";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id:string }> }) {
  const session = await getSession();
  if (!session || !["ADMIN","DENTIST","RECEPTIONIST"].includes(session.role)) return NextResponse.json({error:"Unauthorized"}, {status:401});
  const { id } = await params;
  const body = await request.json();
  const appointment = await prisma.appointment.update({
    where:{id},
    data:{
      status: body.status,
      dentistId: body.dentistId,
      startAt: body.startAt ? new Date(body.startAt) : undefined,
      rejectionReason: body.rejectionReason,
      cancelledAt: body.status === "CANCELLED" ? new Date() : undefined,
    },
    include:{patient:{include:{user:true}},dentist:{include:{user:true}},service:true},
  });
  await prisma.auditLog.create({data:{actorId:session.id,action:"UPDATE_STATUS",entity:"Appointment",entityId:id,metadata:{status:body.status}}});
  const html = appointmentEmailTemplate(`Appointment ${body.status.toLowerCase()}`, {
    Patient: appointment.patient.user.name,
    Service: appointment.service.name,
    Dentist: appointment.dentist.user.name,
    Date: appointment.startAt.toLocaleDateString(),
    Time: appointment.startAt.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}),
  });
  try {
    await sendEmail({to:appointment.patient.user.email,subject:`Appointment ${body.status.toLowerCase()} - Dr. Lohana Dental Care`,html});
  } catch (error) {
    await prisma.emailNotification.create({data:{recipientEmail:appointment.patient.user.email,subject:`Appointment ${body.status}`,body:html,status:"FAILED",error:String(error),appointmentId:id}});
  }
  return NextResponse.json(appointment);
}
