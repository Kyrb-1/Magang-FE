import { useEffect, useState } from "react";
import { CircleAlert, Loader2, X } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import TextField from "../../Auth/components/TextField";
import DatePicker from "../../components/ui/DatePicker";
import SelectInput from "../../components/ui/SelectInput";
import TextAreaField from "../../components/ui/TextAreaField";
import { parseValidationError } from "../../lib/validationError";
import { jurusanOptions } from "../../Peserta/profil/constants";
import { createLowongan, getLowongan, updateLowongan } from "./api";
import { defaultLowonganForm, tipeKerjaOptions, toLowonganForm } from "./constants";
import { buildLowonganPayload, validateLowongan } from "./validation";

const knownFields = new Set(Object.keys(defaultLowonganForm()));

function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-2xl bg-cream-deep/60" />
      ))}
    </div>
  );
}

export default function LowonganFormDrawer({ lowonganId, onClose, onSaved }) {
  const isEdit = Boolean(lowonganId);
  const [values, setValues] = useState(defaultLowonganForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const optionsJurusan =
    values.jurusan && !jurusanOptions.some((option) => option.value === values.jurusan)
      ? [{ value: values.jurusan, label: values.jurusan }, ...jurusanOptions]
      : jurusanOptions;

  useEffect(() => {
    if (!isEdit) return;

    let active = true;

    getLowongan(lowonganId)
      .then((lowongan) => {
        if (active) setValues(toLowonganForm(lowongan));
      })
      .catch(() => {
        if (active) setFormError("Detail lowongan gagal dimuat. Tutup lalu coba lagi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit, lowonganId]);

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

    const nextErrors = validateLowongan(values);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = buildLowonganPayload(values);

      if (isEdit) {
        await updateLowongan(lowonganId, payload);
        onSaved("Lowongan berhasil diperbarui.");
      } else {
        await createLowongan({ ...payload, status: "buka" });
        onSaved("Lowongan baru berhasil ditambahkan.");
      }
    } catch (error) {
      if (error?.response?.status === 403) {
        setFormError("Akun belum diverifikasi oleh admin. Anda dapat menambah lowongan setelah akun disetujui.");
        return;
      }

      const parsed = parseValidationError(error);
      const entries = Object.entries(parsed.fields);
      const mapped = entries.filter(([field]) => knownFields.has(field));
      const unmapped = entries.filter(([field]) => !knownFields.has(field)).map(([field]) => field);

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

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup formulir"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[600px] flex-col bg-cream shadow-[0_0_60px_-10px_rgba(10,28,19,0.5)]">
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.14em] text-moss/70 uppercase">
              Lowongan perusahaan
            </p>
            <h2 className="mt-1 text-[17px] font-extrabold tracking-tight text-ink">
              {isEdit ? "Ubah lowongan" : "Tambah lowongan"}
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="lowongan-judul"
                    label="Nama posisi"
                    value={values.judul}
                    onChange={(event) => updateField("judul", event.target.value)}
                    error={fieldErrors.judul}
                  />
                  <TextField
                    id="lowongan-bidang"
                    label="Bidang"
                    value={values.bidang}
                    onChange={(event) => updateField("bidang", event.target.value)}
                    error={fieldErrors.bidang}
                  />
                  <TextField
                    id="lowongan-lokasi"
                    label="Lokasi magang"
                    value={values.lokasi}
                    onChange={(event) => updateField("lokasi", event.target.value)}
                    error={fieldErrors.lokasi}
                  />
                  <SelectInput
                    id="lowongan-jurusan"
                    label="Jurusan"
                    value={values.jurusan}
                    onChange={(value) => updateField("jurusan", value)}
                    options={optionsJurusan}
                    error={fieldErrors.jurusan}
                    placeholder="Pilih jurusan"
                  />
                  <SelectInput
                    id="lowongan-tipe-kerja"
                    label="Tipe kerja"
                    value={values.tipe_kerja}
                    onChange={(value) => updateField("tipe_kerja", value)}
                    options={tipeKerjaOptions}
                    error={fieldErrors.tipe_kerja}
                  />
                  <TextField
                    id="lowongan-durasi"
                    label="Durasi (bulan)"
                    type="number"
                    min={1}
                    max={24}
                    value={values.durasi_bulan}
                    onChange={(event) => updateField("durasi_bulan", event.target.value)}
                    error={fieldErrors.durasi_bulan}
                  />
                  <TextField
                    id="lowongan-kuota"
                    label="Kuota peserta"
                    type="number"
                    min={1}
                    max={1000}
                    value={values.kuota}
                    onChange={(event) => updateField("kuota", event.target.value)}
                    error={fieldErrors.kuota}
                  />
                  <DatePicker
                    id="lowongan-tanggal-buka"
                    label="Tanggal buka"
                    value={values.tanggal_buka}
                    onChange={(value) => updateField("tanggal_buka", value)}
                    error={fieldErrors.tanggal_buka}
                  />
                  <DatePicker
                    id="lowongan-tanggal-tutup"
                    label="Tanggal tutup"
                    value={values.tanggal_tutup}
                    onChange={(value) => updateField("tanggal_tutup", value)}
                    error={fieldErrors.tanggal_tutup}
                  />
                </div>

                <TextAreaField
                  id="lowongan-deskripsi"
                  label="Deskripsi pekerjaan"
                  rows={4}
                  value={values.deskripsi}
                  onChange={(event) => updateField("deskripsi", event.target.value)}
                  error={fieldErrors.deskripsi}
                />

                <TextAreaField
                  id="lowongan-persyaratan"
                  label="Persyaratan"
                  rows={4}
                  value={values.persyaratan}
                  onChange={(event) => updateField("persyaratan", event.target.value)}
                  error={fieldErrors.persyaratan}
                />

                <TextAreaField
                  id="lowongan-kualifikasi"
                  label="Kualifikasi tambahan"
                  hint="Opsional. Pisahkan tiap poin dengan baris baru."
                  rows={3}
                  value={values.kualifikasi}
                  onChange={(event) => updateField("kualifikasi", event.target.value)}
                  error={fieldErrors.kualifikasi}
                />

                <TextAreaField
                  id="lowongan-benefit"
                  label="Benefit"
                  hint="Opsional. Contoh: uang saku, sertifikat, fleksibel."
                  rows={3}
                  value={values.benefit}
                  onChange={(event) => updateField("benefit", event.target.value)}
                  error={fieldErrors.benefit}
                />

                <FieldError id="lowongan-status-error">{fieldErrors.status}</FieldError>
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
              {saving ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Tambah lowongan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
