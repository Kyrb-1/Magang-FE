import api from "../../lib/api";
import { normalisasiTelepon } from "../../lib/profilSiswa";
import { resolveStorageUrl } from "../../lib/storage";
import { normalisasiProfil } from "./constants";

const ENDPOINT = "/peserta/profil";
const REFERENSI_ENDPOINT = "/referensi";

function susunPayload(values) {
  return Object.fromEntries(
    Object.entries(values).map(([kunci, nilai]) => {
      if (kunci === "no_telepon") return [kunci, normalisasiTelepon(nilai)];
      if (kunci.startsWith("password")) return [kunci, nilai];
      if (kunci === "kelas" || kunci === "jurusan") {
        return [kunci, String(nilai ?? "").trim().toUpperCase()];
      }

      return [kunci, typeof nilai === "string" ? nilai.trim() : nilai];
    }),
  );
}

export async function getProfilPeserta() {
  const { data } = await api.get(ENDPOINT);

  return data.data ?? null;
}

async function cariReferensi(endpoint, query, label) {
  const { data } = await api.get(`${REFERENSI_ENDPOINT}/${endpoint}`, {
    params: { q: query, limit: 10 },
  });

  if (data?.status === false) {
    throw new Error(data.message ?? `Pilihan ${label} gagal dimuat.`);
  }

  if (!Array.isArray(data?.data)) {
    throw new Error(`Respons pilihan ${label} dari server tidak valid.`);
  }

  return data.data;
}

export function cariWilayah(query) {
  return cariReferensi("wilayah", query, "wilayah");
}

export function cariSekolah(query) {
  return cariReferensi("sekolah", query, "sekolah");
}

export async function simpanProfilPeserta(values, { baru = false } = {}) {
  const payload = susunPayload(values);
  const { data } = baru
    ? await api.post(ENDPOINT, payload)
    : await api.put(ENDPOINT, payload);

  return data;
}

export async function unggahFotoProfil(file) {
  const form = new FormData();
  form.append("foto", file);

  const { data } = await api.post(`${ENDPOINT}/foto`, form);

  return data;
}

export async function getPilihanTahunAjaran() {
  const { data } = await api.get("/peserta/pilihan-tahun-ajaran");

  return Array.isArray(data?.data) ? data.data : [];
}

function pathFotoProfil(data) {
  if (data?.foto_url) return data.foto_url;

  const foto = data?.foto;

  if (!foto) return null;

  const teks = String(foto);

  if (teks.startsWith("/") || /^https?:\/\//i.test(teks)) return teks;

  return teks.startsWith("storage/") ? teks : `storage/${teks}`;
}

export function resolveFotoProfil(profil) {
  const data = normalisasiProfil(profil) ?? profil;

  return resolveStorageUrl(pathFotoProfil(data));
}
