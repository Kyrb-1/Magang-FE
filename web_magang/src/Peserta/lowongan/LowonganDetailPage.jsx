import { useCallback, useMemo } from "react";
import {
  Award,
  ArrowLeft,
  Building2,
  CalendarClock,
  Clock3,
  FileText,
  Gift,
  GraduationCap,
  ListChecks,
  MapPin,
  Send,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import ProgressBar from "../../components/ui/ProgressBar";
import ProfilSiswaNotice from "../../components/ui/ProfilSiswaNotice";
import StatusPill from "../../components/ui/StatusPill";
import { isProfilSiswaBelumLengkapError } from "../../lib/profilSiswa";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatTanggal } from "../../lib/format";
import { bacaKuota } from "./quota";
import { getLowonganPeserta, resolveLogoUrl } from "./api";
import { lamaranInfo, statusLabels, statusTones } from "./constants";
import { getLamaranDiterima } from "../lamaran/api";
import RiwayatPenerimaanNotice from "../lamaran/RiwayatPenerimaanNotice";
import { normalisasiLowonganLamaran } from "../lamaran/lowongan";
import { statusLowongan } from "./status";

const gayaInfoLamaran = {
  success: "bg-emerald-50 text-emerald-900",
  warning: "bg-amber-50 text-amber-900",
  info: "bg-sky-50 text-sky-900",
  danger: "bg-red-50 text-red-800",
  neutral: "bg-ink/5 text-moss",
};

function DetailSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-5">
        <div className="h-56 animate-pulse rounded-2xl bg-white/60" />
        <div className="h-48 animate-pulse rounded-2xl bg-white/60" />
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-white/60" />
    </div>
  );
}

