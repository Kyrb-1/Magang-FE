import api from "./api";

export function apiOrigin() {
  return (api.defaults.baseURL ?? "").replace(/\/api\/?$/, "");
}

function toStoragePath(raw) {
  if (!raw.startsWith("http")) {
    return raw.startsWith("/") ? raw : `/${raw}`;
  }

  try {
    return new URL(raw).pathname;
  } catch {
    return null;
  }
}

export function resolveStorageUrl(raw) {
  if (!raw) return null;

  const path = toStoragePath(raw);

  return path ? `${apiOrigin()}${path}` : null;
}
