import { useId } from "react";
import type { ComponentPropsWithoutRef } from "react";

import "./Textarea.css";

export interface TextareaProps extends ComponentPropsWithoutRef<"textarea"> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className = "",
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  const describedBy = error
    ? `${textareaId}-error`
    : helperText
      ? `${textareaId}-helper`
      : undefined;

  const textareaClassName = [
    "textarea-field",
    error ? "textarea-field--error" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="textarea-container">
      {label && (
        <label htmlFor={textareaId} className="textarea-label">
          {label}
        </label>
      )}

      <textarea
        {...rest}
        id={textareaId}
        className={textareaClassName}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />

      {error && (
        <p id={`${textareaId}-error`} className="textarea-error" role="alert">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${textareaId}-helper`} className="textarea-helper">
          {helperText}
        </p>
      )}
    </div>
  );
}
