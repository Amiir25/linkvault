// src/app/(app)/links/delete-link-dialog.tsx 
"use client";

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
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
  return (
    <ConfirmDeleteDialog
      open={open}
      onClose={onClose}
      heading="Delete this link?"
      confirmLabel="Delete link"
      description={<>“{title}” will be removed from your vault. This can&apos;t be undone.</>}
      onConfirm={() => deleteLinkAction(linkId, goToDashboard)}
    />
  );
}