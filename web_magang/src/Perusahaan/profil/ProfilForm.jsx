import { useEffect, useState } from "react";
import { Building2, CircleAlert, Loader2, Upload } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import TextField from "../../Auth/components/TextField";
import PhotoCropDialog from "../../Peserta/profil/PhotoCropDialog";
import { buatPratinjauFoto } from "../../Peserta/profil/storage";
import PhotoPreviewDialog from "../../components/ui/PhotoPreviewDialog";
import TextAreaField from "../../components/ui/TextAreaField";
import { updateSessionUser } from "../../lib/session";
import { parseValidationError } from "../../lib/validationError";
import { resolveLogoUrl, updateProfilPerusahaan, uploadLogoPerusahaan } from "../api";
import { buildProfilPayload, toProfilForm, validateProfil } from "./validation";

const LOGO_ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const LOGO_MAX_SIZE = 2 * 1024 * 1024;

const knownFields = new Set(["nama", "bidang", "alamat", "no_telepon", "website", "deskripsi"]);

export default function ProfilForm({ profil, onSaved, onLogoUploaded }) {
  const [values, setValues] = useState(() => toProfilForm(profil));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [logoPreview, setLogoPreview] = useState(() => resolveLogoUrl(profil));
  const [logoCrop, setLogoCrop] = useState(null);
  const [logoPreviewOpen, setLogoPreviewOpen] = useState(false);
  const [previewObjectUrl, setPreviewObjectUrl] = useState("");

  useEffect(() => {
    if (!logoCrop?.src) return undefined;

    return () => URL.revokeObjectURL(logoCrop.src);
  }, [logoCrop]);

  useEffect(
    () => () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    },
    [previewObjectUrl],
  );

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleLogo = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setLogoError("Format logo harus JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > LOGO_MAX_SIZE) {
      setLogoError("Ukuran logo maksimal 2 MB.");
      return;
    }

    setLogoError("");
    setLogoCrop({ file, src: URL.createObjectURL(file) });
  };

  const handleLogoConfirm = async (file) => {
    if (file.size > LOGO_MAX_SIZE) {
      setLogoError("Ukuran logo hasil potong maksimal 2 MB. Atur ulang lalu coba lagi.");
      return;
    }

    setUploadingLogo(true);
    setLogoError("");

    try {
      const payload = await uploadLogoPerusahaan(file);
      const logoUrl = resolveLogoUrl(payload?.data ?? payload);
      const preview = await buatPratinjauFoto(file);
      const localUrl = !logoUrl && !preview ? URL.createObjectURL(file) : "";
      const currentLogoUrl = logoUrl ?? preview ?? localUrl;

      setPreviewObjectUrl(localUrl);
      setLogoPreview(currentLogoUrl || null);
      if (currentLogoUrl) updateSessionUser({ logo_url: currentLogoUrl });
      onLogoUploaded("Logo perusahaan berhasil diperbarui.");
      setLogoCrop(null);
    } catch (error) {
      const parsed = parseValidationError(error);
      setLogoError(parsed.fields.logo ?? parsed.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateProfil(values);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = buildProfilPayload(values);
      await updateProfilPerusahaan(payload);
      updateSessionUser({ name: payload.nama });

      onSaved("Profil perusahaan berhasil diperbarui.");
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
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="flex items-center gap-4 rounded-2xl border border-ink/5 bg-cream/60 p-3.5">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream-deep text-moss">
          {logoPreview ? (
            <button
              type="button"
              onClick={() => setLogoPreviewOpen(true)}
              aria-label="Perbesar logo perusahaan"
              className="size-full cursor-zoom-in"
            >
              <img src={logoPreview} alt="" className="size-full object-cover" />
            </button>
          ) : (
            <Building2 className="size-7" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[12.5px] font-bold text-ink">Logo perusahaan</p>
          <p className="mt-0.5 text-[11.5px] text-moss">
            JPG, PNG, atau WEBP, maksimal 2 MB. Logo tersimpan langsung setelah dipilih.
          </p>
          <input
            id="profil-logo"
            type="file"
            accept={LOGO_ACCEPT}
            onChange={handleLogo}
            disabled={uploadingLogo || Boolean(logoCrop)}
            className="sr-only"
          />
          <label
            htmlFor="profil-logo"
            aria-disabled={uploadingLogo || Boolean(logoCrop)}
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11.5px] font-bold transition ${
              uploadingLogo || logoCrop
                ? "cursor-not-allowed text-moss/50"
                : "cursor-pointer text-moss hover:text-ink"
            }`}
          >
            {uploadingLogo ? (
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="size-3" aria-hidden="true" />
            )}
            {uploadingLogo ? "Mengunggah..." : logoPreview ? "Ganti logo" : "Unggah logo"}
          </label>
          <FieldError id="profil-logo-error">{logoError}</FieldError>
        </div>
      </div>
      {logoCrop && (
        <PhotoCropDialog
          src={logoCrop.src}
          fileName={logoCrop.file.name}
          busy={uploadingLogo}
          error={logoError}
          onCancel={() => {
            if (!uploadingLogo) setLogoCrop(null);
          }}
          onConfirm={handleLogoConfirm}
        />
      )}
      {logoPreviewOpen && logoPreview && (
        <PhotoPreviewDialog src={logoPreview} onClose={() => setLogoPreviewOpen(false)} />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="profil-nama"
          label="Nama perusahaan"
          value={values.nama}
          onChange={(event) => updateField("nama", event.target.value)}
          error={fieldErrors.nama}
        />
        <TextField
          id="profil-bidang"
          label="Bidang"
          value={values.bidang}
          onChange={(event) => updateField("bidang", event.target.value)}
          error={fieldErrors.bidang}
        />
        <TextField
          id="profil-telepon"
          label="No. telepon"
          value={values.no_telepon}
          onChange={(event) => updateField("no_telepon", event.target.value)}
          error={fieldErrors.no_telepon}
          hint="Angka, spasi, +, -, dan tanda kurung."
        />
        <TextField
          id="profil-website"
          label="Website"
          type="url"
          placeholder="https://contoh.com"
          value={values.website}
          onChange={(event) => updateField("website", event.target.value)}
          error={fieldErrors.website}
        />
      </div>

      <TextAreaField
        id="profil-alamat"
        label="Alamat"
        rows={3}
        value={values.alamat}
        onChange={(event) => updateField("alamat", event.target.value)}
        error={fieldErrors.alamat}
      />

      <TextAreaField
        id="profil-deskripsi"
        label="Deskripsi perusahaan"
        rows={5}
        value={values.deskripsi}
        onChange={(event) => updateField("deskripsi", event.target.value)}
        error={fieldErrors.deskripsi}
        hint="Ceritakan singkat tentang perusahaan agar pelamar mengenal Anda."
      />

      <div className="flex items-center justify-end gap-2 border-t border-ink/5 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          {saving ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
