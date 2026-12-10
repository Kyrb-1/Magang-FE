import api from "../../lib/api";
import { resolveFotoUrl } from "../../lib/profilePhoto";
export { resolveFotoUrl };

const ENDPOINT = "/admin/siswa";
const SEARCH_ENDPOINT = "/admin/siswa/cari";

const FIELD_AKADEMIK = ["nis", "jurusan", "status"];

export async function listSiswa({ search, kelas, jurusan, perPage, page }) {
  const params = { per_page: perPage, page };

  if (kelas) params.kelas = kelas;
  if (jurusan) params.jurusan = jurusan;
  if (search) params.q = search;

  const { data } = await api.get(search ? SEARCH_ENDPOINT : ENDPOINT, { params });

  const items = data.data ?? [];

  return {
    items,
    meta:
      data.meta ??
      { current_page: 1, last_page: 1, per_page: items.length, total: items.length },
  };
}

export async function getSiswa(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}`);
  return data.data;
}

export function buildSiswaPayload(values) {
  const payload = new FormData();
  payload.append("_method", "PUT");

  FIELD_AKADEMIK.forEach((field) => {
    payload.append(field, values[field] ?? "");
  });

  if (values.password) {
    payload.append("password", values.password);
    payload.append("password_confirmation", values.password_confirmation);
  }

  return payload;
}

export async function updateSiswa(id, payload) {
  const { data } = await api.post(`${ENDPOINT}/${id}`, payload);
  return data;
}

export async function deleteSiswa(id) {
  const { data } = await api.delete(`${ENDPOINT}/${id}`);
  return data;
}
