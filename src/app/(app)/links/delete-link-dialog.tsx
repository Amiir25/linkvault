"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { buttonStyles } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { deleteLinkAction } from "./actions";

type DeleteLinkDialogProps = {
  open: boolean;
  onClose: () => void;
  linkId: string;
  title: string;
  goToDashboard?: boolean;
};

export function DeleteLinkDialog({
  open,
  onClose,
  linkId,
  title,
  goToDashboard = false,
}: DeleteLinkDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await deleteLinkAction(linkId, goToDashboard);
      if (result.error) setError(result.error);
      else onClose();
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      onCancel={(e) => {
        if (pending) e.preventDefault(); // block Escape while deleting
      }}
      onClick={(e) => {
        // a click on the backdrop targets the dialog element itself
        if (e.target === e.currentTarget && !pending) onClose();
      }}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-black/50"
    >
      <div className="flex flex-col items-center gap-gutter-md p-gutter-lg text-center">
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-error-container text-on-error-container"
        >
          <Trash2 className="size-6" />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <h2 id={titleId} className="text-headline-md text-on-surface">
            Delete this link?
          </h2>
          <p id={descId} className="text-pretty text-body-md text-on-surface-variant">
            &ldquo;<span className="break-words">{title}</span>&rdquo; will be removed from
            your vault. This can&apos;t be undone.
          </p>
        </div>

        {error && (
          <div className="w-full text-left">
            <FormAlert>{error}</FormAlert>
          </div>
        )}

        <div className="flex w-full flex-col gap-gutter-xs pt-gutter-xs">
          <button
            type="button"
            onClick={confirm}
            disabled={pending}
            className="inline-flex min-h-11 w-full items-center justify-center gap-gutter-sm rounded-default bg-error px-gutter-lg py-3 text-label-lg text-on-error shadow-sm transition-colors hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest active:scale-95 disabled:pointer-events-none disabled:opacity-75"
          >
            {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {pending ? "Deleting…" : "Delete link"}
          </button>
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={pending}
            className={buttonStyles({ variant: "tertiary" })}
          >
            Cancel
          </button>
        </div>
      </div>
    </dialog>
  );
}