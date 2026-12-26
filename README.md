# Lohana Dental Clinic Management System

A dental clinic platform built with Next.js App Router, PostgreSQL, and Prisma.

## Features

- Public website, dental services, dentists, reviews, and contact pages
- Public and authenticated patient appointment booking
- Role-protected admin dashboard for administrators, dentists, and receptionists
- Patient portal with personal appointment history
- Prisma models for users, patients, dentists, appointments, services, reviews, payments, email logs, settings, and audit logs
- Database-level dentist/time-slot uniqueness
- Nodemailer HTML email notifications
- HTTP-only JWT session cookies and bcrypt password hashing

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure PostgreSQL and SMTP.
3. Generate Prisma and apply migrations:
   ```bash
   npm run prisma:generate
   npx prisma migrate deploy
   npm run prisma:seed
   ```
4. Start the application:
   ```bash
   npm run dev
   ```

## Seed credentials

- Administrator: `admin@lohanaclinic.com` / `ChangeMe123!`
- Dentist: `dentist@lohanaclinic.com` / `Dentist123!`

Change these credentials after the first deployment.

## API overview

- `POST /api/auth/login` - authenticate a user
- `POST /api/auth/register` - create a patient account
- `POST /api/auth/logout` - clear the session
- `GET /api/public/options` - active services and dentists
- `GET /api/appointments/available?dentistId=&date=` - available slots
- `POST /api/appointments` - create an appointment
- `GET /api/admin/dashboard` - role-protected dashboard statistics
- `POST /api/admin/services` - create a service
- `PATCH /api/admin/services/{id}` - update/deactivate a service
- `DELETE /api/admin/services/{id}` - deactivate a service
- `PATCH /api/admin/appointments/{id}` - update/reschedule/cancel an appointment
