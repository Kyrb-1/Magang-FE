import { clearResponseCache } from "./requestCache";

const TOKEN_KEY = "ruangmagang.token";
const USER_KEY = "ruangmagang.user";

const listeners = new Set();

export function getSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  let user = null;
  const storedUser = localStorage.getItem(USER_KEY);

  if (storedUser) {
    try {
      user = JSON.parse(storedUser);
    } catch {
      user = null;
    }
  }

  return { token, user };
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user ?? null));
  listeners.forEach((listener) => listener(getSession()));
}

export function updateSessionUser(patch) {
  const session = getSession();

  if (!session?.token) return;

  saveSession({ token: session.token, user: { ...session.user, ...patch } });
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  clearResponseCache();
  listeners.forEach((listener) => listener(getSession()));
}

export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
