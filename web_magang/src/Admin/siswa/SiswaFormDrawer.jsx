import { useEffect, useMemo, useState } from "react";
import { Building2, CircleAlert, Loader2, UserRound, X } from "lucide-react";
import PasswordField from "../../Auth/components/PasswordField";
import TextField from "../../Auth/components/TextField";
import PhotoPreviewDialog from "../../components/ui/PhotoPreviewDialog";
import SelectInput from "../../components/ui/SelectInput";
import { formatTanggal } from "../../lib/format";
import { parseValidationError } from "../../lib/validationError";
import { KELAS_PESERTA, jurusanOptions } from "../../Peserta/profil/constants";
import { buildSiswaPayload, getSiswa, resolveFotoUrl, updateSiswa } from "./api";
import { emptySiswaForm, statusOptions, toSiswaForm } from "./constants";
import { validateSiswa } from "./validation";

function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-2xl bg-cream-deep/60" />
      ))}
    </div>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div className="rounded-xl border border-ink/5 bg-cream/40 px-3.5 py-2.5">
      <p className="text-[10.5px] font-bold tracking-[0.08em] text-moss/70 uppercase">{label}</p>
      <p className="mt-0.5 text-[13px] font-semibold break-words text-ink">{value || "—"}</p>
    </div>
  );
}

