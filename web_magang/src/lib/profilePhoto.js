import { resolveStorageUrl } from "./storage";

const PHOTO_KEYS = ["foto_url", "foto", "foto_profil", "avatar", "photo"];

function findPhoto(value, depth = 0) {
  if (!value || typeof value !== "object" || depth > 4) return null;

  if (Array.isArray(value)) {
    for (const item of value) {
      const photo = findPhoto(item, depth + 1);
      if (photo) return photo;
    }

    return null;
  }

  for (const key of PHOTO_KEYS) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();

    if (candidate && typeof candidate === "object") {
      const url = candidate.url ?? candidate.path ?? candidate.src;

      if (typeof url === "string" && url.trim()) return url.trim();
    }
  }

  for (const candidate of Object.values(value)) {
    if (candidate && typeof candidate === "object") {
      const photo = findPhoto(candidate, depth + 1);
      if (photo) return photo;
    }
  }

  return null;
}

export function resolveFotoUrl(profile) {
  const photo = findPhoto(profile);

  if (!photo) return null;

  if (photo.startsWith("http") || photo.startsWith("/") || photo.startsWith("storage/")) {
    return resolveStorageUrl(photo);
  }

  return resolveStorageUrl(`storage/${photo}`);
}
