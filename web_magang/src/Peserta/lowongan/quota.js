function toJumlah(value) {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

export function bacaKuota(lowongan) {
  const kuota = toJumlah(lowongan?.kuota ?? lowongan?.jumlah_kuota);
  const sisaServer = toJumlah(lowongan?.sisa_kuota ?? lowongan?.sisa);
  const terisiServer = toJumlah(
    lowongan?.terisi ?? lowongan?.jumlah_terisi ?? lowongan?.kuota_terisi,
  );
  const punyaKuota = kuota !== null && kuota > 0;
  const terisiDariSisa =
    punyaKuota && sisaServer !== null && sisaServer < kuota
      ? Math.max(kuota - sisaServer, 0)
      : null;
  const terisi = terisiServer ?? terisiDariSisa ?? 0;
  const sisa =
    terisiServer !== null && punyaKuota
      ? Math.max(kuota - terisiServer, 0)
      : sisaServer ?? (punyaKuota ? Math.max(kuota - terisi, 0) : null);
  const penuhServer = lowongan?.kuota_penuh;

  return {
    kuota,
    terisi,
    sisa,
    terisiDiketahui: terisiServer !== null || terisiDariSisa !== null,
    diketahui: punyaKuota,
    penuh: typeof penuhServer === "boolean" ? penuhServer : sisa !== null && sisa <= 0,
  };
}
