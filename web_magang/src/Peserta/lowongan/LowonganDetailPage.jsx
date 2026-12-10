import { useCallback, useMemo } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Clock3,
  GraduationCap,
  MapPin,
  Send,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import InfoRow from "../../components/ui/InfoRow";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatTanggal } from "../../lib/format";
import { bacaKuota } from "./quota";
import { getLowonganPeserta, resolveLogoUrl } from "./api";
import { lamaranInfo, statusLabels, statusTones } from "./constants";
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

function DetailText({ title, value }) {
  if (!value) return null;

  return (
    <section>
      <h2 className="text-[13px] font-extrabold text-ink">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-moss">{value}</p>
    </section>
  );
}

function DetailList({ title, value }) {
  const items = toItems(value);

  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-[13px] font-extrabold text-ink">{title}</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-moss marker:text-emerald-700">
        {items.map((item, index) => (
          <li key={`${title}-${index}`}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function LowonganDetailPage() {
  const { id } = useParams();
  const fetchLowongan = useCallback(() => getLowonganPeserta(id), [id]);
  const { data, loading, error, reload } = useApiResource(fetchLowongan, {
    key: `peserta:lowongan:${id}`,
  });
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
    !adaLamaran &&
    (typeof lowongan.bisa_dilamar === "boolean"
      ? lowongan.bisa_dilamar
      : status === "aktif" && !kuota.penuh);
  const logoUrl = lowongan ? resolveLogoUrl(lowongan) : null;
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
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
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
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                    {lowongan.posisi || "Posisi magang"}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-moss">
                    <Building2 className="size-4 shrink-0" aria-hidden="true" />
                    {lowongan.nama_perusahaan}
                  </p>
                </div>
              </div>
              <StatusPill tone={statusTones[status]}>{statusLabels[status]}</StatusPill>
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-5">
              <Panel title="Tentang posisi">
                <div className="space-y-5">
                  <DetailText title="Deskripsi pekerjaan" value={lowongan.deskripsi} />
                  <DetailList title="Persyaratan" value={lowongan.persyaratan} />
                  <DetailList title="Kualifikasi tambahan" value={lowongan.kualifikasi} />
                  <DetailList title="Benefit" value={lowongan.benefit} />
                  {rincianKosong && (
                    <p className="text-[12.5px] text-moss">
                      Informasi deskripsi, persyaratan, kualifikasi, dan benefit belum tersedia.
                    </p>
                  )}
                </div>
              </Panel>

              <Panel title="Informasi lowongan">
                <div>
                  <InfoRow icon={MapPin} label="Lokasi" value={lowongan.lokasi} />
                  <InfoRow
                    icon={Clock3}
                    label="Sistem kerja"
                    value={lowongan.sistem_kerja || lowongan.tipe_kerja}
                  />
                  <InfoRow icon={CalendarClock} label="Durasi" value={lowongan.durasi} />
                  <InfoRow
                    icon={GraduationCap}
                    label="Jurusan yang sesuai"
                    value={lowongan.jurusan}
                  />
                  <InfoRow
                    icon={CalendarClock}
                    label="Tanggal mulai"
                    value={formatTanggal(lowongan.tanggal_buka)}
                  />
                  <InfoRow
                    icon={CalendarClock}
                    label="Batas pendaftaran"
                    value={formatTanggal(lowongan.batas_pendaftaran)}
                  />
                </div>
              </Panel>
            </div>

            <div className="space-y-5">
              <Panel title="Kuota pendaftaran">
                <InfoRow
                  icon={Users}
                  label="Kuota"
                  value={
                    kuota.diketahui
                      ? `${kuota.terisi} dari ${kuota.kuota} terisi`
                      : "Belum tersedia"
                  }
                />
                {kuota.diketahui && (
                  <p className="mt-3 text-[11.5px] text-moss">
                    {kuota.penuh ? "Kuota lowongan sudah penuh." : `Sisa ${kuota.sisa} kuota.`}
                  </p>
                )}
              </Panel>

              <Panel title="Ajukan lamaran">
                {adaLamaran ? (
                  <p
                    className={`rounded-xl px-3 py-2.5 text-[12px] font-bold ${
                      gayaInfoLamaran[infoLamaran.tone] ?? gayaInfoLamaran.neutral
                    }`}
                  >
                    {infoLamaran.label}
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
