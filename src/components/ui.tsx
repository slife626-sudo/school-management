"use client";

import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function SubmitButton({
  children,
  className = "btn-primary",
  pendingText = "...",
}: {
  children: React.ReactNode;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export function ConfirmButton({
  children,
  message,
  className = "btn-danger btn-sm",
}: {
  children: React.ReactNode;
  message: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn-secondary no-print" onClick={() => window.print()}>
      🖨️ {label}
    </button>
  );
}

/** URL-এর ?msg= / ?err= দেখে বার্তা দেখায় */
export function Flash({ messages }: { messages: Record<string, string> }) {
  const sp = useSearchParams();
  const msg = sp.get("msg");
  const err = sp.get("err");
  const [hidden, setHidden] = useState(false);
  useEffect(() => setHidden(false), [msg, err]);
  if (hidden || (!msg && !err)) return null;
  const text = err ? messages[err] ?? messages.errorGeneric : messages[msg!] ?? msg;
  return (
    <div
      className={`no-print mb-4 flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
        err ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      <span>{err ? "⚠️ " : "✅ "}{text}</span>
      <button type="button" onClick={() => setHidden(true)} className="font-bold opacity-60 hover:opacity-100">
        ×
      </button>
    </div>
  );
}

/** সব রেডিও বাটন একসাথে "উপস্থিত" করে */
export function MarkAllPresent({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="btn-secondary btn-sm"
      onClick={() => {
        document
          .querySelectorAll<HTMLInputElement>('input[type="radio"][value="present"]')
          .forEach((el) => (el.checked = true));
      }}
    >
      ✔ {label}
    </button>
  );
}
