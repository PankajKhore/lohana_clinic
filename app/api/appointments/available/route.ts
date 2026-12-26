import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const dentistId = request.nextUrl.searchParams.get("dentistId");
  const date = request.nextUrl.searchParams.get("date");
  if (!dentistId || !date) return NextResponse.json({ slots: [] });

  const day = new Date(`${date}T00:00:00`);
  if (Number.isNaN(day.getTime())) return NextResponse.json({ slots: [] });
  const availabilities = await prisma.dentistAvailability.findMany({
    where: { dentistId, dayOfWeek: day.getDay(), active: true },
  });
  const ranges = availabilities.length
    ? availabilities
    : [{ startTime: "09:00", endTime: "17:00" }];

  const start = new Date(`${date}T00:00:00`);
  const end = new Date(`${date}T23:59:59`);
  const appointments = await prisma.appointment.findMany({
    where: { dentistId, startAt: { gte: start, lte: end }, status: { in: ["PENDING", "CONFIRMED"] } },
    select: { startAt: true },
  });

  const booked = new Set(appointments.map((a) => a.startAt.toTimeString().slice(0, 5)));
  const slots: string[] = [];
  for (const range of ranges) {
    let [hour, minute] = range.startTime.split(":").map(Number);
    const [endHour, endMinute] = range.endTime.split(":").map(Number);
    while (hour * 60 + minute < endHour * 60 + endMinute) {
      const slot = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      if (!booked.has(slot) && day.getTime() >= Date.now() - 86400000) slots.push(slot);
      minute += 30;
      if (minute >= 60) { hour += 1; minute -= 60; }
    }
  }
  return NextResponse.json({ slots });
}
