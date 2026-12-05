import { useId } from "react";
import "../styles/Input.css";

function Input({
  label,
  icon: Icon,
  error,
  id,
  type = "text",
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`shared-field ${className}`}>
      {label && (
        <label htmlFor={inputId} className="shared-label">
          {label}

          {props.required && (
            <span className="required-mark" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className={`input-wrapper ${error ? "has-error" : ""}`}>
        {Icon && <Icon size={18} className="input-icon" aria-hidden="true" />}

        <input
          {...props}
          id={inputId}
          type={type}
          className="shared-input"
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : props["aria-describedby"]
          }
        />
      </div>

      {error && (
        <p className="input-error" id={`${inputId}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
