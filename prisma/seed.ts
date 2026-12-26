import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD ?? "ChangeMe123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL ?? "admin@lohanaclinic.com" },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL ?? "admin@lohanaclinic.com",
      name: "Clinic Administrator",
      passwordHash: password,
      role: Role.ADMIN,
    },
  });

  await prisma.clinicSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      clinicName: "Lohana Dental Clinic",
      phone: "+1 (555) 000-0000",
      email: "hello@lohanaclinic.com",
      address: "284 Dental Avenue, Wellness District",
      workingHours: "Mon-Fri: 8:00 AM - 6:00 PM",
      slotDuration: 30,
    },
  });

  const dentistPassword = await bcrypt.hash("Dentist123!", 12);
  const dentistUser = await prisma.user.upsert({
    where: { email: "dentist@lohanaclinic.com" },
    update: {},
    create: {
      email: "dentist@lohanaclinic.com",
      name: "Dr. Maya Lohana",
      passwordHash: dentistPassword,
      role: Role.DENTIST,
      phone: "+1 (555) 101-2020",
    },
  });
  await prisma.dentist.upsert({
    where: { userId: dentistUser.id },
    update: {},
    create: {
      userId: dentistUser.id,
      specialization: "General & Cosmetic Dentistry",
      experience: 12,
      bio: "A patient-first dentist specializing in restorative and cosmetic care.",
    },
  });

  const services = [
    ["Dental Checkup", "Comprehensive oral examination and preventive care.", 85, "Preventive"],
    ["Teeth Cleaning", "Professional plaque and tartar removal.", 120, "Preventive"],
    ["Teeth Whitening", "Safe in-clinic brightening for a confident smile.", 299, "Cosmetic"],
    ["Dental Implants", "Durable, natural-looking tooth replacement.", 1800, "Restorative"],
    ["Root Canal Treatment", "Gentle treatment to save infected teeth.", 650, "Restorative"],
    ["Braces Treatment", "Modern orthodontic care for straighter teeth.", 2200, "Orthodontics"],
  ] as const;
  for (const [name, description, price, category] of services) {
    await prisma.service.upsert({
      where: { name },
      update: {},
      create: { name, description, price, duration: 60, category, active: true },
    });
  }

  console.log(`Seeded administrator: ${admin.email}`);
  console.log("Dentist login: dentist@lohanaclinic.com / Dentist123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
