// new-folder-button.tsx  (header icon + empty-state button)
"use client";

import { useRef, useState } from "react";
import { FolderPlus } from "lucide-react";
import { Button } from "@/components/button";
import { createFolderAction } from "./actions";
import { FolderNameDialog } from "./folder-name-dialog";

export function NewFolderButton({ variant }: { variant: "icon" | "primary" }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  function openDialog(e: React.MouseEvent<HTMLElement>) {
    triggerRef.current = e.currentTarget;
    setOpen(true);
  }

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          aria-label="New folder"
          onClick={openDialog}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-lowest text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <FolderPlus aria-hidden="true" className="size-5" />
        </button>
      ) : (
        <Button type="button" fullWidth={false} onClick={openDialog}>
          Create your first folder
        </Button>
      )}

      {open && (
        <FolderNameDialog
          heading="New folder"
          submitLabel="Create folder"
          pendingLabel="Creating…"
          action={createFolderAction.bind(null, null)}
          onClose={close}
        />
      )}
    </>
  );
}