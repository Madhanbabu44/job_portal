import { useContext } from "react";
import { ThemeContext } from "../providers/contexts";

export default function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
