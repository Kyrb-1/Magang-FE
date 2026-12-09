import api from "../../lib/api";

const ENDPOINT = "/admin/pendaftaran";

const emptyRingkasan = {
  total: 0,
  menunggu: 0,
  diterima: 0,
  ditolak: 0,
  dibatalkan: 0,
};

export async function listPendaftaran({ search, status, perPage, page } = {}) {
  const params = { per_page: perPage, page };

  if (search) params.q = search;
  if (status) params.status = status;

  const { data } = await api.get(ENDPOINT, { params });
  const items = Array.isArray(data.data) ? data.data : [];

  return {
    items,
    ringkasan: readRingkasan(data.ringkasan),
    meta: readMeta(data.meta, page, perPage, items.length),
  };
}

export async function getPendaftaran(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}`);

  return data.data ?? null;
}

function readRingkasan(ringkasan) {
  if (!ringkasan) return emptyRingkasan;

  return Object.fromEntries(
    Object.keys(emptyRingkasan).map((key) => [key, Number(ringkasan[key] ?? 0)]),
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