function toItems(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function DetailText({ title, value, icon: Icon }) {
  if (!value) return null;

  return (
    <section className="rounded-2xl border border-emerald-800/10 bg-emerald-50/40 p-4 dark:border-emerald-200/15 dark:bg-emerald-950/20">
      <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-emerald-100/70 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <p className="mt-3 rounded-xl border border-emerald-800/10 bg-white/70 px-3.5 py-3 whitespace-pre-line text-[14px] leading-relaxed font-medium text-ink dark:border-white/10 dark:bg-white/5 dark:text-ink">
        {value}
      </p>
    </section>
  );
}

function DetailList({ title, value, icon: Icon }) {
  const items = toItems(value);

  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-emerald-800/10 bg-emerald-50/40 p-4 dark:border-emerald-200/15 dark:bg-emerald-950/20">
      <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-emerald-100/70 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((item, index) => (
          <li
            key={`${title}-${index}`}
            className="flex items-start gap-2.5 rounded-xl border border-emerald-800/10 bg-white/70 px-3.5 py-3 text-[14px] leading-relaxed font-medium text-ink dark:border-white/10 dark:bg-white/5 dark:text-ink"
          >
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-leaf" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DetailInfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-emerald-800/10 bg-emerald-50/40 p-3.5 dark:border-emerald-200/15 dark:bg-emerald-950/20">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-100/70 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-bold tracking-[0.06em] text-moss uppercase">
          {label}
        </dt>
        <dd className="mt-1 break-words text-[13px] leading-snug font-extrabold text-ink">
          {value || "—"}
        </dd>
      </div>
    </div>
  );
}

export default function LowonganDetailPage() {
  const { id } = useParams();
  const fetchLowongan = useCallback(() => getLowonganPeserta(id), [id]);
  const { data, loading, error, reload } = useApiResource(fetchLowongan, {
    key: `peserta:lowongan:${id}`,
  });
  const penerimaan = useApiResource(getLamaranDiterima, {
    key: "peserta:lamaran:penerimaan-detail",
  });
  const profilBelumLengkap = isProfilSiswaBelumLengkapError(penerimaan.error);
  const lowongan = useMemo(() => normalisasiLowonganLamaran(data), [data]);

  usePageTitle(lowongan ? `${lowongan.posisi} | Detail lowongan` : "Detail lowongan | RuangMagang");

  const status = lowongan ? statusLowongan(lowongan) : null;
  const kuota = bacaKuota(lowongan);
  const sudahMelamar = Boolean(lowongan?.sudah_mendaftar ?? lowongan?.sudah_daftar);
  const statusLamaran = lowongan?.status_lamaran ?? null;
  const lamaranTampil =
    statusLamaran && statusLamaran !== "dibatalkan"
      ? statusLamaran
      : lowongan?.pernah_ditolak
        ? "ditolak"
        : null;
  const adaLamaran = Boolean(lamaranTampil) || (sudahMelamar && !statusLamaran);
  const infoLamaran = lamaranInfo[lamaranTampil] ?? {
    label: "Lamaran sudah diajukan",
    tone: "neutral",
  };
  const bisaMelamar =
    lowongan &&
    penerimaan.data?.total === 0 &&
    !penerimaan.loading &&
    !penerimaan.refreshing &&
    !penerimaan.error &&
    !adaLamaran &&
    (typeof lowongan.bisa_dilamar === "boolean"
      ? lowongan.bisa_dilamar
      : status === "aktif" && !kuota.penuh);
  const logoUrl = lowongan ? resolveLogoUrl(lowongan) : null;
  const persentaseKuota =
    kuota.diketahui && kuota.terisiDiketahui && kuota.kuota > 0
      ? Math.min(Math.round((kuota.terisi / kuota.kuota) * 100), 100)
      : 0;
  const rincianKosong =
    !lowongan?.deskripsi &&
    toItems(lowongan?.persyaratan).length === 0 &&
    toItems(lowongan?.kualifikasi).length === 0 &&
    toItems(lowongan?.benefit).length === 0;

  return (
    <div className="space-y-5">
      <Link
        to="/siswa/lowongan"
        className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss transition hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke lowongan
      </Link>

      {loading ? (
        <DetailSkeleton />
      ) : error && error?.response?.status !== 404 ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <p className="text-[13.5px] font-extrabold text-amber-900">Detail lowongan gagal dimuat</p>
          <p className="mt-1 text-[12.5px] text-amber-800">
            Periksa koneksi ke server lalu coba lagi.
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : !lowongan ? (
        <EmptyState
          title="Lowongan tidak ditemukan"
          description="Lowongan mungkin sudah tidak tersedia. Kembali ke daftar untuk melihat lowongan lainnya."
        />
      ) : (
        <>
          <Panel>
            <div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream text-lg font-extrabold text-moss">
                    {logoUrl ? (
                      <img src={logoUrl} alt="" className="size-full object-cover" />
                    ) : (
                      (lowongan.nama_perusahaan || "?").charAt(0).toUpperCase()
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-moss/70 uppercase">
                      {lowongan.bidang || "Lowongan magang"}
                    </p>
                    <h1 className="mt-1 text-xl font-extrabold tracking-tight text-ink">
                      {lowongan.posisi || "Posisi magang"}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-moss">
                      <Building2 className="size-4 shrink-0" aria-hidden="true" />
                      {lowongan.nama_perusahaan}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl bg-emerald-50/70 px-3.5 py-3 ring-1 ring-emerald-800/10 sm:self-auto dark:bg-emerald-950/25 dark:ring-emerald-200/10">
                  <StatusPill tone={statusTones[status]}>{statusLabels[status]}</StatusPill>
                </div>
              </div>
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-5">
              <Panel
                title="Tentang posisi"
                description="Ruang lingkup pekerjaan dan hal yang perlu disiapkan."
              >
                <div className="space-y-3">
                  <DetailText
                    title="Deskripsi pekerjaan"
                    value={lowongan.deskripsi}
                    icon={FileText}
                  />
                  <DetailList
                    title="Persyaratan"
                    value={lowongan.persyaratan}
                    icon={ListChecks}
                  />
                  <DetailList
                    title="Kualifikasi tambahan"
                    value={lowongan.kualifikasi}
                    icon={Award}
                  />
                  <DetailList
                    title="Benefit"
                    value={lowongan.benefit}
                    icon={Gift}
                  />
                  {rincianKosong && (
                    <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-5 text-center text-[12.5px] text-moss">
                      Informasi deskripsi, persyaratan, kualifikasi, dan benefit belum tersedia.
                    </p>
                  )}
                </div>
              </Panel>

              <Panel
                title="Informasi lowongan"
                description="Rincian lokasi, durasi, dan jadwal program magang."
              >
                <dl className="grid gap-2.5 sm:grid-cols-2">
                  <DetailInfoItem icon={MapPin} label="Lokasi" value={lowongan.lokasi} />
                  <DetailInfoItem
                    icon={Clock3}
                    label="Sistem kerja"
                    value={lowongan.sistem_kerja || lowongan.tipe_kerja}
                  />
                  <DetailInfoItem icon={CalendarClock} label="Durasi" value={lowongan.durasi} />
                  <DetailInfoItem
                    icon={GraduationCap}
                    label="Jurusan yang sesuai"
                    value={lowongan.jurusan}
                  />
                  <DetailInfoItem
                    icon={CalendarClock}
                    label="Tanggal mulai"
                    value={formatTanggal(lowongan.tanggal_buka)}
                  />
                  <DetailInfoItem
                    icon={CalendarClock}
                    label="Batas pendaftaran"
                    value={formatTanggal(lowongan.batas_pendaftaran)}
                  />
                </dl>
              </Panel>
            </div>

            <div className="space-y-5">
              <Panel
                title="Kuota pendaftaran"
                description="Kapasitas untuk lowongan ini."
              >
                <div className="rounded-2xl border border-emerald-800/10 bg-emerald-50/40 p-4 dark:bg-emerald-950/15">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-[12px] font-bold text-moss">
                      <Users className="size-4 text-leaf" aria-hidden="true" />
                      Kuota terisi
                    </span>
                    <span className="text-[12.5px] font-extrabold text-ink">
                      {kuota.diketahui && kuota.terisiDiketahui
                        ? `${kuota.terisi} / ${kuota.kuota}`
                        : kuota.diketahui
                          ? `${kuota.kuota} tersedia`
                          : "Belum tersedia"}
                    </span>
                  </div>
                  {kuota.diketahui && kuota.terisiDiketahui && (
                    <ProgressBar
                      value={persentaseKuota}
                      label={`Kuota terisi ${kuota.terisi} dari ${kuota.kuota}`}
                      className="mt-3"
                    />
                  )}
                  {kuota.diketahui && (
                    <p className="mt-2.5 text-[11.5px] font-semibold text-moss">
                      {kuota.penuh ? "Kuota lowongan sudah penuh." : `Tersisa ${kuota.sisa} kuota.`}
                    </p>
                  )}
                </div>
              </Panel>

              <Panel
                title="Ajukan lamaran"
                description="Status pengajuan pada lowongan ini."
              >
                {adaLamaran ? (
                  <p
                    className={`rounded-xl px-3 py-2.5 text-[12px] font-bold ${
                      gayaInfoLamaran[infoLamaran.tone] ?? gayaInfoLamaran.neutral
                    }`}
                  >
                    {infoLamaran.label}
                  </p>
                ) : penerimaan.data?.total > 0 ? (
                  <RiwayatPenerimaanNotice penerimaan={penerimaan.data} />
                ) : penerimaan.error ? (
                  profilBelumLengkap ? (
                    <ProfilSiswaNotice description="Buat dan simpan profil siswa terlebih dahulu sebelum mengajukan lamaran." />
                  ) : (
                    <div className="rounded-xl border border-amber-700/15 bg-amber-50 px-3 py-2.5 text-[12px] leading-relaxed text-amber-900">
                      <p>Riwayat penerimaan gagal diperiksa. Lamaran dinonaktifkan sementara.</p>
                      <button
                        type="button"
                        onClick={penerimaan.reload}
                        className="mt-1 font-bold underline underline-offset-2"
                      >
                        Coba lagi
                      </button>
                    </div>
                  )
                ) : penerimaan.loading || penerimaan.refreshing ? (
                  <p role="status" className="text-[12px] leading-relaxed text-moss">
                    Memeriksa riwayat penerimaan...
                  </p>
                ) : bisaMelamar ? (
                  <Link
                    to={`/siswa/lowongan/${lowongan.id}/lamaran`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-emerald-900"
                  >
                    <Send className="size-4" aria-hidden="true" />
                    Lamar sekarang
                  </Link>
                ) : (
                  <p className="text-[12px] leading-relaxed text-moss">
                    Lowongan ini belum dapat dilamar.
                  </p>
                )}
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
