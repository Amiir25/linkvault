// delete-link-button.tsx
"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { DeleteLinkDialog } from "../../delete-link-dialog";

export function DeleteLinkButton({ linkId, title }: { linkId: string; title: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-gutter-md border-t border-outline-variant/40 pt-gutter-sm">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 w-full items-center justify-center gap-gutter-sm rounded-default px-gutter-md py-2 text-label-lg text-error transition-colors hover:bg-error-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
      >
        <Trash2 aria-hidden="true" className="size-5" />
        Delete link
      </button>

      <DeleteLinkDialog
        open={open}
        onClose={() => setOpen(false)}
        linkId={linkId}
        title={title}
        goToDashboard
      />
    </div>
  );
}