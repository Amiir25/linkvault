// src/components/input.tsx
import type { ComponentProps, ReactNode } from "react";

type InputProps = ComponentProps<"input"> & {
  label: string;
  error?: string;      // message shown under the field
  invalid?: boolean;   // error styling without a message (e.g. wrong credentials)
  hint?: string;       // helper text, e.g. "At least 8 characters"
  trailing?: ReactNode; // slot inside the field's right edge (password toggle)
};

export function Input({
  label,
  error,
  invalid,
  hint,
  trailing,
  id,
  name,
  ...props
}: InputProps) {
  const inputId = id ?? name;
  const messageId = `${inputId}-message`;
  const hasError = Boolean(error) || Boolean(invalid);

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={inputId} className="text-label-md text-on-surface">
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={inputId}
          name={name}
          aria-invalid={hasError || undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={`min-h-11 w-full rounded-default border text-body-md text-on-surface transition-colors placeholder:text-outline focus:outline-none focus:ring-2 ${
            trailing ? "py-2.5 pl-3.5 pr-12" : "px-3.5 py-2.5"
          } ${
            hasError
              ? "border-error bg-error-container/20 focus:border-error focus:ring-error/20"
              : "border-outline-variant bg-surface-container-lowest focus:border-primary focus:ring-primary/20"
          }`}
          {...props}
        />
        {trailing && <div className="absolute right-0.5 flex">{trailing}</div>}
      </div>

      {error ? (
        <p id={messageId} className="text-body-sm text-error">{error}</p>
      ) : hint ? (
        <p id={messageId} className="text-body-sm text-on-surface-variant">{hint}</p>
      ) : null}
    </div>
  );
}