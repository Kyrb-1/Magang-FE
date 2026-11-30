import api from "../../lib/api";
import { listLowongan } from "../lowongan/api";

const ENDPOINT = "/perusahaan/lowongan";

export async function listPendaftarLowongan(lowonganId, { status, perPage, page } = {}) {
  const params = { per_page: perPage, page };

  if (status) params.status = status;

  const { data } = await api.get(`${ENDPOINT}/${lowonganId}/pendaftar`, { params });
  const items = Array.isArray(data.data) ? data.data.filter(Boolean) : [];

  return {
    items,
    meta: readMeta(data.meta, page, perPage, items.length),
  };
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
    page: Number(meta.current_page ?? meta.halaman ?? page ?? 1),
    lastPage: Number(meta.last_page ?? meta.terakhir ?? 1),
    perPage: Number(meta.per_page ?? perPage),
  };
}
