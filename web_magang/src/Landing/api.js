import api from "../lib/api";

const ENDPOINT = "/lowongan/publik";

export async function listLowonganPublik() {
  const { data } = await api.get(ENDPOINT);

  if (!Array.isArray(data?.data)) {
    throw new Error("Respons daftar lowongan publik tidak valid.");
  }

  return data.data;
}
