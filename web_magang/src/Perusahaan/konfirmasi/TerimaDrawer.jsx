import { useEffect, useState } from "react";
import { CalendarDays, CircleAlert, Loader2, X } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import TextField from "../../Auth/components/TextField";
import DatePicker from "../../components/ui/DatePicker";
import TextAreaField from "../../components/ui/TextAreaField";
import { parseValidationError } from "../../lib/validationError";
import { terimaLamaran } from "./api";
import { defaultTerimaForm } from "./constants";
import { buildTerimaPayload, validateTerima } from "./validation";

const knownFields = new Set(Object.keys(defaultTerimaForm()));

export default function TerimaDrawer({ lamaranId, onClose, onSaved }) {
  const [values, setValues] = useState(defaultTerimaForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleClose = () => {
    if (!saving) onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateTerima(values);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = await terimaLamaran(lamaranId, buildTerimaPayload(values));
      onSaved(payload);
    } catch (error) {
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
        aria-label="Tutup formulir penerimaan"
        onClick={handleClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />

      <div className="absolute inset-y-0 right-0 flex w-full max-w-[620px] flex-col bg-cream shadow-[0_0_60px_-10px_rgba(10,28,19,0.5)]">
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.14em] text-moss/70 uppercase">
              Konfirmasi penerimaan
            </p>
            <h2 className="mt-1 text-[17px] font-extrabold tracking-tight text-ink">
              Terima siswa
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-moss">
              Status lamaran akan menjadi diterima dan surat penerimaan dibuat otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            aria-label="Tutup formulir penerimaan"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/70 text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {formError && (
              <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                {formError}
              </p>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-700/15 bg-emerald-50 px-3.5 py-3">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <p className="text-[11.5px] leading-relaxed font-semibold text-emerald-900">
                Pastikan tanggal dan data penandatangan sudah benar. Data ini akan digunakan pada
                surat penerimaan magang.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <DatePicker
                id="terima-tanggal-mulai"
                label="Tanggal mulai magang"
                value={values.tanggal_mulai}
                onChange={(value) => updateField("tanggal_mulai", value)}
                error={fieldErrors.tanggal_mulai}
              />
              <DatePicker
                id="terima-tanggal-selesai"
                label="Tanggal selesai magang"
                value={values.tanggal_selesai}
                onChange={(value) => updateField("tanggal_selesai", value)}
                error={fieldErrors.tanggal_selesai}
              />
              <TextField
                id="terima-nama-penandatangan"
                label="Nama penandatangan"
                value={values.nama_penandatangan}
                onChange={(event) => updateField("nama_penandatangan", event.target.value)}
                maxLength={150}
                error={fieldErrors.nama_penandatangan}
              />
              <TextField
                id="terima-jabatan-penandatangan"
                label="Jabatan penandatangan"
                value={values.jabatan_penandatangan}
                onChange={(event) => updateField("jabatan_penandatangan", event.target.value)}
                maxLength={100}
                error={fieldErrors.jabatan_penandatangan}
              />
              <TextField
                id="terima-lokasi"
                label="Lokasi surat"
                hint="Opsional."
                value={values.lokasi}
                onChange={(event) => updateField("lokasi", event.target.value)}
                maxLength={255}
                error={fieldErrors.lokasi}
              />
              <TextField
                id="terima-nama-pembimbing"
                label="Nama pembimbing"
                hint="Opsional."
                value={values.nama_pembimbing}
                onChange={(event) => updateField("nama_pembimbing", event.target.value)}
                maxLength={150}
                error={fieldErrors.nama_pembimbing}
              />
              <TextField
                id="terima-kontak-pembimbing"
                label="Kontak pembimbing"
                hint="Opsional."
                value={values.kontak_pembimbing}
                onChange={(event) => updateField("kontak_pembimbing", event.target.value)}
                maxLength={100}
                error={fieldErrors.kontak_pembimbing}
              />
            </div>

            <TextAreaField
              id="terima-catatan"
              label="Catatan internal"
              hint="Opsional. Catatan ini tampil pada riwayat keputusan perusahaan."
              rows={3}
              maxLength={1000}
              value={values.catatan}
              onChange={(event) => updateField("catatan", event.target.value)}
              error={fieldErrors.catatan}
            />

            <TextAreaField
              id="terima-catatan-surat"
              label="Catatan pada surat"
              hint="Opsional. Teks ini akan dicetak pada surat penerimaan."
              rows={3}
              maxLength={1000}
              value={values.catatan_surat}
              onChange={(event) => updateField("catatan_surat", event.target.value)}
              error={fieldErrors.catatan_surat}
            />

            <FieldError id="terima-status-error">{fieldErrors.status}</FieldError>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-ink/5 px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              {saving ? "Memproses..." : "Terima & kirim surat"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
