import api from "../../lib/api";
import { resolveStorageUrl } from "../../lib/storage";

const ENDPOINT = "/peserta/lowongan";

export function resolveLogoUrl(lowongan) {
  const logoUrl = lowongan?.logo_url;

  if (!logoUrl) return null;

  const path = String(logoUrl).replace(/^https?:\/\/[^/]+/i, "");
  const storageUrl = /^\/?logos\//i.test(path)
    ? `storage/${path.replace(/^\/+/, "")}`
    : logoUrl;

  return resolveStorageUrl(storageUrl);
}

export async function listLowonganPeserta() {
  const { data } = await api.get(ENDPOINT);

  return data.data ?? [];
}

export async function getLowonganPeserta(lowonganId) {
  const { data } = await api.get(`${ENDPOINT}/${lowonganId}`);

  return data.data ?? null;
}

export async function ajukanPendaftaran(lowonganId) {
  const { data } = await api.post(`${ENDPOINT}/${lowonganId}/daftar`);

  return data;
}
