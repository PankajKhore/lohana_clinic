import "server-only";
import nodemailer from "nodemailer";

export async function sendEmail(options: { to: string; subject: string; html: string }) {
  if (!process.env.SMTP_HOST) {
    return { sent: false, error: "SMTP_HOST is not configured" };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? "Lohana Dental Clinic <no-reply@lohana-clinic.local>",
    ...options,
  });
  return { sent: true, error: null };
}

export function appointmentEmailTemplate(title: string, details: Record<string, string>) {
  const rows = Object.entries(details)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;color:#64748b">${label}</td><td style="padding:8px 12px;font-weight:600;color:#0f172a">${value}</td></tr>`
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px">
  <table width="600" style="max-width:600px;background:white;border-radius:16px;overflow:hidden">
  <tr><td style="background:#087f8c;padding:24px 32px;color:white"><strong style="font-size:20px">Lohana Dental Clinic</strong></td></tr>
  <tr><td style="padding:32px"><h1 style="font-size:22px;color:#0f172a">${title}</h1>
  <table width="100%" style="border-collapse:collapse;background:#f8fafc;border-radius:8px">${rows}</table>
  <p style="color:#64748b;font-size:14px;margin-top:24px">For questions, contact our clinic at ${process.env.CLINIC_PHONE ?? "+1 (555) 000-0000"}.</p></td></tr>
  </table></td></tr></table></body></html>`;
}
