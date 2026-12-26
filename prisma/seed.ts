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
      clinicName: "Dr. Lohana Dental Care",
      phone: "9669505588",
      email: null,
      address: "Near Rajput Hostel, Harda",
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
      name: "Dr. Mayank Lohana",
      passwordHash: dentistPassword,
      role: Role.DENTIST,
      phone: "9669505588",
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
    ["Teeth Whitening", "Safe, professional teeth whitening for a brighter smile.", 0, "Cosmetic"],
    ["Cosmetic Procedures", "Personalized cosmetic treatments for a confident smile.", 0, "Cosmetic"],
    ["Dental Implants", "Natural-looking and durable tooth replacement.", 0, "Restorative"],
    ["Extractions", "Safe and comfortable tooth removal.", 0, "Surgical"],
    ["Fillings and Sealants", "Protect and restore teeth affected by decay.", 0, "Restorative"],
    ["Oral Surgery", "Careful surgical treatment planned for your needs.", 0, "Surgical"],
    ["Root Canals", "Gentle treatment to preserve infected or damaged teeth.", 0, "Restorative"],
    ["Teeth Cleaning", "Professional plaque and tartar removal.", 0, "Preventive"],
    ["X-ray", "Detailed dental imaging for accurate diagnosis.", 0, "Diagnostic"],
  ] as const;
  for (const [name, description, price, category] of services) {
    await prisma.service.upsert({
      where: { name },
      update: { description, price, duration: 60, category, active: true },
      create: { name, description, price, duration: 60, category, active: true },
    });
  }
  await prisma.service.updateMany({
    where: { name: { notIn: services.map(([name]) => name) } },
    data: { active: false },
  });

  console.log(`Seeded administrator: ${admin.email}`);
  console.log("Dentist login: dentist@lohanaclinic.com / Dentist123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
