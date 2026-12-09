// src/components/form-alert.tsx
import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-gutter-sm rounded-default border border-error/30 bg-error-container/50 p-3 text-on-error-container"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-error" />
      <p className="text-body-sm">{children}</p>
    </div>
  );
}