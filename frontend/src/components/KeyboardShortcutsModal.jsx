import { useEffect, useId, useRef } from "react";
import { Keyboard, X } from "lucide-react";
import Button from "./Button";

function KeyboardShortcutsModal({ isOpen, onClose, shortcuts = [] }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose?.();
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
        className="confirm-dialog shortcuts-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="shortcuts-header">
          <div className="shortcuts-title-group">
            <div className="shortcuts-icon" aria-hidden="true">
              <Keyboard size={20} />
            </div>
            <div>
              <h2 id={titleId}>Keyboard shortcuts</h2>
              <p>Navigate and plan faster without leaving the keyboard.</p>
            </div>
          </div>
          <button
            type="button"
            className="shortcuts-close"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <ul className="shortcuts-list">
          {shortcuts.map((item) => (
            <li className="shortcut-row" key={item.description}>
              <span className="shortcut-desc">{item.description}</span>
              <span className="shortcut-keys">
                {item.keys.map((keyLabel) => (
                  <kbd key={keyLabel}>{keyLabel}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <div className="confirm-dialog-actions">
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

export default KeyboardShortcutsModal;
