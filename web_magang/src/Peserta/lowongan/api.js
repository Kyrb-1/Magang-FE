import api from "../../lib/api";
import { resolveStorageUrl } from "../../lib/storage";

const ENDPOINT = "/peserta/lowongan";

export function resolveLogoUrl(lowongan) {
  return resolveStorageUrl(lowongan?.logo_url);
}

export async function listLowonganPeserta() {
  const { data } = await api.get(ENDPOINT);

  return data.data ?? [];
}

export async function ajukanPendaftaran(lowonganId) {
  const { data } = await api.post(`${ENDPOINT}/${lowonganId}/daftar`);

  return data;
}
