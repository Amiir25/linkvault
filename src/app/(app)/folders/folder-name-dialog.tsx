// folder-name-dialog.tsx
"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { Button } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/input";
import type { FolderFormState } from "./actions";

type FolderNameDialogProps = {
  heading: string;
  submitLabel: string;
  pendingLabel: string;
  initialName?: string;
  action: (prev: FolderFormState, formData: FormData) => Promise<FolderFormState>;
  onClose: () => void;
};

// Mounted only while it's open, so a long folder list doesn't carry hidden dialogs
export function FolderNameDialog({
  heading,
  submitLabel,
  pendingLabel,
  initialName = "",
  action,
  onClose,
}: FolderNameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [state, formAction, pending] = useActionState<FolderFormState, FormData>(action, {
    value: initialName,
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (state.ok) onClose();
  }, [state.ok, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        if (pending) e.preventDefault();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !pending) onClose();
      }}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        <h2 id={titleId} className="break-words text-headline-md text-on-surface">
          {heading}
        </h2>

        <form action={formAction} noValidate className="flex flex-col gap-gutter-md">
          <Input
            label="Name"
            name="name"
            autoComplete="off"
            placeholder="e.g., Reading list"
            maxLength={50}
            required
            hint="Up to 50 characters"
            defaultValue={state.value}
            error={state.fieldError}
            onFocus={(e) => e.currentTarget.select()}
          />

          {state.error && <FormAlert>{state.error}</FormAlert>}

          <div className="flex flex-col gap-gutter-xs">
            <Button type="submit" disabled={pending}>
              {pending ? pendingLabel : submitLabel}
            </Button>
            <Button type="button" variant="tertiary" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}