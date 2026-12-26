"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, MoreVertical, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { PasswordInput } from "@/components/password-input";

export type AdminModule = "patients" | "appointments" | "services" | "dentists" | "emails" | "settings";
type FieldValue = string | number | boolean;

export type AdminRecord = {
  id: string;
  primary: string;
  secondary: string;
  meta: string;
  status: string;
  values: Record<string, FieldValue>;
  details: { label: string; value: string }[];
};

export type AdminOption = { id: string; label: string; disabled?: boolean };

type AdminOptions = {
  patients: AdminOption[];
  dentists: AdminOption[];
  services: AdminOption[];
};

type Field = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "url" | "password" | "number" | "date" | "datetime-local" | "textarea" | "select" | "checkbox";
  required?: boolean;
  min?: number;
  step?: string;
  options?: AdminOption[];
};

type DialogMode = "view" | "create" | "edit" | null;
type SafeAction = {
  record: AdminRecord;
  kind: "deactivate" | "restore" | "cancel";
};
type ActionMenuPosition = { top: number; right: number };

const inputClassName = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#087f8c]/60";
const initialValues: Record<AdminModule, Record<string, FieldValue>> = {
  patients: { name: "", email: "", phone: "", password: "", dateOfBirth: "", address: "", medicalNotes: "" },
  appointments: { patientId: "", dentistId: "", serviceId: "", startAt: "", reason: "", notes: "", status: "PENDING", rejectionReason: "" },
  services: { name: "", description: "", price: "", duration: 30, category: "", imageUrl: "", active: true },
  dentists: { name: "", email: "", phone: "", password: "", specialization: "", experience: 0, bio: "", imageUrl: "", active: true },
  emails: {},
  settings: { clinicName: "Dr. Lohana Dental Care", logoUrl: "", phone: "", email: "", address: "", workingHours: "", slotDuration: 30 },
};

const moduleLabels: Record<AdminModule, string> = {
  patients: "patient",
  appointments: "appointment",
  services: "service",
  dentists: "dentist",
  emails: "email notification",
  settings: "clinic settings",
};

function formatForDateTimeInput(value: FieldValue | undefined) {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function getFields(module: AdminModule, mode: "create" | "edit", options: AdminOptions): Field[] {
  if (module === "patients") {
    return [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "tel" },
      ...(mode === "create" ? [{ name: "password", label: "Initial password", type: "password" as const, required: true }] : []),
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "medicalNotes", label: "Medical notes", type: "textarea" },
      ...(mode === "edit" ? [{ name: "active", label: "Account active", type: "checkbox" as const }] : []),
    ];
  }
  if (module === "appointments") {
    return [
      ...(mode === "create" ? [{ name: "patientId", label: "Patient", type: "select" as const, required: true, options: options.patients }] : []),
      { name: "dentistId", label: "Dentist", type: "select", required: true, options: options.dentists },
      { name: "serviceId", label: "Service", type: "select", required: true, options: options.services },
      { name: "startAt", label: "Date and time", type: "datetime-local", required: true },
      { name: "reason", label: "Reason for visit", type: "textarea", required: mode === "create" },
      { name: "notes", label: "Notes", type: "textarea" },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: mode === "create",
        options: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED", "NO_SHOW"].map((status) => ({ id: status, label: status.replace("_", " ") })),
      },
      { name: "rejectionReason", label: "Rejection reason", type: "textarea" },
    ];
  }
  if (module === "services") {
    return [
      { name: "name", label: "Service name", type: "text", required: true },
      { name: "category", label: "Category", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "price", label: "Price", type: "number", min: 0.01, step: "0.01", required: true },
      { name: "duration", label: "Duration (minutes)", type: "number", min: 1, step: "1", required: true },
      { name: "imageUrl", label: "Image URL", type: "url" },
      ...(mode === "edit" ? [{ name: "active", label: "Service active", type: "checkbox" as const }] : []),
    ];
  }
  if (module === "dentists") {
    return [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "tel" },
      ...(mode === "create" ? [{ name: "password", label: "Initial password", type: "password" as const, required: true }] : []),
      { name: "specialization", label: "Specialization", type: "text", required: true },
      { name: "experience", label: "Years of experience", type: "number", min: 0, step: "1", required: true },
      { name: "bio", label: "Biography", type: "textarea" },
      { name: "imageUrl", label: "Image URL", type: "url" },
      ...(mode === "edit" ? [{ name: "active", label: "Dentist active", type: "checkbox" as const }] : []),
    ];
  }
  return [
    { name: "clinicName", label: "Clinic name", type: "text", required: true },
    { name: "logoUrl", label: "Logo URL", type: "url" },
    { name: "phone", label: "Phone", type: "tel" },
    { name: "email", label: "Email", type: "email" },
    { name: "address", label: "Address", type: "textarea" },
    { name: "workingHours", label: "Working hours", type: "textarea" },
    { name: "slotDuration", label: "Appointment slot duration (minutes)", type: "number", min: 5, step: "1", required: true },
  ];
}

