// src/components/textarea.tsx
import type { ComponentProps } from "react";

type TextareaProps = ComponentProps<"textarea"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function Textarea({ label, error, hint, id, name, ...props }: TextareaProps) {
  const fieldId = id ?? name;
  const messageId = `${fieldId}-message`;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={fieldId} className="text-label-md text-on-surface">
        {label}
      </label>
      <textarea
        id={fieldId}
        name={name}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`w-full resize-none rounded-default border px-3.5 py-2.5 text-body-md text-on-surface transition-colors placeholder:text-outline focus:outline-none focus:ring-2 ${
          error
            ? "border-error bg-error-container/20 focus:border-error focus:ring-error/20"
            : "border-outline-variant bg-surface-container-lowest focus:border-primary focus:ring-primary/20"
        }`}
        {...props}
      />
      {error ? (
        <p id={messageId} className="text-body-sm text-error">{error}</p>
      ) : hint ? (
        <p id={messageId} className="text-body-sm text-on-surface-variant">{hint}</p>
      ) : null}
    </div>
  );
}