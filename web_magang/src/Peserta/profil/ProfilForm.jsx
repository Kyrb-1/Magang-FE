import { useEffect, useMemo, useState } from "react";
import {
  AtSign,
  CircleAlert,
  Loader2,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import TextField from "../../Auth/components/TextField";
import AutocompleteInput from "../../components/ui/AutocompleteInput";
import DatePicker from "../../components/ui/DatePicker";
import InfoRow from "../../components/ui/InfoRow";
import Panel from "../../components/ui/Panel";
import PhotoPreviewDialog from "../../components/ui/PhotoPreviewDialog";
import SelectInput from "../../components/ui/SelectInput";
import StatusPill from "../../components/ui/StatusPill";
import TextAreaField from "../../components/ui/TextAreaField";
import { fieldKurang, labelField } from "../../lib/profilSiswa";
import { parseValidationError } from "../../lib/validationError";
import useApiResource from "../../hooks/useApiResource";
import {
  cariSekolah,
  getPilihanTahunAjaran,
  resolveFotoProfil,
  simpanProfilPeserta,
  unggahFotoProfil,
} from "./api";
import {
  fieldProfil,
  genderOptions,
  jurusanOptions,
  KELAS_PESERTA,
  susunOpsiTahunAjaran,
} from "./constants";
import EmailForm from "./EmailForm";
import PasswordForm from "./PasswordForm";
import PhotoCropDialog from "./PhotoCropDialog";
import { buatPratinjauFoto } from "./storage";
import { validateProfil } from "./validation";

const FOTO_ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const FOTO_MAX_SIZE = 2 * 1024 * 1024;
const labelSekolah = (sekolah) => sekolah.nama_sekolah ?? sekolah.label ?? "";
const detailSekolah = (sekolah) =>
  [sekolah.jenjang, sekolah.kabupaten_kota, sekolah.provinsi].filter(Boolean).join(" · ");

export default function ProfilForm({
  hasProfil,
  initialValues,
  fotoServer,
  fotoDraft,
  emailAkun,
  usernameAkun,
  onSaved,
  onFotoTersimpan,
}) {
  const [values, setValues] = useState(() => ({
    ...initialValues,
    kelas: KELAS_PESERTA,
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [fotoError, setFotoError] = useState("");
  const [fotoPreview, setFotoPreview] = useState(() => fotoServer ?? fotoDraft ?? null);
  const [fotoPreviewOpen, setFotoPreviewOpen] = useState(false);
  const [fotoCrop, setFotoCrop] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState("");
  const [fotoRusak, setFotoRusak] = useState(false);
  const tahunAjaranResource = useApiResource(getPilihanTahunAjaran, {
    key: "peserta:pilihan-tahun-ajaran",
  });
  const opsiTahunAjaran = useMemo(
    () => susunOpsiTahunAjaran(tahunAjaranResource.data ?? [], values.tahun_ajaran),
    [tahunAjaranResource.data, values.tahun_ajaran],
  );

  useEffect(() => {
    if (!fotoCrop?.src) return undefined;

    return () => URL.revokeObjectURL(fotoCrop.src);
  }, [fotoCrop]);

  useEffect(
    () => () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    },
    [previewObjectUrl],
  );

  const foto = fotoRusak ? null : fotoPreview;
  const kurang = fieldKurang(values);
  const lengkap = kurang.length === 0;
  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleFoto = (event) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (!file) return;

    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setFotoError("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > FOTO_MAX_SIZE) {
      setFotoError("Ukuran foto maksimal 2 MB.");
      return;
    }

    setFotoError("");
    setFotoCrop({ file, src: URL.createObjectURL(file) });
  };

  const handleFotoConfirm = async (file) => {
    if (file.size > FOTO_MAX_SIZE) {
      setFotoError("Ukuran foto hasil potong maksimal 2 MB. Atur ulang foto lalu coba lagi.");
      return;
    }

    setUploadingFoto(true);
    setFotoError("");

    try {
      const payload = await unggahFotoProfil(file);
      const pratinjau = await buatPratinjauFoto(file);
      const urlServer = resolveFotoProfil(payload?.data);
      const localUrl =
        !urlServer && !pratinjau ? URL.createObjectURL(file) : "";

      setPreviewObjectUrl(localUrl);
      setFotoPreview(urlServer ?? pratinjau ?? localUrl);
      setFotoRusak(false);

      onFotoTersimpan(pratinjau, urlServer);

      onSaved(payload?.message ?? "Foto profil berhasil diperbarui.", null);
      setFotoCrop(null);
    } catch (err) {
      const parsed = parseValidationError(err);
      setFotoError(parsed.fields.foto ?? parsed.message);
    } finally {
      setUploadingFoto(false);
    }
  };

  const handleFotoGagal = () => {
    if (fotoDraft && fotoPreview !== fotoDraft) {
      setFotoPreview(fotoDraft);
      return;
    }

    setFotoRusak(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const valuesToSave = { ...values, kelas: KELAS_PESERTA };
    const nextErrors = validateProfil(valuesToSave);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = await simpanProfilPeserta(valuesToSave, { baru: !hasProfil });
      onSaved(payload?.message ?? "Profil berhasil disimpan.", valuesToSave);
    } catch (err) {
      const parsed = parseValidationError(err);
      const dikenal = new Set(fieldProfil);
      const entries = Object.entries(parsed.fields);
      const mapped = entries.filter(([field]) => dikenal.has(field));
      const lainnya = entries.filter(([field]) => !dikenal.has(field)).map(([field]) => field);

      setFieldErrors(Object.fromEntries(mapped));

      if (lainnya.length > 0) {
        setFormError(`${parsed.message} Field ditolak backend: ${lainnya.join(", ")}.`);
      } else if (mapped.length === 0) {
        setFormError(parsed.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
      <Panel
        title={hasProfil ? "Data siswa" : "Lengkapi profil"}
        description={
          hasProfil
            ? "Perbarui data diri Anda. Perubahan langsung tersimpan setelah tombol simpan ditekan."
            : "Profil belum tersedia. Isi data berikut lalu simpan untuk membuat profil siswa."
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl border border-ink/5 bg-white/60 p-3.5">
            <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream-deep text-moss">
              {foto ? (
                <button
                  type="button"
                  onClick={() => setFotoPreviewOpen(true)}
                  aria-label="Perbesar foto profil"
                  className="size-full cursor-zoom-in"
                >
                  <img
                    src={foto}
                    alt=""
                    className="size-full object-cover"
                    onError={handleFotoGagal}
                  />
                </button>
              ) : (
                <UserRound className="size-7" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-ink">Foto profil</p>
              <p className="mt-0.5 text-[11.5px] text-moss">
                JPG, PNG, atau WEBP, maksimal 2 MB.
                {!hasProfil && " Simpan profil terlebih dahulu untuk mengunggah foto."}
              </p>
              <input
                id="peserta-foto"
                type="file"
                accept={FOTO_ACCEPT}
                onChange={handleFoto}
                disabled={uploadingFoto || Boolean(fotoCrop)}
                className="sr-only"
              />
              <label
                htmlFor="peserta-foto"
                aria-disabled={uploadingFoto || Boolean(fotoCrop)}
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11.5px] font-bold transition ${
                  uploadingFoto || fotoCrop
                    ? "cursor-not-allowed text-moss/50"
                    : "cursor-pointer text-moss hover:text-ink"
                }`}
              >
                {uploadingFoto && <Loader2 className="size-3 animate-spin" aria-hidden="true" />}
                {uploadingFoto ? "Mengunggah..." : foto ? "Ganti foto" : "Unggah foto"}
              </label>
            </div>
          </div>
          <FieldError id="peserta-foto-error">{fotoError}</FieldError>

          {formError && (
            <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
              <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {formError}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="profil-nama"
              label="Nama lengkap"
              value={values.nama_lengkap}
              onChange={(event) => updateField("nama_lengkap", event.target.value)}
              error={fieldErrors.nama_lengkap}
              autoComplete="name"
            />
            <TextField
              id="profil-nis"
              label="NIS"
              value={values.nis}
              onChange={(event) => updateField("nis", event.target.value)}
              error={fieldErrors.nis}
              maxLength={30}
            />
            <TextField
              id="profil-nisn"
              label="NISN"
              value={values.nisn}
              onChange={(event) => updateField("nisn", event.target.value)}
              error={fieldErrors.nisn}
              inputMode="numeric"
              maxLength={10}
              hint="10 angka sesuai data sekolah."
            />
            <SelectInput
              id="profil-jenis-kelamin"
              label="Jenis kelamin"
              value={values.jenis_kelamin}
              onChange={(value) => updateField("jenis_kelamin", value)}
              options={genderOptions}
              error={fieldErrors.jenis_kelamin}
              placeholder="Pilih jenis kelamin"
            />
            <TextField
              id="profil-tempat-lahir"
              label="Tempat lahir"
              value={values.tempat_lahir}
              onChange={(event) => updateField("tempat_lahir", event.target.value)}
              placeholder="Contoh: Padang"
              error={fieldErrors.tempat_lahir}
            />
            <DatePicker
              id="profil-tanggal-lahir"
              label="Tanggal lahir"
              value={values.tanggal_lahir}
              onChange={(value) => updateField("tanggal_lahir", value)}
              error={fieldErrors.tanggal_lahir}
            />
            <TextField
              id="profil-telepon"
              label="No. telepon"
              value={values.no_telepon}
              onChange={(event) => updateField("no_telepon", event.target.value)}
              error={fieldErrors.no_telepon}
              inputMode="tel"
              autoComplete="tel"
              hint="Contoh: 081234567890."
            />
            <TextField
              id="profil-kelas"
              label="Kelas"
              value={KELAS_PESERTA}
              readOnly
              aria-readonly="true"
              error={fieldErrors.kelas}
              hint="Kelas untuk program magang/PKL ditetapkan XII."
              className="h-12 w-full cursor-not-allowed rounded-2xl border border-ink/12 bg-cream/50 pr-4 pl-4 text-[14px] text-moss"
              placeholder="Pilih kelas"
            />
            <SelectInput
              id="profil-jurusan"
              label="Jurusan"
              value={values.jurusan}
              onChange={(value) => updateField("jurusan", value)}
              options={jurusanOptions}
              error={fieldErrors.jurusan}
              placeholder="Pilih jurusan"
            />
            <AutocompleteInput
              id="profil-asal-sekolah"
              label="Asal sekolah"
              value={values.asal_sekolah}
              onChange={(value) => updateField("asal_sekolah", value)}
              fetchOptions={cariSekolah}
              getOptionValue={labelSekolah}
              getOptionLabel={labelSekolah}
              getOptionDescription={detailSekolah}
              placeholder="Cari nama, NPSN, atau wilayah sekolah"
              hint="Hasil mencakup SMA/SMK dan dapat dicari melalui nama, NPSN, kabupaten/kota, atau provinsi."
              error={fieldErrors.asal_sekolah}
            />
            {tahunAjaranResource.error && opsiTahunAjaran.length === 0 ? (
              <TextField
                id="profil-tahun-ajaran"
                label="Tahun ajaran"
                value={values.tahun_ajaran}
                onChange={(event) => updateField("tahun_ajaran", event.target.value)}
                error={fieldErrors.tahun_ajaran}
                placeholder="2026/2027"
                maxLength={9}
                hint="Pilihan otomatis gagal dimuat. Isi manual dengan format 2026/2027."
              />
            ) : (
              <SelectInput
                id="profil-tahun-ajaran"
                label="Tahun ajaran"
                value={values.tahun_ajaran}
                onChange={(value) => updateField("tahun_ajaran", value)}
                options={opsiTahunAjaran}
                error={fieldErrors.tahun_ajaran}
                placeholder={
                  tahunAjaranResource.loading ? "Memuat pilihan..." : "Pilih tahun ajaran"
                }
              />
            )}
          </div>
            
          <TextAreaField
            id="profil-alamat"
            label="Alamat"
            rows={3}
            value={values.alamat}
            onChange={(event) => updateField("alamat", event.target.value)}
            error={fieldErrors.alamat}
            maxLength={500}
          />

          <div className="flex items-center justify-end gap-2 border-t border-ink/10 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              {saving ? "Menyimpan..." : "Simpan profil"}
            </button>
          </div>
        </form>
      </Panel>

      <div className="space-y-5">
        <Panel title="Akun">
          <InfoRow icon={Mail} label="Email" value={emailAkun} />
          <InfoRow icon={AtSign} label="Username" value={usernameAkun} />
          {hasProfil ? (
            <div className="mt-4 border-t border-ink/10 pt-4">
              <EmailForm
                key={emailAkun}
                currentEmail={emailAkun}
                onSaved={(message) => onSaved(message, null)}
              />
            </div>
          ) : (
            <p className="mt-3 text-[11.5px] leading-relaxed text-moss">
              Simpan profil terlebih dahulu untuk mengubah email akun.
            </p>
          )}
        </Panel>

        {hasProfil && (
          <Panel title="Keamanan akun">
            <PasswordForm onSaved={(message) => onSaved(message, null)} />
          </Panel>
        )}

        <Panel title="Kelengkapan profil">
          <StatusPill tone={lengkap ? "success" : "warning"}>
            {lengkap ? "Lengkap" : "Belum lengkap"}
          </StatusPill>
          {lengkap ? (
            <p className="mt-3 text-[11.5px] leading-relaxed text-moss">
              Semua data wajib sudah terisi. Simpan perubahan agar data terbaru dipakai saat
              melamar.
            </p>
          ) : (
            <>
              <p className="mt-3 text-[11.5px] leading-relaxed text-moss">
                Lengkapi data berikut agar dapat mengirim lamaran:
              </p>
              <ul className="mt-2 space-y-1.5">
                {kurang.map((kunci) => (
                  <li
                    key={kunci}
                    className="flex items-start gap-2 text-[11.5px] font-semibold text-amber-900"
                  >
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-700"
                      aria-hidden="true"
                    />
                    {labelField(kunci)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel title="Catatan">
          <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            NISN terdiri dari 10 angka. Tahun ajaran harus berurutan, misalnya 2026/2027.
          </p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-moss">
            Perubahan nama lengkap dan nomor telepon ikut memperbarui data akun login.
          </p>
        </Panel>
      </div>
    </div>
    {fotoCrop && (
      <PhotoCropDialog
        src={fotoCrop.src}
        fileName={fotoCrop.file.name}
        busy={uploadingFoto}
        error={fotoError}
        onCancel={() => {
          if (!uploadingFoto) setFotoCrop(null);
        }}
        onConfirm={handleFotoConfirm}
      />
    )}
    {fotoPreviewOpen && foto && (
      <PhotoPreviewDialog src={foto} onClose={() => setFotoPreviewOpen(false)} />
    )}
    </>
  );
}
