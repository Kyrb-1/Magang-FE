import api from "../../lib/api";
import { normalizePhone } from "../../Auth/validation";

const ENDPOINT = "/admin/siswa";
const SEARCH_ENDPOINT = "/admin/siswa/cari";

const TEXT_FIELDS = [
  "nama_lengkap",
  "nis",
  "jenis_kelamin",
  "kelas",
  "jurusan",
  "tempat_lahir",
  "tanggal_lahir",
  "email",
  "username",
  "no_telepon",
  "status",
  "alamat",
];

function apiOrigin() {
  return (api.defaults.baseURL ?? "").replace(/\/api\/?$/, "");
}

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

  TEXT_FIELDS.forEach((field) => {
    const value = values[field] ?? "";
    payload.append(field, field === "no_telepon" ? normalizePhone(value) : value);
  });

  if (values.password) {
    payload.append("password", values.password);
    payload.append("password_confirmation", values.password_confirmation);
  }

  return payload;
}

export async function uploadSiswaFoto(id, file) {
  const payload = new FormData();
  payload.append("foto", file);

  const { data } = await api.post(`${ENDPOINT}/${id}/foto`, payload);
  return data.data;
}

export async function updateSiswa(id, payload) {
  const { data } = await api.post(`${ENDPOINT}/${id}`, payload);
  return data;
}

export async function deleteSiswa(id) {
  const { data } = await api.delete(`${ENDPOINT}/${id}`);
  return data;
}

export function resolveFotoUrl(siswa) {
  if (!siswa?.foto) return null;

  return `${apiOrigin()}/storage/${siswa.foto}`;
}
