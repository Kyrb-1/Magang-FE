import { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  CircleAlert,
  Clock3,
  GraduationCap,
  Hash,
  Info,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import InfoRow from "../../components/ui/InfoRow";
import Panel from "../../components/ui/Panel";
import TextAreaField from "../../components/ui/TextAreaField";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatTanggal } from "../../lib/format";
import { uraikanDataKurang } from "../../lib/profilSiswa";
import { parseValidationError } from "../../lib/validationError";
import { bacaKuota } from "../lowongan/quota";
import { ambilFileDokumen, listDokumen } from "../dokumen/api";
import DokumenField from "./DokumenField";
import RiwayatPenerimaanNotice from "./RiwayatPenerimaanNotice";
import { getFormLamaran, getLamaranDiterima, kirimLamaran } from "./api";
import { bacaPersyaratan, urutanDokumen, validasiDokumen } from "./constants";
import { normalisasiLowonganLamaran } from "./lowongan";

const jenisDokumenTersimpan = {
  cv: "cv",
  dokumen_pendukung: "portofolio",
};

const MOTIVASI_MAX = 1000;
const MOTIVASI_MIN = 20;

const fetchDokumenTersimpan = () => listDokumen();

function FormSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="h-[420px] animate-pulse rounded-[22px] bg-white/60" />
      <div className="space-y-5">
        <div className="h-56 animate-pulse rounded-[22px] bg-white/60" />
        <div className="h-40 animate-pulse rounded-[22px] bg-white/60" />
      </div>
    </div>
  );
}

