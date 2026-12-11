// folder-row-menu.tsx
"use client";

import { useCallback, useRef, useState } from "react";
import { EllipsisVertical, FolderPlus, Pencil, Trash2 } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { useMenuDismiss } from "@/components/use-menu-dismiss";
import { MAX_FOLDER_DEPTH } from "@/lib/folders/tree";
import { createFolderAction, deleteFolderAction, renameFolderAction } from "./actions";
import { FolderNameDialog } from "./folder-name-dialog";

type FolderRowMenuProps = {
  id: string;
  name: string;
  depth: number;
  subfolderCount: number;
  linkCount: number;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function deleteDescription(name: string, subfolders: number, links: number) {
  const first =
    subfolders > 0
      ? `“${name}” and its ${plural(subfolders, "subfolder")} will be removed.`
      : `“${name}” will be removed.`;
  const second =
    links > 0
      ? ` The ${plural(links, "link")} inside will stay in your vault as unfiled.`
      : "";
  return first + second;
}

export function FolderRowMenu({ id, name, depth, subfolderCount, linkCount }: FolderRowMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<"rename" | "subfolder" | "delete" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback(() => setMenuOpen(false), []);
  useMenuDismiss({ open: menuOpen, onDismiss: dismiss, containerRef, triggerRef });

  const closeDialog = useCallback(() => {
    setDialog(null);
    triggerRef.current?.focus();
  }, []);

  function choose(next: "rename" | "subfolder" | "delete") {
    setMenuOpen(false);
    setDialog(next);
  }

  const itemClass =
    "flex min-h-11 w-full items-center gap-gutter-sm rounded-sm px-3 py-2 text-left text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2";

  return (
    <>
      <div ref={containerRef} className="relative shrink-0">
        <button
          ref={triggerRef}
          type="button"
          aria-label={`More actions for ${name}`}
          aria-haspopup="true"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          className={`inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            menuOpen ? "bg-surface-container-low text-on-surface" : "text-on-surface-variant"
          }`}
        >
          <EllipsisVertical aria-hidden="true" className="size-5" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-12 z-30 flex w-48 flex-col gap-0.5 rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => choose("rename")}
              className={`${itemClass} text-on-surface hover:bg-surface-container-low focus-visible:ring-primary`}
            >
              <Pencil aria-hidden="true" className="size-5 text-on-surface-variant" />
              Rename
            </button>
            {depth < MAX_FOLDER_DEPTH && (
              <button
                type="button"
                onClick={() => choose("subfolder")}
                className={`${itemClass} text-on-surface hover:bg-surface-container-low focus-visible:ring-primary`}
              >
                <FolderPlus aria-hidden="true" className="size-5 text-on-surface-variant" />
                Add subfolder
              </button>
            )}
            <button
              type="button"
              onClick={() => choose("delete")}
              className={`${itemClass} text-error hover:bg-error-container/30 focus-visible:ring-error`}
            >
              <Trash2 aria-hidden="true" className="size-5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {dialog === "rename" && (
        <FolderNameDialog
          heading="Rename folder"
          submitLabel="Save"
          pendingLabel="Saving…"
          initialName={name}
          action={renameFolderAction.bind(null, id)}
          onClose={closeDialog}
        />
      )}

      {dialog === "subfolder" && (
        <FolderNameDialog
          heading={`New subfolder in ${name}`}
          submitLabel="Create folder"
          pendingLabel="Creating…"
          action={createFolderAction.bind(null, id)}
          onClose={closeDialog}
        />
      )}

      {dialog === "delete" && (
        <ConfirmDeleteDialog
          open
          onClose={closeDialog}
          heading="Delete this folder?"
          confirmLabel="Delete folder"
          description={deleteDescription(name, subfolderCount, linkCount)}
          onConfirm={() => deleteFolderAction(id)}
        />
      )}
    </>
  );
}