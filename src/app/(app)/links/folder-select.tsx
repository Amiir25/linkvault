// src/app/(app)/links/folder-select.tsx
import { useId } from "react";
import Link from "next/link";
import { ChevronDown, Folder } from "lucide-react";

export type FolderOption = { id: string; path: string; depth: number };

export function FolderSelect({
  options,
  defaultValue,
  error,
}: {
  options: FolderOption[];
  defaultValue: string;
  error?: string;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="text-label-md text-on-surface">
        Folder
      </label>
      <div className="relative">
        <Folder
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-primary"
        />
        <select
          id={id}
          name="folderId"
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          className={`min-h-11 w-full appearance-none rounded-default border bg-surface-container-lowest py-2.5 pl-11 pr-11 text-body-md text-on-surface transition-colors focus:outline-none focus:ring-2 ${
            error
              ? "border-error focus:border-error focus:ring-error/20"
              : "border-outline-variant focus:border-primary focus:ring-primary/20"
          }`}
        >
          <option value="">No folder</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.path}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant"
        />
      </div>
      {error ? (
        <p className="text-body-sm text-error">{error}</p>
      ) : options.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">
          No folders yet.{" "}
          <Link href="/folders" className="font-medium text-primary underline">
            Create one
          </Link>
        </p>
      ) : null}
    </div>
  );
}