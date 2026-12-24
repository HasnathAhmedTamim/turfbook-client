import Link from "next/link";
import type { ComponentProps, ComponentType } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

type Variant = "outline" | "default" | "destructive" | "ghost" | "secondary";
type IconType = ComponentType<{ className?: string }>;

/**
 * Icon-only action. `label` is both the tooltip (title) and the accessible name,
 * so the action stays understandable without visible text.
 */
export function IconButton({
  icon: Icon,
  label,
  variant = "outline",
  className = "",
  ...props
}: {
  icon: IconType;
  label: string;
  variant?: Variant;
} & Omit<ComponentProps<typeof Button>, "variant" | "size" | "children">) {
  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      title={label}
      aria-label={label}
      className={`transition-transform hover:-translate-y-0.5 ${className}`}
      {...props}
    >
      <Icon className="size-4" />
    </Button>
  );
}

export function IconLink({
  href,
  icon: Icon,
  label,
  variant = "outline",
}: {
  href: string;
  icon: IconType;
  label: string;
  variant?: Variant;
}) {
  return (
    <Link
      href={href}
      title={label}
      aria-label={label}
      className={`${buttonVariants({ variant, size: "icon" })} transition-transform hover:-translate-y-0.5`}
    >
      <Icon className="size-4" />
    </Link>
  );
}
