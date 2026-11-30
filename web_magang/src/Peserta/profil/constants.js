import { labelDataSiswa } from "../../lib/profilSiswa";

export const KELAS_PESERTA = "XII";

const kunciDataProfil = [
  "nama_lengkap",
  "nis",
  "nisn",
  "jenis_kelamin",
  "tempat_lahir",
  "tanggal_lahir",
  "alamat",
  "no_telepon",
  "asal_sekolah",
  "jurusan",
  "kelas",
  "tahun_ajaran",
];

const kunciPembungkus = ["siswa", "profile", "profil", "data"];

const kosong = (nilai) => nilai === undefined || nilai === null || nilai === "";

function punyaDataProfil(nilai) {
  if (!nilai || typeof nilai !== "object" || Array.isArray(nilai)) return false;

  return kunciDataProfil.some((kunci) => !kosong(nilai[kunci]));
}

function anakProfil(nilai) {
  if (!nilai || typeof nilai !== "object" || Array.isArray(nilai)) return null;

  return (
    kunciPembungkus
      .map((kunci) => nilai[kunci])
      .find((anak) => anak && typeof anak === "object" && !Array.isArray(anak)) ?? null
  );
}

function cariSumberProfil(profil) {
  let sumber = profil;
  let terakhir = profil;
  const dikunjungi = new Set();

  while (sumber && typeof sumber === "object" && !dikunjungi.has(sumber)) {
    dikunjungi.add(sumber);
    terakhir = sumber;

    if (punyaDataProfil(sumber)) break;

    sumber = anakProfil(sumber);
  }

  return terakhir;
}

function cariNilaiProfil(profil, kunci) {
  let sumber = profil;
  const dikunjungi = new Set();

  while (sumber && typeof sumber === "object" && !dikunjungi.has(sumber)) {
    dikunjungi.add(sumber);

    if (!kosong(sumber[kunci])) return sumber[kunci];

    sumber = anakProfil(sumber);
  }

  return undefined;
}

export function normalisasiProfil(profil) {
  if (Array.isArray(profil)) {
    return profil.length > 0 ? normalisasiProfil(profil[0]) : null;
  }

  if (!profil || typeof profil !== "object") return null;

  const sumber = cariSumberProfil(profil);
  const dataPribadi = cariNilaiProfil(profil, "data_pribadi") ?? {};
  const dataAkademik = cariNilaiProfil(profil, "data_akademik") ?? {};

  return {
    ...sumber,
    ...dataPribadi,
    ...dataAkademik,
    id: cariNilaiProfil(profil, "id") ?? sumber.id,
    akun: cariNilaiProfil(profil, "akun") ?? sumber.akun,
    akademik: { ...sumber.akademik, ...dataAkademik },
    foto_url: sumber.foto_url ?? dataPribadi.foto_url ?? cariNilaiProfil(profil, "foto_url"),
    foto: sumber.foto ?? dataPribadi.foto ?? cariNilaiProfil(profil, "foto"),
  };
}

export function sudahPunyaProfil(profil) {
  const data = normalisasiProfil(profil) ?? profil;

  if (data?.profil_sudah_dibuat === true) return true;
  if (data?.profil_sudah_dibuat === false) return false;

  return Boolean(data?.id) || punyaDataProfil(data);
}

function keTanggalInput(value) {
  if (!value) return "";

  return String(value).slice(0, 10);
}

export function toProfilForm(profil) {
  const data = normalisasiProfil(profil) ?? profil;
  const akademik = data?.akademik ?? {};

  return {
    nama_lengkap: data?.nama_lengkap ?? "",
    nis: data?.nis ?? "",
    nisn: data?.nisn ?? "",
    jenis_kelamin: data?.jenis_kelamin ?? "",
    tempat_lahir: data?.tempat_lahir ?? "",
    tanggal_lahir: keTanggalInput(data?.tanggal_lahir),
    no_telepon: data?.no_telepon ?? data?.akun?.no_telepon ?? "",
    alamat: data?.alamat ?? "",
    asal_sekolah: data?.asal_sekolah ?? akademik.sekolah ?? "",
    jurusan: data?.jurusan ?? akademik.jurusan ?? "",
    kelas: KELAS_PESERTA,
    tahun_ajaran: data?.tahun_ajaran ?? akademik.tahun_ajaran ?? "",
  };
}

export function gabungProfilDanDraft(profil, draft) {
  const nilai = toProfilForm(profil);

  if (!draft) return nilai;

  return Object.fromEntries(
    Object.keys(nilai).map((kunci) => {
      const dariServer = nilai[kunci];
      const dariDraft = draft[kunci];

      return [kunci, String(dariServer ?? "").trim() ? dariServer : (dariDraft ?? dariServer)];
    }),
  );
}

export const genderOptions = [
  { value: "Laki-laki", label: "Laki-laki" },
  { value: "Perempuan", label: "Perempuan" },
];

export const jurusanOptions = [
  { value: "PPLG", label: "PPLG" },
  { value: "DKV", label: "DKV" },
  { value: "BC", label: "BC" },
  { value: "TKJT", label: "TKJT" },
];

export const emptyProfilForm = {
  nama_lengkap: "",
  nis: "",
  nisn: "",
  jenis_kelamin: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  no_telepon: "",
  alamat: "",
  asal_sekolah: "",
  jurusan: "",
  kelas: KELAS_PESERTA,
  tahun_ajaran: "",
};

export const labelProfil = labelDataSiswa;

export const fieldProfil = Object.keys(emptyProfilForm);

export function susunOpsiTahunAjaran(daftar = [], nilaiTerpilih = "") {
  const unik = new Set(daftar.filter((item) => typeof item === "string" && item.trim()));

  if (nilaiTerpilih) unik.add(nilaiTerpilih);

  return Array.from(unik)
    .sort()
    .map((value) => ({ value, label: value }));
}
