import api from "../../lib/api";

export async function getRiwayatLamaran(params = {}) {
  const { data } = await api.get("/peserta/lamaran/riwayat", {
    params: Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined),
    ),
  });

  const payload = data.data ?? {};

  return {
    items: payload.items ?? [],
    meta: payload.meta ?? null,
  };
}

export async function batalLamaran(id) {
  const { data } = await api.patch(`/peserta/lamaran/${id}/batal`);

  return data;
}

const ENDPOINT = "/peserta/lowongan";

export async function getFormLamaran(lowonganId) {
  const { data } = await api.get(`${ENDPOINT}/${lowonganId}/form-lamaran`);

  return data.data ?? null;
}

export async function kirimLamaran(lowonganId, files, motivasi = "") {
  const form = new FormData();

  Object.entries(files).forEach(([key, file]) => {
    if (file) form.append(key, file);
  });

  if (motivasi) form.append("motivasi", motivasi);

  const { data } = await api.post(`${ENDPOINT}/${lowonganId}/lamar`, form);

  return data;
}

export async function getTimelineLamaran(lamaranId) {
  const { data } = await api.get(`/peserta/lamaran/${lamaranId}/timeline`);

  return data.data ?? null;
}