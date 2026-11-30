import api from "../../lib/api";
import { listLowongan } from "../lowongan/api";

const ENDPOINT = "/perusahaan/konfirmasi";

export async function listKonfirmasi({ tampilkan, lowonganId, q, perPage, page } = {}) {
  const params = { tampilkan, per_page: perPage, page };

  if (lowonganId) params.lowongan_id = lowonganId;
  if (q) params.q = q;

  const { data } = await api.get(ENDPOINT, { params });
  const payload = data?.data ?? {};
  const items = Array.isArray(payload.items) ? payload.items.filter(Boolean) : [];

  return {
    items,
    ringkasan: payload.ringkasan ?? {
      menunggu_keputusan: 0,
      siap_diputuskan: 0,
      belum_siap: 0,
    },
    meta: readMeta(payload.meta, page, perPage, items.length),
  };
}

export async function getKonfirmasi(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}`);

  return data?.data ?? null;
}

export async function getRiwayatKonfirmasi(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}/riwayat`);

  return data?.data ?? { lamaran_id: id, riwayat: [] };
}

export async function terimaLamaran(id, payload) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/terima`, payload);

  return data;
}

export async function tolakLamaran(id, alasan) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/tolak`, { alasan });

  return data;
}

export async function listOpsiLowongan() {
  const first = await listLowongan({ perPage: 50, page: 1 });
  const items = [...first.items];

  for (let page = 2; page <= first.meta.lastPage; page += 1) {
    const next = await listLowongan({ perPage: 50, page });
    items.push(...next.items);
  }

  return { items, total: first.meta.total };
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
