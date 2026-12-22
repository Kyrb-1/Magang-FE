export const statusOptions = [
  { value: "aktif", label: "Aktif" },
  { value: "nonaktif", label: "Nonaktif" },
];

export const genderOptions = [
  { value: "Laki-laki", label: "Laki-laki" },
  { value: "Perempuan", label: "Perempuan" },
];

export const emptySiswaForm = {
  nama_lengkap: "",
  nis: "",
  jenis_kelamin: "Laki-laki",
  kelas: "",
  jurusan: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  email: "",
  username: "",
  no_telepon: "",
  status: "aktif",
  alamat: "",
  password: "",
  password_confirmation: "",
};

export function toSiswaForm(siswa) {
  return {
    nama_lengkap: siswa?.nama_lengkap ?? "",
    nis: siswa?.nis ?? "",
    jenis_kelamin: siswa?.jenis_kelamin ?? "Laki-laki",
    kelas: siswa?.kelas ?? "",
    jurusan: siswa?.jurusan ?? "",
    tempat_lahir: siswa?.tempat_lahir ?? "",
    tanggal_lahir: siswa?.tanggal_lahir ?? "",
    email: siswa?.akun?.email ?? "",
    username: siswa?.akun?.username ?? "",
    no_telepon: siswa?.no_telepon ?? siswa?.akun?.no_telepon ?? "",
    status: siswa?.akun?.status ?? "aktif",
    alamat: siswa?.alamat ?? "",
    password: "",
    password_confirmation: "",
  };
}
