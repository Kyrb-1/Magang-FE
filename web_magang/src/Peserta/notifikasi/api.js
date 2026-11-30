import api from "../../lib/api";

const ENDPOINT = "/peserta/notifikasi";

export async function getNotifikasi(params = {}) {
  const { data } = await api.get(ENDPOINT, {
    params: Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== "" && value !== false && value !== null && value !== undefined),
    ),
  });

  const payload = data.data ?? {};

  return {
    items: payload.items ?? [],
    meta: payload.meta ?? null,
  };
}

export async function bacaNotifikasi(id) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/baca`);

  return data;
}

export async function bacaSemuaNotifikasi() {
  const { data } = await api.patch(`${ENDPOINT}/baca-semua`);

  return data;
}
