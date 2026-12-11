// src/components/switch-field.tsx
"use client";

import { useId, useState } from "react";
import type { LucideIcon } from "lucide-react";

type SwitchFieldProps = {
  name: string;
  label: string;
  icon?: LucideIcon;
  defaultChecked?: boolean;
};

export function SwitchField({ name, label, icon: Icon, defaultChecked = false }: SwitchFieldProps) {
  const [checked, setChecked] = useState(defaultChecked);
  const labelId = useId();

  return (
    <div className="flex min-h-11 items-center justify-between gap-gutter-md py-1">
      <span id={labelId} className="flex items-center gap-gutter-sm text-body-md text-on-surface">
        {Icon && (
          <Icon
            aria-hidden="true"
            className={`size-5 transition-colors ${
              checked ? "fill-primary text-primary" : "text-on-surface-variant"
            }`}
          />
        )}
        {label}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => setChecked((c) => !c)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
          checked ? "border-primary bg-primary" : "border-outline-variant/60 bg-surface-container-highest"
        }`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-surface-container-lowest shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>

      {checked && <input type="hidden" name={name} value="on" />}
    </div>
  );
}