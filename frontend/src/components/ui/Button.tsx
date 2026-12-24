import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

export type ButtonSize = "small" | "medium" | "large";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "medium",
  isLoading = false,
  disabled = false,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  const buttonClassName = [
    "button",
    `button--${variant}`,
    `button--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...rest}
      type={type}
      className={buttonClassName}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading ? "Loading..." : children}
    </button>
  );
}