export default function SiswaFormDrawer({ siswaId, onClose, onSaved }) {
  const [values, setValues] = useState(emptySiswaForm);
  const [detail, setDetail] = useState(null);
  const [remoteFoto, setRemoteFoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fotoOpen, setFotoOpen] = useState(false);
  const [fotoRusak, setFotoRusak] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;

    getSiswa(siswaId)
      .then((siswa) => {
        if (!active) return;
        setValues(toSiswaForm(siswa));
        setDetail(siswa);
        setRemoteFoto(resolveFotoUrl(siswa));
        setFotoRusak(false);
      })
      .catch(() => {
        if (active) setFormError("Detail siswa gagal dimuat. Tutup lalu coba lagi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [siswaId]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateSiswa(values);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      await updateSiswa(siswaId, buildSiswaPayload(values));
      onSaved("Data siswa berhasil diperbarui.");
    } catch (error) {
      const parsed = parseValidationError(error);
      const knownFields = new Set(Object.keys(emptySiswaForm));
      const entries = Object.entries(parsed.fields);
      const mapped = entries.filter(([field]) => knownFields.has(field));
      const unmapped = entries
        .filter(([field]) => !knownFields.has(field))
        .map(([field]) => field);

      setFieldErrors(Object.fromEntries(mapped));

      if (unmapped.length > 0) {
        setFormError(`${parsed.message} Field ditolak backend: ${unmapped.join(", ")}.`);
      } else if (mapped.length === 0) {
        setFormError(parsed.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const preview = fotoRusak ? null : remoteFoto;
  const keteranganFoto = fotoRusak
    ? "Foto gagal dimuat. File mungkin tidak tersedia di server."
    : remoteFoto
      ? "Foto diunggah dan diubah oleh siswa melalui halaman profil."
      : "Siswa belum mengunggah foto. Foto dikelola siswa melalui halaman profil.";
  const opsiJurusan = useMemo(() => {
    const jurusan = values.jurusan;

    if (jurusan && !jurusanOptions.some((option) => option.value === jurusan)) {
      return [{ value: jurusan, label: jurusan }, ...jurusanOptions];
    }

    return jurusanOptions;
  }, [values.jurusan]);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup formulir"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col bg-cream shadow-[0_0_60px_-10px_rgba(10,28,19,0.5)]">
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.14em] text-moss/70 uppercase">
              Data siswa
            </p>
            <h2 className="mt-1 text-[17px] font-extrabold tracking-tight text-ink">
              Data akademik siswa
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/70 text-moss transition hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {loading ? (
              <FormSkeleton />
            ) : (
              <>
                {formError && (
                  <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    {formError}
                  </p>
                )}

                <div className="flex items-center gap-4 rounded-2xl border border-ink/5 bg-white/60 p-3.5">
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-cream-deep text-moss">
                    {preview ? (
                      <button
                        type="button"
                        onClick={() => setFotoOpen(true)}
                        aria-label="Perbesar foto siswa"
                        className="size-full cursor-zoom-in"
                      >
                        <img
                          src={preview}
                          alt=""
                          className="size-full object-cover"
                          onError={() => setFotoRusak(true)}
                        />
                      </button>
                    ) : (
                      <UserRound className="size-7" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-ink">Foto siswa</p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-moss">
                      {keteranganFoto}
                    </p>
                  </div>
                </div>

                {detail?.tempat_magang && (
                  <div className="rounded-2xl border border-emerald-700/15 bg-emerald-50/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-emerald-900">
                      <Building2 className="size-4" aria-hidden="true" />
                      Penempatan magang
                    </p>
                    <p className="mt-1.5 text-[12.5px] font-bold text-ink">
                      {detail.tempat_magang.posisi || "—"}
                    </p>
                    <p className="text-[11.5px] text-moss">
                      {[detail.tempat_magang.nama_perusahaan, detail.tempat_magang.lokasi]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                    <p className="mt-1 text-[11.5px] text-moss">
                      {formatTanggal(detail.tempat_magang.tanggal_mulai)} –{" "}
                      {formatTanggal(detail.tempat_magang.tanggal_selesai)}
                    </p>
                  </div>
                )}

                <div className="rounded-2xl border border-ink/5 bg-white/60 p-4">
                  <p className="text-[12.5px] font-bold text-ink">Data akademik</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="siswa-nis"
                      label="NIS"
                      value={values.nis}
                      onChange={(event) => updateField("nis", event.target.value)}
                      error={fieldErrors.nis}
                    />
                    <SelectInput
                      id="siswa-status"
                      label="Status akun"
                      value={values.status}
                      onChange={(value) => updateField("status", value)}
                      options={statusOptions}
                      error={fieldErrors.status}
                    />
                    <TextField
                      id="siswa-kelas"
                      label="Kelas"
                      value={values.kelas || KELAS_PESERTA}
                      readOnly
                      aria-readonly="true"
                      className="h-12 w-full cursor-not-allowed rounded-2xl border border-ink/12 bg-cream/50 pr-4 pl-4 text-[14px] text-moss"
                    />
                    <SelectInput
                      id="siswa-jurusan"
                      label="Jurusan"
                      value={values.jurusan}
                      onChange={(value) => updateField("jurusan", value)}
                      options={opsiJurusan}
                      error={fieldErrors.jurusan}
                      placeholder="Pilih jurusan"
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-moss">
                    Menonaktifkan akun akan mengakhiri semua sesi login siswa.
                  </p>
                </div>

                <div className="rounded-2xl border border-ink/5 bg-white/60 p-4">
                  <p className="text-[12.5px] font-bold text-ink">Data pribadi siswa</p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <ReadOnlyField label="Nama lengkap" value={values.nama_lengkap} />
                    <ReadOnlyField label="Email" value={values.email} />
                    <ReadOnlyField label="Username" value={values.username} />
                    <ReadOnlyField label="Jenis kelamin" value={values.jenis_kelamin} />
                    <ReadOnlyField label="Tempat lahir" value={values.tempat_lahir} />
                    <ReadOnlyField label="Tanggal lahir" value={formatTanggal(values.tanggal_lahir)} />
                    <ReadOnlyField label="No. telepon" value={values.no_telepon} />
                  </div>
                  <div className="mt-2.5">
                    <ReadOnlyField label="Alamat" value={values.alamat} />
                  </div>
                </div>

                <div className="rounded-2xl border border-ink/5 bg-white/60 p-3.5">
                  <p className="text-[12.5px] font-bold text-ink">Atur ulang kata sandi</p>
                  <p className="mt-0.5 mb-3 text-[11.5px] leading-relaxed text-moss">
                    Kosongkan jika tidak ingin mengubah. Mengganti kata sandi akan mengakhiri semua
                    sesi login siswa.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <PasswordField
                      id="siswa-password"
                      label="Kata sandi baru"
                      autoComplete="new-password"
                      value={values.password}
                      onChange={(event) => updateField("password", event.target.value)}
                      error={fieldErrors.password}
                    />
                    <PasswordField
                      id="siswa-password-confirmation"
                      label="Ulangi kata sandi"
                      autoComplete="new-password"
                      value={values.password_confirmation}
                      onChange={(event) =>
                        updateField("password_confirmation", event.target.value)
                      }
                      error={fieldErrors.password_confirmation}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-ink/5 px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              {saving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </form>
      </div>

      {fotoOpen && preview && (
        <PhotoPreviewDialog src={preview} onClose={() => setFotoOpen(false)} />
      )}
    </div>
  );
}
