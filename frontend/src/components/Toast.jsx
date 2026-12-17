import { useEffect, useRef } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

function Toast({ toast, onClose, duration = 4000 }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!toast || !duration) return undefined;
    const timer = setTimeout(() => {
      onCloseRef.current?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, duration]);

  if (!toast || !toast.message) {
    return null;
  }

  const type = TOAST_ICONS[toast.type] ? toast.type : "info";
  const Icon = TOAST_ICONS[type];

  return (
    <div className="toast-container">
      <div
        className={`toast toast-${type}`}
        role={type === "error" ? "alert" : "status"}
        aria-live="polite"
      >
        <Icon size={18} className="toast-icon" aria-hidden="true" />
        <span className="toast-message">{toast.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default Toast;
