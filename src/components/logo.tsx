import Link from "next/link";
import { Link as LinkIcon } from "lucide-react";

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-gutter-sm rounded-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      <span
        aria-hidden="true"
        className="flex size-11 items-center justify-center rounded-default bg-primary text-on-primary shadow-sm"
      >
        <LinkIcon className="size-[22px]" strokeWidth={2} />
      </span>
      <span className="text-title-lg tracking-tight text-on-surface">LinkVault</span>
    </Link>
  );
}