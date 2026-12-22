export const labelDataSiswa = {
  nama_lengkap: "Nama lengkap",
  nis: "NIS",
  nisn: "NISN",
  jenis_kelamin: "Jenis kelamin",
  kelas: "Kelas",
  jurusan: "Jurusan",
  tempat_lahir: "Tempat lahir",
  tanggal_lahir: "Tanggal lahir",
  alamat: "Alamat",
  no_telepon: "No. telepon",
  asal_sekolah: "Asal sekolah",
  tahun_ajaran: "Tahun ajaran",
  email: "Email",
  username: "Username",
  foto: "Foto profil",
  foto_url: "Foto profil",
};

export const fieldWajibProfil = [
  "nama_lengkap",
  "nis",
  "nisn",
  "jenis_kelamin",
  "tempat_lahir",
  "tanggal_lahir",
  "no_telepon",
  "alamat",
  "asal_sekolah",
  "jurusan",
  "kelas",
  "tahun_ajaran",
];

export function labelField(kunci) {
  return labelDataSiswa[kunci] ?? String(kunci).replaceAll("_", " ");
}

export function normalisasiTelepon(nilai) {
  const bersih = String(nilai ?? "").replace(/[\s().-]/g, "");

  if (bersih.startsWith("+62")) return `0${bersih.slice(3)}`;
  if (bersih.startsWith("62")) return `0${bersih.slice(2)}`;

  return bersih;
}

export function isProfilSiswaBelumLengkapError(error) {
  const message = error?.response?.data?.message ?? error?.message;

  return (
    typeof message === "string" &&
    /lengkapi profil siswa|profil siswa belum lengkap|data siswa tidak ditemukan/i.test(message)
  );
}

function uraikanSatuData(item) {
  if (item === null || item === undefined) return null;
  if (typeof item === "string") return labelField(item);

  if (typeof item === "object") {
    const label = item.label ?? item.pesan ?? item.message;
    const kunci = item.field ?? item.key ?? item.nama;

    if (typeof label === "string" && label.trim()) return label;
    if (typeof kunci === "string" && kunci.trim()) return labelField(kunci);

    return null;
  }

  return String(item);
}

export function uraikanDataKurang(data) {
  if (!data) return [];

  if (Array.isArray(data)) {
    return data.map(uraikanSatuData).filter(Boolean);
  }

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([kunci, nilai]) => {
        const pesan = Array.isArray(nilai) ? nilai[0] : nilai;

        return typeof pesan === "string" && pesan.trim() ? pesan : labelField(kunci);
      })
      .filter(Boolean);
  }

  return [String(data)];
}

export function fieldKurang(values) {
  return fieldWajibProfil.filter((kunci) => !String(values?.[kunci] ?? "").trim());
}
