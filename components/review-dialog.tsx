"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ReviewForm } from "@/components/review-form";

export function ReviewDialog() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="liquid-button inline-flex items-center gap-2 px-5 py-3 font-bold text-white"
      >
        Write a review
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="review-dialog-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl border-0 bg-transparent p-0 backdrop:bg-slate-950/50"
      >
        <div className="max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="review-dialog-title" className="text-xl font-bold">Share your experience</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close review form"
              className="grid size-9 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <X size={20} />
            </button>
          </div>
          <ReviewForm />
        </div>
      </dialog>
    </>
  );
}
