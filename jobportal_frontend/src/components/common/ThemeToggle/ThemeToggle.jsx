import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../../hooks";
import "./ThemeToggle.css";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className={`theme-toggle${isDark ? " is-dark" : ""}`}
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="theme-toggle-icon sun" aria-hidden="true">
        <Sun size={18} />
      </span>
      <span className="theme-toggle-icon moon" aria-hidden="true">
        <Moon size={18} />
      </span>
    </button>
  );
}
