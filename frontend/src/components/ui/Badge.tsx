import type { ComponentPropsWithoutRef } from "react";

import "./Badge.css";

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  children,
  className = "",
  ...rest
}: BadgeProps) {
  const badgeClassName = ["badge", `badge--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <span {...rest} className={badgeClassName}>
      {children}
    </span>
  );
}
