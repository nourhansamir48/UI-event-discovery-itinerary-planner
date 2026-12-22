import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { getStoredTheme, toggleStoredTheme } from "../data/storage";

function ThemeToggle({ showLabel = false, className = "" }) {
  const [theme, setTheme] = useState(() => getStoredTheme());

  useEffect(() => {
    function handleThemeChange(event) {
      if (event?.detail === "dark" || event?.detail === "light") {
        setTheme(event.detail);
      } else {
        setTheme(getStoredTheme());
      }
    }

    function handleStorage(event) {
      if (event.key === "gatherTheme") {
        setTheme(getStoredTheme());
      }
    }

    window.addEventListener("gather-theme-change", handleThemeChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("gather-theme-change", handleThemeChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  function handleToggle() {
    const nextTheme = toggleStoredTheme();
    setTheme(nextTheme);
  }

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      {isDark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
      {showLabel && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

export default ThemeToggle;
