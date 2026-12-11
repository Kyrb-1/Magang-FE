import api from "../lib/api";
import { resolveStorageUrl } from "../lib/storage";

const ENDPOINT = "/perusahaan/profil";
const AKUN_ENDPOINT = "/perusahaan";

export function resolveLogoUrl(profil) {
  return resolveStorageUrl(profil?.logo_url ?? profil?.logo);
}

export async function getProfilPerusahaan() {
  const { data } = await api.get(ENDPOINT);

  return data.data;
}

export async function updateProfilPerusahaan(payload) {
  const { data } = await api.put(ENDPOINT, payload);

  return data;
}

export async function uploadLogoPerusahaan(file) {
  const form = new FormData();
  form.append("logo", file);

  const { data } = await api.post(`${ENDPOINT}/logo`, form);

  return data;
}

export async function ubahEmailPerusahaan(values) {
  const { data } = await api.put(`${AKUN_ENDPOINT}/email`, {
    email: values.email.trim(),
    password: values.password,
  });

  return data;
}

export async function ubahPasswordPerusahaan(values) {
  const { data } = await api.put(`${AKUN_ENDPOINT}/password`, {
    password_lama: values.currentPassword,
    password: values.newPassword,
    password_confirmation: values.confirmPassword,
  });

  return data;
}

export async function hapusAkunPerusahaan(password) {
  const { data } = await api.delete(`${AKUN_ENDPOINT}/akun`, {
    data: { password },
  });

  return data;
}
