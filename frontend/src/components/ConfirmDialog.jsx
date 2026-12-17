import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import Button from "./Button";

function ConfirmDialog({
  isOpen,
  title = "Confirm action",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  confirmVariant = "danger",
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoading) {
        onCancel?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) {
    return null;
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isLoading) {
      onCancel?.();
    }
  }

  return (
    <div
      className="confirm-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="confirm-dialog-header">
          <div className="confirm-dialog-icon" aria-hidden="true">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 id={titleId}>{title}</h2>
            <p id={descriptionId}>{message}</p>
          </div>
        </div>

        <div className="confirm-dialog-actions">
          <Button
            variant="outline"
            type="button"
            disabled={isLoading}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading && (
              <Loader2
                size={16}
                className="itinerary-spinner"
                aria-hidden="true"
              />
            )}
            {isLoading ? "Deleting..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
