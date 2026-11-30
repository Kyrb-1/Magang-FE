const urutanStatus = {
  aktif: 0,
  belum: 1,
  ditutup: 2,
};

export function statusLowongan(lowongan) {
  if (lowongan?.belum_dibuka) return "belum";

  return lowongan?.status === "aktif" ? "aktif" : "ditutup";
}

export function peringkatStatus(lowongan) {
  return urutanStatus[statusLowongan(lowongan)] ?? urutanStatus.ditutup;
}
