
import api from "../../lib/api";

const ENDPOINT = "/perusahaan/lowongan";

export async function listLowongan({ search, status, perPage, page } = {}) {
  const params = { per_page: perPage, page };

  if (search) params.search = search;
  if (status) params.status = status;

  const { data } = await api.get(ENDPOINT, { params });
  const items = Array.isArray(data.data) ? data.data : [];

  return {
    items,
    meta: readMeta(data.meta, page, perPage, items.length),
  };
}

export async function getLowongan(lowonganId) {
  const { data } = await api.get(`${ENDPOINT}/${lowonganId}`);

  return data.data;
}

export async function createLowongan(payload) {
  const { data } = await api.post(ENDPOINT, payload);

  return data;
}

export async function updateLowongan(lowonganId, payload) {
  const { data } = await api.put(`${ENDPOINT}/${lowonganId}`, payload);

  return data;
}

export async function deleteLowongan(lowonganId) {
  const { data } = await api.delete(`${ENDPOINT}/${lowonganId}`);

  return data;
}

export async function ubahStatusLowongan(lowonganId, status) {
  const { data } = await api.patch(`${ENDPOINT}/${lowonganId}/status`, { status });

  return data;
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
