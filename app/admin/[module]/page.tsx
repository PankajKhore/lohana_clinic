import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Star } from "lucide-react";
import { ReviewModerationActions } from "@/components/review-moderation-actions";
import { AdminManagement, type AdminModule, type AdminOption, type AdminRecord } from "@/components/admin-management";

const titles: Record<string, string> = {
  patients: "Patients",
  appointments: "Appointments",
  services: "Dental services",
  dentists: "Dentists",
  reviews: "Patient reviews",
  emails: "Email notifications",
  settings: "Clinic settings",
};

export default async function ManagementPage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!titles[module]) notFound();

  if (module === "reviews") {
    const [reviews, session] = await Promise.all([
      prisma.review.findMany({
        take: 100,
        orderBy: { createdAt: "desc" },
        include: { patient: { include: { user: { select: { name: true, email: true } } } } },
      }),
      getSession(),
    ]);
    const pendingCount = reviews.filter((review) => review.status === "PENDING").length;
    const publishedCount = reviews.filter((review) => review.status === "APPROVED").length;

    return (
      <main className="p-5 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#087f8c]">Moderation</p>
            <h2 className="mt-1 text-2xl font-bold">Patient reviews</h2>
            <p className="mt-1 text-sm text-slate-500">Approve reviews to publish them on the public reviews page.</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">Pending</p>
              <p className="mt-1 text-lg font-bold text-amber-600">{pendingCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">Published</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{publishedCount}</p>
            </div>
          </div>
        </div>

        {reviews.length ? (
          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            {reviews.map((review) => {
              const statusLabel = review.status === "PENDING"
                ? "Pending approval"
                : review.status === "APPROVED"
                  ? "Published"
                  : review.status.toLowerCase();
              const statusStyle = review.status === "APPROVED"
                ? "bg-emerald-50 text-emerald-700"
                : review.status === "PENDING"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600";

              return (
                <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star key={index} size={17} fill={index < review.rating ? "currentColor" : "none"} />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{review.rating}/5</span>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle}`}>{statusLabel}</span>
                  </div>
                  {review.title && <h3 className="mt-4 text-lg font-bold text-slate-900">{review.title}</h3>}
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{review.comment}</p>
                  <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{review.patient.user.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{review.patient.user.email}</p>
                      <p className="mt-1 text-xs text-slate-400">{review.createdAt.toLocaleDateString()}</p>
                    </div>
                    {session?.role === "ADMIN" && (
                      <ReviewModerationActions reviewId={review.id} status={review.status} />
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Star className="mx-auto text-slate-300" size={28} />
            <p className="mt-3 font-semibold text-slate-700">No reviews yet</p>
            <p className="mt-1 text-sm text-slate-500">Patient submissions will appear here for moderation.</p>
          </div>
        )}
      </main>
    );
  }

  const session = await getSession();
  const records: AdminRecord[] = [];
  const options: { patients: AdminOption[]; dentists: AdminOption[]; services: AdminOption[] } = {
    patients: [],
    dentists: [],
    services: [],
  };

  if (module === "patients") {
    const items = await prisma.patient.findMany({ take: 100, orderBy: { createdAt: "desc" }, include: { user: true } });
    records.push(...items.map((item): AdminRecord => ({
      id: item.id,
      primary: item.user.name,
      secondary: item.user.email,
      meta: item.user.phone ?? "No phone",
      status: item.user.active ? "Active" : "Inactive",
      values: {
        name: item.user.name,
        email: item.user.email,
        phone: item.user.phone ?? "",
        dateOfBirth: item.dateOfBirth?.toISOString().slice(0, 10) ?? "",
        address: item.address ?? "",
        medicalNotes: item.medicalNotes ?? "",
        active: item.user.active,
      },
      details: [
        { label: "Name", value: item.user.name },
        { label: "Email", value: item.user.email },
        { label: "Phone", value: item.user.phone ?? "" },
        { label: "Date of birth", value: item.dateOfBirth?.toLocaleDateString() ?? "" },
        { label: "Address", value: item.address ?? "" },
        { label: "Medical notes", value: item.medicalNotes ?? "" },
        { label: "Account status", value: item.user.active ? "Active" : "Inactive" },
        { label: "Patient since", value: item.createdAt.toLocaleDateString() },
      ],
    })));
  } else if (module === "appointments") {
    const [items, patients, dentists, services] = await Promise.all([
      prisma.appointment.findMany({
        take: 100,
        orderBy: { startAt: "desc" },
        include: { patient: { include: { user: true } }, dentist: { include: { user: true } }, service: true },
      }),
      prisma.patient.findMany({ where: { user: { active: true } }, orderBy: { user: { name: "asc" } }, include: { user: true } }),
      prisma.dentist.findMany({ orderBy: { user: { name: "asc" } }, include: { user: true } }),
      prisma.service.findMany({ orderBy: { name: "asc" } }),
    ]);
    options.patients = patients.map((patient) => ({ id: patient.id, label: `${patient.user.name} · ${patient.user.email}` }));
    options.dentists = dentists.map((dentist) => ({
      id: dentist.id,
      label: `${dentist.user.name}${dentist.active && dentist.user.active ? "" : " (inactive)"}`,
      disabled: !dentist.active || !dentist.user.active,
    }));
    options.services = services.map((service) => ({
      id: service.id,
      label: `${service.name}${service.active ? "" : " (inactive)"}`,
      disabled: !service.active,
    }));
    records.push(...items.map((item): AdminRecord => ({
      id: item.id,
      primary: item.patient.user.name,
      secondary: `${item.service.name} · ${item.dentist.user.name}`,
      meta: item.startAt.toLocaleString(),
      status: item.status.replace("_", " "),
      values: {
        patientId: item.patientId,
        dentistId: item.dentistId,
        serviceId: item.serviceId,
        startAt: item.startAt.toISOString(),
        reason: item.reason ?? "",
        notes: item.notes ?? "",
        status: item.status,
        rejectionReason: item.rejectionReason ?? "",
      },
      details: [
        { label: "Patient", value: item.patient.user.name },
        { label: "Patient email", value: item.patient.user.email },
        { label: "Patient phone", value: item.patient.user.phone ?? "" },
        { label: "Dentist", value: item.dentist.user.name },
        { label: "Service", value: item.service.name },
        { label: "Date and time", value: item.startAt.toLocaleString() },
        { label: "Status", value: item.status.replace("_", " ") },
        { label: "Reason", value: item.reason ?? "" },
        { label: "Notes", value: item.notes ?? "" },
        { label: "Rejection reason", value: item.rejectionReason ?? "" },
      ],
    })));
  } else if (module === "services") {
    const items = await prisma.service.findMany({ take: 100, orderBy: { name: "asc" } });
    records.push(...items.map((item): AdminRecord => ({
      id: item.id,
      primary: item.name,
      secondary: item.category,
      meta: `$${Number(item.price).toFixed(2)} · ${item.duration} min`,
      status: item.active ? "Active" : "Inactive",
      values: {
        name: item.name,
        description: item.description,
        price: Number(item.price),
        duration: item.duration,
        category: item.category,
        imageUrl: item.imageUrl ?? "",
        active: item.active,
      },
      details: [
        { label: "Service", value: item.name },
        { label: "Category", value: item.category },
        { label: "Description", value: item.description },
        { label: "Price", value: `$${Number(item.price).toFixed(2)}` },
        { label: "Duration", value: `${item.duration} minutes` },
        { label: "Image URL", value: item.imageUrl ?? "" },
        { label: "Status", value: item.active ? "Active" : "Inactive" },
      ],
    })));
  } else if (module === "dentists") {
    const items = await prisma.dentist.findMany({ take: 100, orderBy: { user: { name: "asc" } }, include: { user: true } });
    records.push(...items.map((item): AdminRecord => ({
      id: item.id,
      primary: item.user.name,
      secondary: item.specialization,
      meta: `${item.experience} years experience`,
      status: item.active && item.user.active ? "Active" : "Inactive",
      values: {
        name: item.user.name,
        email: item.user.email,
        phone: item.user.phone ?? "",
        specialization: item.specialization,
        experience: item.experience,
        bio: item.bio ?? "",
        imageUrl: item.imageUrl ?? "",
        active: item.active && item.user.active,
      },
      details: [
        { label: "Name", value: item.user.name },
        { label: "Email", value: item.user.email },
        { label: "Phone", value: item.user.phone ?? "" },
        { label: "Specialization", value: item.specialization },
        { label: "Experience", value: `${item.experience} years` },
        { label: "Biography", value: item.bio ?? "" },
        { label: "Image URL", value: item.imageUrl ?? "" },
        { label: "Status", value: item.active && item.user.active ? "Active" : "Inactive" },
      ],
    })));
  } else if (module === "emails") {
    const items = await prisma.emailNotification.findMany({ take: 100, orderBy: { createdAt: "desc" } });
    records.push(...items.map((item): AdminRecord => ({
      id: item.id,
      primary: item.subject,
      secondary: item.recipientEmail,
      meta: item.error ?? item.createdAt.toLocaleString(),
      status: item.status,
      values: {},
      details: [
        { label: "Subject", value: item.subject },
        { label: "Recipient", value: item.recipientName ? `${item.recipientName} · ${item.recipientEmail}` : item.recipientEmail },
        { label: "Status", value: item.status },
        { label: "Attempts", value: String(item.attempts) },
        { label: "Created", value: item.createdAt.toLocaleString() },
        { label: "Sent", value: item.sentAt?.toLocaleString() ?? "" },
        { label: "Error", value: item.error ?? "" },
        { label: "Message", value: item.body },
      ],
    })));
  } else if (module === "settings") {
    const settings = await prisma.clinicSettings.findFirst({ orderBy: { createdAt: "asc" } });
    if (settings) records.push({
      id: settings.id,
      primary: settings.clinicName,
      secondary: settings.email ?? "No email",
      meta: settings.address ?? "No address",
      status: "Configured",
      values: {
        clinicName: settings.clinicName,
        logoUrl: settings.logoUrl ?? "",
        phone: settings.phone ?? "",
        email: settings.email ?? "",
        address: settings.address ?? "",
        workingHours: settings.workingHours ?? "",
        slotDuration: settings.slotDuration,
      },
      details: [
        { label: "Clinic name", value: settings.clinicName },
        { label: "Logo URL", value: settings.logoUrl ?? "" },
        { label: "Phone", value: settings.phone ?? "" },
        { label: "Email", value: settings.email ?? "" },
        { label: "Address", value: settings.address ?? "" },
        { label: "Working hours", value: settings.workingHours ?? "" },
        { label: "Appointment slot duration", value: `${settings.slotDuration} minutes` },
      ],
    });
  }

  const managementModule = module as AdminModule;
  const canManageAppointments = Boolean(session && ["ADMIN", "DENTIST", "RECEPTIONIST"].includes(session.role));
  const canManageAdminData = session?.role === "ADMIN";
  return (
    <AdminManagement
      module={managementModule}
      title={titles[module]}
      records={records}
      options={options}
      canCreate={module === "appointments" ? canManageAppointments : module !== "emails" && canManageAdminData}
      canEdit={module === "appointments" ? canManageAppointments : module !== "emails" && canManageAdminData}
    />
  );
}
