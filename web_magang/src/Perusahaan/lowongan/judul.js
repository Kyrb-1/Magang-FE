export function bacaJudulLowongan(lowongan) {
  if (!lowongan) return "";

  const kandidat = [lowongan.judul, lowongan.posisi, lowongan.nama_posisi];
  const nilai = kandidat.find((item) => typeof item === "string" && item.trim());

  return nilai ? nilai.trim() : "";
}

export function petaJudulLowongan(items) {
  const peta = new Map();

  (items ?? []).forEach((item) => {
    if (item?.id === null || item?.id === undefined) return;

    const judul = bacaJudulLowongan(item);

    if (judul) peta.set(String(item.id), judul);
  });

  return peta;
}

export function cariJudulLowongan(peta, lowongan) {
  const langsung = bacaJudulLowongan(lowongan);

  if (langsung) return langsung;
  if (lowongan?.id === null || lowongan?.id === undefined) return "";

  return peta?.get(String(lowongan.id)) ?? "";
}
