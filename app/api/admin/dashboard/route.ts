import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || !["ADMIN", "DENTIST", "RECEPTIONIST"].includes(session.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0,0,0,0);
  const todayEnd = new Date(now); todayEnd.setHours(23,59,59,999);
  const [
    totalPatients, todayAppointments, upcomingAppointments, completedAppointments,
    cancelledAppointments, totalServices, recentAppointments, recentPatients,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.appointment.count({ where: { startAt: { gte: todayStart, lte: todayEnd } } }),
    prisma.appointment.count({ where: { startAt: { gt: todayEnd }, status: { in: ["PENDING","CONFIRMED"] } } }),
    prisma.appointment.count({ where: { status: "COMPLETED" } }),
    prisma.appointment.count({ where: { status: "CANCELLED" } }),
    prisma.service.count({ where: { active: true } }),
    prisma.appointment.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { patient: { include: { user: true } }, dentist: { include: { user: true } }, service: true } }),
    prisma.patient.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { user: true } }),
  ]);
  const payments = await prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } });
  const pendingPayments = await prisma.payment.aggregate({ _sum: { amount: true }, where: { status: { in: ["PENDING","PARTIAL"] } } });

  const chartData = await Promise.all([6,5,4,3,2,1,0].reverse().map(async (offset) => {
    const date = new Date(now); date.setDate(date.getDate() - offset);
    const start = new Date(date); start.setHours(0,0,0,0);
    const end = new Date(date); end.setHours(23,59,59,999);
    return { label: date.toLocaleDateString([], { weekday:"short" }), appointments: await prisma.appointment.count({ where: { startAt: { gte:start, lte:end } } }) };
  }));

  return NextResponse.json({
    stats: { totalPatients, todayAppointments, upcomingAppointments, completedAppointments, cancelledAppointments, totalRevenue: Number(payments._sum.amount ?? 0), pendingPayments: Number(pendingPayments._sum.amount ?? 0), totalServices },
    chartData,
    recentAppointments: recentAppointments.map(a => ({ id:a.id, patient:a.patient.user.name, dentist:a.dentist.user.name, service:a.service.name, date:a.startAt, status:a.status })),
    recentPatients: recentPatients.map(p => ({ id:p.id, name:p.user.name, email:p.user.email, createdAt:p.createdAt })),
  });
}
