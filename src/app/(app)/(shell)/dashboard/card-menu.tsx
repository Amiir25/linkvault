// card-menu.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { DeleteLinkDialog } from "@/app/(app)/links/delete-link-dialog";

export function CardMenu({ linkId, title }: { linkId: string; title: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          ref={triggerRef}
          type="button"
          aria-label="More actions"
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
          <div className="absolute right-0 top-12 z-30 flex w-40 flex-col gap-0.5 rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-1.5 shadow-lg">
            <Link
              href={`/links/${linkId}/edit`}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-gutter-sm rounded-sm px-3 py-2 text-label-lg text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Pencil aria-hidden="true" className="size-5 text-on-surface-variant" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setConfirmOpen(true);
              }}
              className="flex min-h-11 items-center gap-gutter-sm rounded-sm px-3 py-2 text-left text-label-lg text-error transition-colors hover:bg-error-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
            >
              <Trash2 aria-hidden="true" className="size-5" />
              Delete
            </button>
          </div>
        )}
      </div>

      <DeleteLinkDialog
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          triggerRef.current?.focus();
        }}
        linkId={linkId}
        title={title}
      />
    </>
  );
}