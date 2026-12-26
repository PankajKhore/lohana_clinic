import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookingForm } from "./booking-form";

export default async function BookPage() {
  const session = await getSession();
  const user = session
    ? await prisma.user.findUnique({
        where: { id: session.id },
        select: { name: true, email: true, phone: true },
      })
    : null;

  const initialValues = user
    ? { patientName: user.name, email: user.email, phone: user.phone ?? "" }
    : null;

  return <BookingForm initialValues={initialValues} />;
}
