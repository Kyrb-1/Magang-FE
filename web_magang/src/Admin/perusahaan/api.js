import api from "../../lib/api";
import { resolveStorageUrl } from "../../lib/storage";
import { ringkasanPerusahaanKosong } from "./constants";

const ENDPOINT = "/admin/perusahaan";

export async function listPerusahaan({ search, status, bidang, perPage, page } = {}) {
  const params = { per_page: perPage, page };

  if (search) params.cari = search;
  if (status) params.status = status;
  if (bidang) params.bidang = bidang;

  const { data } = await api.get(ENDPOINT, { params });
  const items = Array.isArray(data.data) ? data.data : [];

  return {
    items,
    ringkasan: readRingkasan(data.ringkasan),
    meta: readMeta(data.meta, page, perPage, items.length),
  };
}

export async function getPerusahaan(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}`);

  return data.data ?? null;
}

export async function getOpsiFilterPerusahaan() {
  const { data } = await api.get(`${ENDPOINT}/opsi-filter`);

  return data.data ?? { status: [], bidang: [] };
}

export async function setujuiPerusahaan(id) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/setujui`);

  return data.data ?? null;
}

export async function tolakPerusahaan(id, alasan) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/tolak`, { alasan });

  return data.data ?? null;
}

export async function ubahStatusPerusahaan(id, status) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/status`, { status });

  return data.data ?? null;
}

function readRingkasan(ringkasan) {
  if (!ringkasan) return ringkasanPerusahaanKosong;

  return Object.fromEntries(
    Object.keys(ringkasanPerusahaanKosong).map((key) => [key, Number(ringkasan[key] ?? 0)]),
  );
}

function readMeta(meta, page, perPage, jumlahItem) {
  if (!meta) {
    return { total: jumlahItem, page: 1, lastPage: 1, perPage: jumlahItem || perPage };
  }

  return {
    total: Number(meta.total ?? jumlahItem),
    page: Number(meta.halaman ?? meta.current_page ?? page ?? 1),
    lastPage: Number(meta.terakhir ?? meta.last_page ?? 1),
    perPage: Number(meta.per_page ?? perPage),
  };
}

export function resolveLogoUrl(perusahaan) {
  const nilai = perusahaan?.logo_url || perusahaan?.logo;

  if (!nilai) return null;

  if (nilai.startsWith("http") || nilai.startsWith("/") || nilai.startsWith("storage/")) {
    return resolveStorageUrl(nilai);
  }

  return resolveStorageUrl(`storage/${nilai}`);
}
