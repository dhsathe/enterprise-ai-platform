import type { HTMLAttributes } from "react";

import "./Loader.css";

export interface LoaderProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  size?: "small" | "medium" | "large";
}

export function Loader({
  label = "Loading",
  size = "medium",
  className = "",
  ...rest
}: LoaderProps) {
  const loaderClassName = ["loader", `loader--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} className={loaderClassName} role="status" aria-label={label}>
      <span className="loader-spinner" aria-hidden="true" />
      <span className="loader-label">{label}</span>
    </div>
  );
}