export function AdminManagement({
  module,
  title,
  records,
  options,
  canCreate,
  canEdit,
}: {
  module: AdminModule;
  title: string;
  records: AdminRecord[];
  options: AdminOptions;
  canCreate: boolean;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<DialogMode>(null);
  const [selected, setSelected] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<Record<string, FieldValue>>(initialValues[module]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<SafeAction | null>(null);
  const [actionError, setActionError] = useState("");
  const [acting, setActing] = useState(false);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [actionMenuPosition, setActionMenuPosition] = useState<ActionMenuPosition | null>(null);

  const closeActionMenu = useCallback(() => {
    setOpenActionMenuId(null);
    setActionMenuPosition(null);
  }, []);

  useEffect(() => {
    if (!openActionMenuId) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-action-menu]")) {
        closeActionMenu();
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeActionMenu();
    };
    const closeOnScroll = () => closeActionMenu();
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", closeOnScroll);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", closeOnScroll);
    };
  }, [closeActionMenu, openActionMenuId]);

  const filteredRecords = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return records;
    return records.filter((record) =>
      [record.primary, record.secondary, record.meta, record.status, ...record.details.map((item) => item.value)]
        .some((value) => value.toLowerCase().includes(search)),
    );
  }, [query, records]);

  const canAdd = canCreate && (module !== "settings" || records.length === 0);

  function openCreate() {
    setSelected(null);
    setForm({ ...initialValues[module] });
    setError("");
    setMode("create");
  }

  function openView(record: AdminRecord) {
    setSelected(record);
    setError("");
    setMode("view");
  }

  function openEdit(record: AdminRecord) {
    setSelected(record);
    const values = { ...record.values };
    if (module === "appointments") values.startAt = formatForDateTimeInput(values.startAt);
    setForm(values);
    setError("");
    setMode("edit");
  }

  function closeDialog() {
    if (!saving) setMode(null);
  }

  function updateField(name: string, value: FieldValue) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function getSafeAction(record: AdminRecord): SafeAction["kind"] | null {
    if (module === "appointments") {
      return ["PENDING", "CONFIRMED"].includes(String(record.values.status)) ? "cancel" : null;
    }
    if (module === "patients" || module === "dentists" || module === "services") {
      return record.values.active ? "deactivate" : "restore";
    }
    return null;
  }

  function renderSafeAction(record: AdminRecord) {
    if (!canEdit) return null;
    const kind = getSafeAction(record);
    if (!kind) return null;

    return (
      <button
        type="button"
        onClick={() => {
          closeActionMenu();
          setPendingAction({ record, kind });
          setActionError("");
        }}
        role="menuitem"
        className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-semibold transition ${
          kind === "restore" ? "text-[#087f8c] hover:bg-[#087f8c]/5" : "text-red-700 hover:bg-red-50"
        }`}
      >
        {kind === "restore" ? <RotateCcw size={14} /> : kind === "cancel" ? <X size={14} /> : <Trash2 size={14} />}
        {kind === "restore" ? "Restore" : kind === "cancel" ? "Cancel" : "Delete"}
      </button>
    );
  }

  async function confirmSafeAction() {
    if (!pendingAction || acting) return;
    setActing(true);
    setActionError("");

    const { record, kind } = pendingAction;
    const payload = kind === "cancel" ? { status: "CANCELLED" } : { active: kind === "restore" };
    try {
      const response = await fetch(`/api/admin/${module}/${record.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const responseData: unknown = await response.json();
      if (!response.ok) {
        const message = typeof responseData === "object" && responseData !== null && "error" in responseData && typeof responseData.error === "string"
          ? responseData.error
          : `Unable to ${kind === "cancel" ? "cancel" : kind === "restore" ? "restore" : "delete"} ${moduleLabels[module]} (server returned ${response.status}).`;
        setActionError(message);
        return;
      }

      setPendingAction(null);
      router.refresh();
    } catch {
      setActionError(`Unable to update ${moduleLabels[module]}. Check your connection and try again.`);
    } finally {
      setActing(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    try {
      const payload: Record<string, FieldValue> = { ...form };
      if (module === "appointments") {
        payload.startAt = new Date(String(form.startAt)).toISOString();
      }
      for (const key of ["price", "duration", "experience", "slotDuration"]) {
        if (key in payload) payload[key] = Number(payload[key]);
      }

      const endpoint = module === "settings"
        ? "/api/admin/settings"
        : `/api/admin/${module}${mode === "edit" && selected ? `/${selected.id}` : ""}`;
      const method = module === "settings" || mode === "edit" ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const responseData: unknown = await response.json();
      if (!response.ok) {
        const message = typeof responseData === "object" && responseData !== null && "error" in responseData && typeof responseData.error === "string"
          ? responseData.error
          : `Unable to save ${moduleLabels[module]} (server returned ${response.status}).`;
        setError(message);
        return;
      }

      setMode(null);
      router.refresh();
    } catch {
      setError(`Unable to save ${moduleLabels[module]}. Check your connection and try again.`);
    } finally {
      setSaving(false);
    }
  }

  const isReadOnly = module === "emails";
  const dialogTitle = mode === "create"
    ? module === "appointments" ? "Schedule appointment" : `Add ${moduleLabels[module]}`
    : mode === "edit"
      ? `Edit ${moduleLabels[module]}`
      : selected?.primary ?? title;
  const actionMenuRecord = openActionMenuId ? records.find((record) => record.id === openActionMenuId) : undefined;

  return (
    <main className="p-5 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#087f8c]">Administration</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isReadOnly ? "Review notification delivery details." : "Create, inspect, and update clinic records."}
          </p>
        </div>
        {canAdd && (
          <button
            type="button"
            onClick={openCreate}
            className="liquid-button inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5"
          >
            <Plus size={17} />
            {module === "appointments" ? "Schedule appointment" : module === "settings" ? "Add clinic settings" : `Add ${moduleLabels[module]}`}
          </button>
        )}
        {module === "settings" && records.length > 0 && canEdit && (
          <button
            type="button"
            onClick={() => openEdit(records[0])}
            className="inline-flex items-center gap-2 rounded-xl border border-[#087f8c]/20 bg-white px-4 py-2.5 text-sm font-bold text-[#087f8c] shadow-sm transition hover:bg-[#087f8c]/5"
          >
            <Pencil size={16} /> Edit settings
          </button>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <div className="flex w-full max-w-md items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition-colors focus-within:border-[#087f8c]/55 focus-within:bg-white">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}`}
              className="admin-search-input w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {filteredRecords.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Details</th>
                  <th className="px-5 py-3.5">Additional</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-t border-slate-100 transition hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-800">{record.primary}</td>
                    <td className="px-5 py-4 text-slate-500">{record.secondary}</td>
                    <td className="max-w-xs px-5 py-4 text-slate-500">{record.meta}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{record.status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div data-action-menu className="relative flex justify-end">
                        <button
                          type="button"
                          id={`action-menu-trigger-${record.id}`}
                          aria-label={`Actions for ${record.primary}`}
                          aria-haspopup="menu"
                          aria-expanded={openActionMenuId === record.id}
                          onClick={(event) => {
                            if (openActionMenuId === record.id) {
                              closeActionMenu();
                              return;
                            }
                            const rect = event.currentTarget.getBoundingClientRect();
                            const menuItems = 1 + (canEdit && !isReadOnly ? 1 : 0) + (getSafeAction(record) ? 1 : 0);
                            const menuHeight = 12 + menuItems * 42;
                            const belowTop = rect.bottom + 8;
                            const top = belowTop + menuHeight > window.innerHeight
                              ? Math.max(8, rect.top - menuHeight - 8)
                              : belowTop;
                            setActionMenuPosition({ top, right: Math.max(8, window.innerWidth - rect.right) });
                            setOpenActionMenuId(record.id);
                          }}
                          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-[#087f8c]/30 hover:bg-[#087f8c]/5 hover:text-[#087f8c]"
                        >
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid min-h-64 place-items-center px-5 text-center">
            <div>
              <p className="font-bold text-slate-700">{query ? "No matching records" : "No records yet"}</p>
              <p className="mt-1 text-sm text-slate-400">
                {query ? "Try a different search term." : canAdd ? "Use the action above to add the first record." : "Records will appear here when available."}
              </p>
            </div>
          </div>
        )}
      </div>

      {mode && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-management-dialog-title" className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/80 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <h3 id="admin-management-dialog-title" className="text-lg font-bold text-slate-900">{dialogTitle}</h3>
                {mode === "create" && (module === "patients" || module === "dentists") && (
                  <p className="mt-1 text-xs text-slate-500">Set an initial password for the new account.</p>
                )}
              </div>
              <button type="button" onClick={closeDialog} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            {mode === "view" && selected ? (
              <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                {selected.details.map((item) => (
                  <div key={item.label} className={`rounded-xl bg-slate-50 px-4 py-3 ${item.label === "Message" || item.label === "Medical notes" || item.label === "Biography" || item.label === "Notes" ? "sm:col-span-2" : ""}`}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.label}</p>
                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{item.value || "—"}</p>
                  </div>
                ))}
                {canEdit && !isReadOnly && (
                  <div className="flex justify-end sm:col-span-2">
                    <button type="button" onClick={() => openEdit(selected)} className="inline-flex items-center gap-2 rounded-xl bg-[#087f8c] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#066d78]">
                      <Pencil size={15} /> Edit
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={submit} className="px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  {getFields(module, mode === "create" ? "create" : "edit", options).map((field) => field.type === "password" ? (
                    <div key={field.name} className="block text-sm font-semibold text-slate-700">
                      <label htmlFor={`admin-${field.name}`}>{field.label}</label>
                      <PasswordInput
                        id={`admin-${field.name}`}
                        required={field.required}
                        minLength={8}
                        value={String(form[field.name] ?? "")}
                        onChange={(event) => updateField(field.name, event.target.value)}
                        className={inputClassName}
                      />
                    </div>
                  ) : (
                    <label key={field.name} className={`block text-sm font-semibold text-slate-700 ${field.type === "textarea" || field.type === "checkbox" ? "sm:col-span-2" : ""}`}>
                      {field.type === "checkbox" ? (
                        <span className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
                          <input
                            type="checkbox"
                            checked={Boolean(form[field.name])}
                            onChange={(event) => updateField(field.name, event.target.checked)}
                            className="size-4 accent-[#087f8c]"
                          />
                          {field.label}
                        </span>
                      ) : (
                        <>
                          {field.label}
                          {field.type === "textarea" ? (
                            <textarea
                              required={field.required}
                              value={String(form[field.name] ?? "")}
                              onChange={(event) => updateField(field.name, event.target.value)}
                              rows={3}
                              className={`${inputClassName} resize-y`}
                            />
                          ) : field.type === "select" ? (
                            <select
                              required={field.required}
                              value={String(form[field.name] ?? "")}
                              onChange={(event) => updateField(field.name, event.target.value)}
                              className={inputClassName}
                            >
                              <option value="">Select {field.label.toLowerCase()}</option>
                              {field.options?.map((option) => <option key={option.id} value={option.id} disabled={option.disabled}>{option.label}</option>)}
                            </select>
                          ) : (
                            <input
                              type={field.type}
                              required={field.required}
                              min={field.min}
                              step={field.step}
                              value={String(form[field.name] ?? "")}
                              onChange={(event) => updateField(field.name, event.target.value)}
                              className={inputClassName}
                            />
                          )}
                        </>
                      )}
                    </label>
                  ))}
                </div>
                {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{error}</p>}
                <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button type="button" onClick={closeDialog} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="rounded-xl bg-[#087f8c] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#066d78] disabled:cursor-wait disabled:opacity-60">
                    {saving ? "Saving..." : mode === "create" ? "Create" : "Save changes"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {pendingAction && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <section role="alertdialog" aria-modal="true" aria-labelledby="admin-safe-action-title" className="w-full max-w-md rounded-2xl border border-white/80 bg-white p-5 shadow-2xl sm:p-6">
            <h3 id="admin-safe-action-title" className="text-lg font-bold text-slate-900">
              {pendingAction.kind === "cancel" ? "Cancel appointment?" : pendingAction.kind === "restore" ? `Restore ${moduleLabels[module]}?` : `Delete ${moduleLabels[module]}?`}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {pendingAction.kind === "cancel"
                ? "This marks the appointment as cancelled, notifies the patient, and keeps its history."
                : pendingAction.kind === "restore"
                  ? "This will make the record active again."
                  : module === "patients"
                    ? "This deactivates the patient account and prevents sign-in. Their appointments, reviews, and payment history are kept; you can restore the account later."
                    : module === "dentists"
                      ? "This deactivates the dentist account and removes them from booking options. Existing appointments and history are kept; you can restore the account later."
                      : "This removes the service from booking options. Existing appointments and history are kept; you can restore the service later."}
            </p>
            {actionError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{actionError}</p>}
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={acting}
                onClick={() => setPendingAction(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Keep record
              </button>
              <button
                type="button"
                disabled={acting}
                onClick={confirmSafeAction}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition disabled:cursor-wait disabled:opacity-60 ${
                  pendingAction.kind === "restore" ? "bg-[#087f8c] hover:bg-[#066d78]" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {acting
                  ? "Saving..."
                  : pendingAction.kind === "cancel"
                    ? "Cancel appointment"
                    : pendingAction.kind === "restore"
                      ? "Restore"
                      : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
      {actionMenuRecord && actionMenuPosition && typeof document !== "undefined" && createPortal(
        <div
          role="menu"
          aria-labelledby={`action-menu-trigger-${actionMenuRecord.id}`}
          data-action-menu
          style={{ position: "fixed", top: actionMenuPosition.top, right: actionMenuPosition.right }}
          className="z-[100] max-h-[calc(100vh-16px)] w-44 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-2xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeActionMenu();
              openView(actionMenuRecord);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Eye size={15} /> View
          </button>
          {canEdit && !isReadOnly && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeActionMenu();
                openEdit(actionMenuRecord);
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Pencil size={15} /> Edit
            </button>
          )}
          {renderSafeAction(actionMenuRecord)}
        </div>,
        document.body,
      )}
    </main>
  );
}
