import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "tertiary";
type Options = { variant?: Variant; fullWidth?: boolean; className?: string };

const base =
  "inline-flex min-h-11 items-center justify-center rounded-default px-gutter-lg py-3 text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-95 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary shadow-sm hover:bg-primary/90",
  tertiary: "text-primary hover:bg-surface-variant/60",
};

export function buttonStyles({
  variant = "primary",
  fullWidth = true,
  className = "",
}: Options = {}) {
  return [base, variants[variant], fullWidth && "w-full", className]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant,
  fullWidth,
  className,
  ...props
}: ComponentProps<"button"> & Omit<Options, "className">) {
  return (
    <button className={buttonStyles({ variant, fullWidth, className })} {...props} />
  );
}

export function ButtonLink({
  variant,
  fullWidth,
  className,
  ...props
}: ComponentProps<typeof Link> & Omit<Options, "className">) {
  return (
    <Link className={buttonStyles({ variant, fullWidth, className })} {...props} />
  );
}