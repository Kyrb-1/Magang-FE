export function validateTerima(values) {
  const errors = {};
  const nama = (values.nama_penandatangan ?? "").trim();
  const jabatan = (values.jabatan_penandatangan ?? "").trim();
  const lokasi = (values.lokasi ?? "").trim();
  const pembimbing = (values.nama_pembimbing ?? "").trim();
  const kontak = (values.kontak_pembimbing ?? "").trim();
  const catatan = (values.catatan ?? "").trim();
  const catatanSurat = (values.catatan_surat ?? "").trim();

  if (!values.tanggal_mulai) {
    errors.tanggal_mulai = "Tanggal mulai magang wajib diisi.";
  }

  if (!values.tanggal_selesai) {
    errors.tanggal_selesai = "Tanggal selesai magang wajib diisi.";
  } else if (values.tanggal_mulai && values.tanggal_selesai < values.tanggal_mulai) {
    errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
  }

  if (!nama) errors.nama_penandatangan = "Nama penandatangan surat wajib diisi.";
  else if (nama.length > 150) errors.nama_penandatangan = "Nama penandatangan maksimal 150 karakter.";

  if (!jabatan) errors.jabatan_penandatangan = "Jabatan penandatangan surat wajib diisi.";
  else if (jabatan.length > 100) errors.jabatan_penandatangan = "Jabatan maksimal 100 karakter.";

  if (lokasi.length > 255) errors.lokasi = "Lokasi maksimal 255 karakter.";
  if (pembimbing.length > 150) errors.nama_pembimbing = "Nama pembimbing maksimal 150 karakter.";
  if (kontak.length > 100) errors.kontak_pembimbing = "Kontak pembimbing maksimal 100 karakter.";
  if (catatan.length > 1000) errors.catatan = "Catatan maksimal 1000 karakter.";
  if (catatanSurat.length > 1000) errors.catatan_surat = "Catatan surat maksimal 1000 karakter.";

  return errors;
}

export function buildTerimaPayload(values) {
  return {
    tanggal_mulai: values.tanggal_mulai,
    tanggal_selesai: values.tanggal_selesai,
    nama_penandatangan: values.nama_penandatangan.trim(),
    jabatan_penandatangan: values.jabatan_penandatangan.trim(),
    lokasi: values.lokasi.trim() || null,
    nama_pembimbing: values.nama_pembimbing.trim() || null,
    kontak_pembimbing: values.kontak_pembimbing.trim() || null,
    catatan: values.catatan.trim() || null,
    catatan_surat: values.catatan_surat.trim() || null,
  };
}