export default function LamaranFormPage() {
  usePageTitle("Form lamaran | RuangMagang");

  const { id } = useParams();
  const navigate = useNavigate();
  const fetchForm = useCallback(() => getFormLamaran(id), [id]);
  const { data, loading, error, reload } = useApiResource(fetchForm, {
    key: `peserta:form-lamaran:${id}`,
  });
  const penerimaan = useApiResource(getLamaranDiterima, {
    key: "peserta:lamaran:penerimaan-detail",
  });
  const dokumenTersimpanResource = useApiResource(fetchDokumenTersimpan, {
    key: "peserta:dokumen",
  });

  const [files, setFiles] = useState({});
  const [motivasi, setMotivasi] = useState("");
  const [dokumenTersimpanDikecualikan, setDokumenTersimpanDikecualikan] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const persyaratan = useMemo(() => bacaPersyaratan(data?.persyaratan_dokumen), [data]);
  const lowongan = useMemo(() => normalisasiLowonganLamaran(data?.lowongan), [data]);
  const siswa = data?.siswa ?? null;
  const akademik = siswa?.akademik ?? {};
  const kelas = siswa?.kelas ?? akademik.kelas;
  const jurusan = siswa?.jurusan ?? akademik.jurusan;
  const validasi = data?.validasi ?? {};
  const kuota = bacaKuota(lowongan);
  const sudahMendaftar = Boolean(validasi.sudah_mendaftar);
  const jumlahDiterima = penerimaan.data?.total ?? 0;
  const pernahDiterima = jumlahDiterima > 0;
  const sedangMemeriksaPenerimaan = penerimaan.loading || penerimaan.refreshing;
  const profilLengkap = validasi.profil_lengkap !== false;
  const dataKurang = uraikanDataKurang(validasi.data_belum_lengkap);
  const bisaDilamar =
    validasi.bisa_dilamar !== false &&
    !sudahMendaftar &&
    !pernahDiterima &&
    penerimaan.data?.total === 0 &&
    !sedangMemeriksaPenerimaan &&
    !penerimaan.error &&
    profilLengkap;
  const dokumenTersimpan = useMemo(() => {
    const dokumen = dokumenTersimpanResource.data ?? [];

    return new Map(dokumen.map((item) => [item.jenis, item]));
  }, [dokumenTersimpanResource.data]);
  const alasan =
    validasi.alasan ??
    (profilLengkap ? null : "Lengkapi data profil siswa terlebih dahulu sebelum melamar.");
  const pesanError =
    error?.response?.data?.message ??
    "Form lamaran gagal dimuat. Periksa koneksi ke server lalu coba lagi.";
  let judulPemblokiran = "Belum dapat melamar";
  let pesanPemblokiran = alasan ?? "Lowongan ini belum dapat dilamar saat ini.";

  if (sudahMendaftar) {
    judulPemblokiran = "Lamaran sudah diajukan";
    pesanPemblokiran =
      "Anda sudah mendaftar ke lowongan ini. Pantau status lamaran melalui perusahaan tujuan.";
  } else if (pernahDiterima) {
    judulPemblokiran = "Anda sudah pernah diterima";
    pesanPemblokiran =
      jumlahDiterima > 1
        ? `Riwayat Anda mencatat ${jumlahDiterima} lamaran berstatus diterima. Hubungi admin untuk menyelaraskan data penempatan. Lamaran baru tidak dapat diajukan.`
        : "Siswa hanya dapat diterima satu kali dan tidak dapat mengajukan lamaran lagi.";
  } else if (penerimaan.error) {
    judulPemblokiran = "Riwayat penerimaan belum dapat diperiksa";
    pesanPemblokiran =
      "Status penerimaan belum dapat dipastikan, jadi form lamaran dinonaktifkan sementara.";
  } else if (sedangMemeriksaPenerimaan) {
    judulPemblokiran = "Memeriksa riwayat penerimaan";
    pesanPemblokiran = "Tunggu sampai pemeriksaan riwayat penerimaan selesai.";
  } else if (!profilLengkap) {
    judulPemblokiran = "Profil belum lengkap";
  }

  const tampilkanNotifikasi = (pesan, type = "error") => {
    const daftar = (Array.isArray(pesan) ? pesan : [pesan])
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);

    if (daftar.length === 0) return;

    setNotice((current) => ({ id: (current?.id ?? 0) + 1, type, pesan: daftar }));
  };

  const pilihDokumen = (item, file) => {
    const masalah = validasiDokumen(item, file);

    setFieldErrors((current) => ({ ...current, [item.key]: masalah || undefined }));

    if (masalah) {
      tampilkanNotifikasi(masalah);
      return;
    }

    setFiles((current) => ({ ...current, [item.key]: file }));
    setFormError("");
  };

  const hapusDokumen = (key) => {
    setFiles((current) => ({ ...current, [key]: undefined }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  };

  const dokumenTersimpanUntuk = (key) => {
    const jenis = jenisDokumenTersimpan[key];
    const dokumen = jenis ? dokumenTersimpan.get(jenis) : null;

    return dokumen && !dokumenTersimpanDikecualikan[key] ? dokumen : null;
  };

  const toggleDokumenTersimpan = (key) => {
    setDokumenTersimpanDikecualikan((current) => ({
      ...current,
      [key]: !current[key],
    }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  };

  const kirim = async (event) => {
    event.preventDefault();

    if (!lowongan || !bisaDilamar || submitting) return;

    const nextErrors = {};

    persyaratan.forEach((item) => {
      if (item.wajib && !files[item.key] && !dokumenTersimpanUntuk(item.key)) {
        nextErrors[item.key] = `${item.label} wajib diunggah.`;
      }
    });

    const motivasiBersih = motivasi.trim();

    if (!motivasiBersih) {
      nextErrors.motivasi = "Motivasi melamar wajib diisi.";
    } else if (motivasiBersih.length < MOTIVASI_MIN) {
      nextErrors.motivasi = `Motivasi minimal ${MOTIVASI_MIN} karakter.`;
    }

    setFieldErrors(nextErrors);
    setFormError("");

    const pesanKesalahan = Object.values(nextErrors).filter(Boolean);

    if (pesanKesalahan.length > 0) {
      tampilkanNotifikasi(pesanKesalahan);
      return;
    }

    setSubmitting(true);

    try {
      const berkasLamaran = { ...files };

      await Promise.all(
        persyaratan.map(async (item) => {
          if (berkasLamaran[item.key]) return;

          const dokumen = dokumenTersimpanUntuk(item.key);

          if (dokumen) {
            berkasLamaran[item.key] = await ambilFileDokumen(
              dokumen.jenis,
              dokumen.nama_file,
            );
          }
        }),
      );

      const kesalahanBerkas = Object.fromEntries(
        persyaratan
          .map((item) => [
            item.key,
            berkasLamaran[item.key]
              ? validasiDokumen(item, berkasLamaran[item.key]) || undefined
              : undefined,
          ])
          .filter(([, masalah]) => masalah),
      );

      if (Object.keys(kesalahanBerkas).length > 0) {
        setFieldErrors(kesalahanBerkas);
        tampilkanNotifikasi(Object.values(kesalahanBerkas));
        return;
      }

      const payload = await kirimLamaran(lowongan.id ?? id, berkasLamaran, motivasiBersih);

      navigate("/siswa/lowongan", {
        replace: true,
        state: {
          notice: payload?.message ?? "Pendaftaran berhasil diajukan.",
          refresh: true,
        },
      });
    } catch (err) {
      const status = err?.response?.status;
      const parsed = parseValidationError(err);

      if (status === 409) {
        navigate("/siswa/lowongan", {
          replace: true,
          state: { notice: parsed.message, refresh: true },
        });
        return;
      }

      const dikenal = new Set([...urutanDokumen, "motivasi"]);
      const entries = Object.entries(parsed.fields);
      const mapped = entries.filter(([field]) => dikenal.has(field));
      const lainnya = entries.filter(([field]) => !dikenal.has(field)).map(([field]) => field);

      setFieldErrors(Object.fromEntries(mapped));

      const pesanField = Object.values(parsed.fields).filter(Boolean);

      tampilkanNotifikasi(pesanField.length > 0 ? pesanField : parsed.message);

      if (lainnya.length > 0) {
        setFormError(`${parsed.message} Field ditolak backend: ${lainnya.join(", ")}.`);
      } else {
        setFormError(parsed.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

    

  return (
    <div className="space-y-6">
      <ToastNotice
        key={notice?.id ?? "lamaran-notice"}
        message={notice?.pesan ?? ""}
        type={notice?.type ?? "error"}
        duration={8000}
        onClose={() => setNotice(null)}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/siswa/lowongan"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke lowongan
          </Link>
          <h1 className="mt-2 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Form lamaran  
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {lowongan
              ? `${lowongan.posisi || "Lowongan"} • ${lowongan.nama_perusahaan || "Perusahaan"}`
              : "Menyiapkan data lamaran."}
          </p>
        </div>
      </div>

      {loading ? (
        <FormSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Form gagal dimuat</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">{pesanError}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={reload}
              className="rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
            >
              Coba lagi
            </button>
            <Link
              to="/siswa/lowongan"
              className="rounded-full bg-amber-900 px-4 py-2 text-[12px] font-bold text-white"
            >                                            
              Kembali
            </Link>
          </div>
        </div>
      ) : (
        <>
          {!bisaDilamar && (
            <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3.5">
              <p className="flex items-center gap-2 text-[13px] font-extrabold text-amber-900">
                <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                {judulPemblokiran}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
                {pesanPemblokiran}
              </p>

              {pernahDiterima && (
                <div className="mt-3">
                  <RiwayatPenerimaanNotice penerimaan={penerimaan.data} />
                </div>
              )}

              {penerimaan.error && (
                <button
                  type="button"
                  onClick={penerimaan.reload}
                  className="mt-2 text-[12px] font-bold text-amber-900 underline underline-offset-2"
                >
                  Coba periksa lagi
                </button>
              )}

              {!profilLengkap && dataKurang.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {dataKurang.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-2 text-[12px] font-semibold text-amber-900"
                    >
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-700"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {!profilLengkap && (
                <p className="mt-2 text-[11.5px] leading-relaxed text-amber-800">
                  Lengkapi data tersebut di{" "}
                  <Link to="/siswa/profil" className="font-bold underline">
                    halaman profil
                  </Link>
                  , lalu muat ulang halaman ini.
                </p>
              )}
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-5">
              {dokumenTersimpanResource.loading && (
                <p className="rounded-xl border border-ink/10 bg-white/70 px-4 py-3 text-[12px] text-moss">
                  Memeriksa dokumen yang tersimpan...
                </p>
              )}
              {dokumenTersimpanResource.error && (
                <p className="rounded-xl border border-amber-700/15 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-900">
                  Dokumen tersimpan gagal dimuat. Anda masih dapat memilih berkas secara manual.
                </p>
              )}
              {bisaDilamar ? (
                <form onSubmit={kirim} noValidate className="space-y-5">
                  <Panel
                    title="Motivasi melamar"
                    description="Jelaskan alasan Anda tertarik pada lowongan ini dan nilai yang bisa Anda berikan."
                  >
                    <TextAreaField
                      id="lamaran-motivasi"
                      label="Motivasi"
                      rows={5}
                      maxLength={MOTIVASI_MAX}
                      value={motivasi}
                      onChange={(event) => {
                        setMotivasi(event.target.value);
                        setFieldErrors((current) =>
                          current.motivasi ? { ...current, motivasi: undefined } : current,
                        );
                      }}
                      error={fieldErrors.motivasi}
                      placeholder="Contoh: Saya tertarik mengembangkan kemampuan di bidang ini dan ingin belajar langsung dari tim profesional perusahaan."
                      hint={`${motivasi.trim().length}/${MOTIVASI_MAX} karakter. Minimal ${MOTIVASI_MIN} karakter.`}
                    />
                  </Panel>

                  <Panel
                    title="Dokumen persyaratan"
                    description="Unggah berkas sesuai format yang diminta. Berkas akan dikirim bersama lamaran."
                  >
                    <div className="space-y-3">
                      {persyaratan.map((item) => (
                        <DokumenField
                          key={item.key}
                          item={item}  
                          file={files[item.key] ?? null}
                          storedDocument={dokumenTersimpan.get(
                            jenisDokumenTersimpan[item.key],
                          )}
                          useStoredDocument={Boolean(dokumenTersimpanUntuk(item.key))}
                          error={fieldErrors[item.key]}
                          disabled={submitting}
                          onSelect={(file) => pilihDokumen(item, file)}
                          onClear={() => hapusDokumen(item.key)}
                          onToggleStored={() => toggleDokumenTersimpan(item.key)}
                        />
                      ))}
                    </div>
 
                    {formError && (
                      <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
                        <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        {formError}
                      </p>
                    )}

                    <div className="mt-5 border-t border-ink/10 pt-4">
                      <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
                        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        Lamaran yang sudah dikirim tidak dapat diubah. Pastikan berkas dan data sudah
                        benar sebelum mengirim.
                      </p>

                      <button
                        type="submit"
                        disabled={submitting || !lowongan}
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-3 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {submitting ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Send className="size-4" aria-hidden="true" />
                        )}
                        {submitting ? "Mengirim lamaran..." : "Kirim lamaran"}
                      </button>
                    </div>
                  </Panel>
                </form>
              ) : (
                <Panel title="Dokumen persyaratan">
                  <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center text-[12.5px] text-moss">
                     Form unggah dokumen dinonaktifkan karena lamaran ini belum dapat diajukan.
                  </p>
                  <Link
                    to="/siswa/lowongan"
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                    Pilih lowongan lain
                  </Link>
                </Panel>
              )}
            </div>

            <div className="space-y-5">
              <Panel title="Lowongan dilamar">
                <div>
                  <InfoRow icon={Briefcase} label="Posisi" value={lowongan?.posisi} />
                  <InfoRow icon={Building2} label="Perusahaan" value={lowongan?.nama_perusahaan} />
                  <InfoRow icon={MapPin} label="Lokasi" value={lowongan?.lokasi} />
                  <InfoRow
                    icon={Clock3}
                    label="Sistem kerja"
                    value={lowongan?.sistem_kerja || lowongan?.tipe_kerja}
                  />
                  <InfoRow icon={CalendarClock} label="Durasi" value={lowongan?.durasi} />
                  <InfoRow
                    icon={CalendarClock}
                    label="Batas pendaftaran"
                    value={formatTanggal(lowongan?.batas_pendaftaran)}
                  />
                  <InfoRow
                    icon={Users}
                    label="Kuota"
                    value={
                      kuota.diketahui
                        ? kuota.terisiDiketahui
                          ? `${kuota.terisi} dari ${kuota.kuota} terisi`
                          : `${kuota.kuota} tersedia`
                        : "Belum tersedia"
                    }
                  />
                </div>
              </Panel>

              <Panel title="Data pelamar">
                {siswa ? (
                  <div>
                    <InfoRow icon={UserRound} label="Nama" value={siswa.nama_lengkap} />
                    <InfoRow icon={Hash} label="NIS" value={siswa.nis} />
                    <InfoRow icon={GraduationCap} label="Kelas" value={kelas} />
                    <InfoRow icon={BookOpen} label="Jurusan" value={jurusan} />
                    <InfoRow
                      icon={Mail}
                      label="Email"
                      value={siswa.email ?? siswa.akun?.email}
                    />
                    <InfoRow icon={Phone} label="No. telepon" value={siswa.no_telepon} />
                  </div>
                ) : (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[11.5px] leading-relaxed font-semibold text-amber-900 ring-1 ring-amber-700/15">
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Data siswa belum tersedia. Lengkapi{" "}
                      <Link to="/siswa/profil" className="underline">
                        profil siswa
                      </Link>{" "}
                      terlebih dahulu.
                    </span>
                  </p>
                )}
                <p className="mt-3 text-[11px] leading-relaxed text-moss">
                  Data ini dikirim otomatis bersama lamaran dan tidak dapat diubah dari halaman ini.
                </p>
              </Panel>

              {(validasi.jurusan_sesuai === false || sudahMendaftar) && (
                <Panel title="Catatan">
                  {validasi.jurusan_sesuai === false && (
                    <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-amber-900">
                      <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      Jurusan Anda tidak termasuk jurusan yang diprioritaskan pada lowongan ini. Anda
                      tetap dapat melamar bila tombol tersedia.
                    </p>
                  )}
                  {sudahMendaftar && (
                    <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
                      <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      Lamaran hanya dapat diajukan satu kali untuk setiap lowongan.
                    </p>
                  )}
                </Panel>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
