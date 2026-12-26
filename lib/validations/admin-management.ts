import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();
const optionalUrl = z.string().trim().url().or(z.literal("")).optional();

export const adminPatientCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: optionalText(20),
  password: z.string().min(8).max(200),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).optional(),
  address: optionalText(500),
  medicalNotes: optionalText(2000),
});

export const adminPatientUpdateSchema = adminPatientCreateSchema
  .omit({ password: true })
  .partial()
  .extend({ active: z.boolean().optional() })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export const adminDentistCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: optionalText(20),
  password: z.string().min(8).max(200),
  specialization: z.string().trim().min(2).max(120),
  experience: z.number().int().min(0).max(80),
  bio: optionalText(2000),
  imageUrl: optionalUrl,
});

export const adminDentistUpdateSchema = adminDentistCreateSchema
  .omit({ password: true })
  .partial()
  .extend({ active: z.boolean().optional() })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export const adminAppointmentSchema = z.object({
  patientId: z.string().min(1),
  dentistId: z.string().min(1),
  serviceId: z.string().min(1),
  startAt: z.iso.datetime(),
  reason: z.string().trim().min(5).max(500),
  notes: z.string().trim().max(1000).optional(),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED", "NO_SHOW"]).optional(),
  rejectionReason: z.string().trim().max(1000).optional(),
});

export const adminAppointmentUpdateSchema = adminAppointmentSchema
  .omit({ patientId: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export const adminSettingsSchema = z.object({
  clinicName: z.string().trim().min(2).max(120),
  logoUrl: optionalUrl,
  phone: optionalText(30),
  email: z.email().or(z.literal("")).optional(),
  address: optionalText(500),
  workingHours: optionalText(500),
  slotDuration: z.number().int().min(5).max(240),
});
