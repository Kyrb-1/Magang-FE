const THEME_KEY = "ruangmagang.theme";
const THEME_EVENT = "ruangmagang:theme";
const TRANSITION_CLASS = "theme-transition";
const TRANSITION_DURATION = 320;
const THEME_COLORS = {
  light: "#f6f7f0",
  dark: "#0d1510",
};

function systemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getTheme() {
  const stored = localStorage.getItem(THEME_KEY);

  if (stored === "light" || stored === "dark") return stored;

  return systemTheme();
}

export function applyTheme(theme) {
  const root = document.documentElement;

  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);

  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

function applyWithTransition(theme) {
  if (prefersReducedMotion()) {
    applyTheme(theme);
    return;
  }

  if (typeof document.startViewTransition === "function") {
    document.startViewTransition(() => applyTheme(theme));
    return;
  }

  const root = document.documentElement;

  root.classList.add(TRANSITION_CLASS);
  applyTheme(theme);
  window.setTimeout(() => root.classList.remove(TRANSITION_CLASS), TRANSITION_DURATION);
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyWithTransition(theme);
}

export function subscribeTheme(listener) {
  const handler = (event) => listener(event.detail);

  window.addEventListener(THEME_EVENT, handler);

  return () => window.removeEventListener(THEME_EVENT, handler);
}
