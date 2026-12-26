import { z } from "zod";

export const appointmentSchema = z.object({
  patientName: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: z.string().trim().min(7).max(20),
  serviceId: z.string().min(1),
  dentistId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().trim().min(5).max(500),
  notes: z.string().trim().max(1000).optional(),
});
