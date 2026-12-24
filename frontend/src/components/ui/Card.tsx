import type { ComponentPropsWithoutRef } from "react";

import "./Card.css";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  title?: string;
  description?: string;
}

export function Card({
  title,
  description,
  children,
  className = "",
  ...rest
}: CardProps) {
  const cardClassName = ["card", className].filter(Boolean).join(" ");

  return (
    <div {...rest} className={cardClassName}>
      {(title || description) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {description && <p className="card-description">{description}</p>}
        </div>
      )}

      <div className="card-content">{children}</div>
    </div>
  );
}
