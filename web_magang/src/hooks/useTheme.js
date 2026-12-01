import { useCallback, useEffect, useState } from "react";
import { applyTheme, getTheme, saveTheme, subscribeTheme } from "../lib/theme";

export default function useTheme() {
  const [theme, setTheme] = useState(getTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => subscribeTheme(setTheme), []);

  const toggleTheme = useCallback(() => {
    saveTheme(theme === "dark" ? "light" : "dark");
  }, [theme]);

  return { theme, toggleTheme };
}
