CREATE TYPE "Role" AS ENUM ('ADMIN', 'DENTIST', 'RECEPTIONIST', 'PATIENT');
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW');
CREATE TYPE "EmailStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED', 'PARTIAL');
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN');

CREATE TABLE "User" (
  "id" TEXT NOT NULL, "email" TEXT NOT NULL, "passwordHash" TEXT NOT NULL, "name" TEXT NOT NULL,
  "phone" TEXT, "role" "Role" NOT NULL DEFAULT 'PATIENT', "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_active_idx" ON "User"("role","active");

CREATE TABLE "Patient" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "dateOfBirth" TIMESTAMP(3), "address" TEXT,
 "medicalNotes" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Patient_userId_key" ON "Patient"("userId");
CREATE INDEX "Patient_userId_idx" ON "Patient"("userId");
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Dentist" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "specialization" TEXT NOT NULL, "bio" TEXT,
 "imageUrl" TEXT, "experience" INTEGER NOT NULL DEFAULT 0, "active" BOOLEAN NOT NULL DEFAULT true,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Dentist_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Dentist_userId_key" ON "Dentist"("userId");
CREATE INDEX "Dentist_active_idx" ON "Dentist"("active");
ALTER TABLE "Dentist" ADD CONSTRAINT "Dentist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Service" (
 "id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL, "imageUrl" TEXT,
 "price" DECIMAL(10,2) NOT NULL, "duration" INTEGER NOT NULL, "category" TEXT NOT NULL,
 "active" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Service_name_key" ON "Service"("name");
CREATE INDEX "Service_active_category_idx" ON "Service"("active","category");

CREATE TABLE "Appointment" (
 "id" TEXT NOT NULL, "patientId" TEXT NOT NULL, "dentistId" TEXT NOT NULL, "serviceId" TEXT NOT NULL,
 "startAt" TIMESTAMP(3) NOT NULL, "endAt" TIMESTAMP(3) NOT NULL, "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING',
 "reason" TEXT, "notes" TEXT, "cancelledAt" TIMESTAMP(3), "rejectionReason" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Appointment_dentistId_startAt_key" ON "Appointment"("dentistId","startAt");
CREATE INDEX "Appointment_patientId_startAt_idx" ON "Appointment"("patientId","startAt");
CREATE INDEX "Appointment_dentistId_status_startAt_idx" ON "Appointment"("dentistId","status","startAt");
CREATE INDEX "Appointment_status_startAt_idx" ON "Appointment"("status","startAt");
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_dentistId_fkey" FOREIGN KEY ("dentistId") REFERENCES "Dentist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "DentistAvailability" (
 "id" TEXT NOT NULL, "dentistId" TEXT NOT NULL, "dayOfWeek" INTEGER NOT NULL, "startTime" TEXT NOT NULL,
 "endTime" TEXT NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true,
 CONSTRAINT "DentistAvailability_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DentistAvailability_dentistId_dayOfWeek_startTime_key" ON "DentistAvailability"("dentistId","dayOfWeek","startTime");
CREATE INDEX "DentistAvailability_dentistId_dayOfWeek_active_idx" ON "DentistAvailability"("dentistId","dayOfWeek","active");
ALTER TABLE "DentistAvailability" ADD CONSTRAINT "DentistAvailability_dentistId_fkey" FOREIGN KEY ("dentistId") REFERENCES "Dentist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Review" (
 "id" TEXT NOT NULL, "patientId" TEXT NOT NULL, "rating" INTEGER NOT NULL, "title" TEXT, "comment" TEXT NOT NULL,
 "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Review_status_rating_idx" ON "Review"("status","rating");
CREATE INDEX "Review_patientId_idx" ON "Review"("patientId");
ALTER TABLE "Review" ADD CONSTRAINT "Review_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "EmailNotification" (
 "id" TEXT NOT NULL, "recipientEmail" TEXT NOT NULL, "recipientName" TEXT, "subject" TEXT NOT NULL, "body" TEXT NOT NULL,
 "status" "EmailStatus" NOT NULL DEFAULT 'PENDING', "attempts" INTEGER NOT NULL DEFAULT 0, "error" TEXT,
 "sentAt" TIMESTAMP(3), "actorId" TEXT, "appointmentId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "EmailNotification_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "EmailNotification_status_createdAt_idx" ON "EmailNotification"("status","createdAt");
CREATE INDEX "EmailNotification_appointmentId_idx" ON "EmailNotification"("appointmentId");
ALTER TABLE "EmailNotification" ADD CONSTRAINT "EmailNotification_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "EmailNotification" ADD CONSTRAINT "EmailNotification_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "Payment" (
 "id" TEXT NOT NULL, "patientId" TEXT NOT NULL, "appointmentId" TEXT, "amount" DECIMAL(10,2) NOT NULL,
 "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING', "method" TEXT, "paidAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Payment_status_createdAt_idx" ON "Payment"("status","createdAt");
CREATE INDEX "Payment_patientId_idx" ON "Payment"("patientId");
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ClinicSettings" (
 "id" TEXT NOT NULL, "clinicName" TEXT NOT NULL DEFAULT 'Lohana Dental Clinic', "logoUrl" TEXT,
 "phone" TEXT, "email" TEXT, "address" TEXT, "workingHours" TEXT, "slotDuration" INTEGER NOT NULL DEFAULT 30,
 "socialLinks" JSONB, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "ClinicSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
 "id" TEXT NOT NULL, "actorId" TEXT, "action" TEXT NOT NULL, "entity" TEXT NOT NULL, "entityId" TEXT,
 "metadata" JSONB, "ipAddress" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId","createdAt");
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity","entityId");
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
