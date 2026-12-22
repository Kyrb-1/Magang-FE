import { useCallback } from "react";
import { ArrowLeft, CheckCircle2, CircleAlert, Clock3, ScrollText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DataPenerimaanPanel from "../../components/ui/DataPenerimaanPanel";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatWaktu } from "../../lib/format";
import { resolveLogoUrl } from "../lowongan/api";
import { getLamaranDiterima, getTimelineLamaran } from "./api";
import { riwayatStatusLabel, riwayatStatusTones } from "./constants";

const DOT_STYLES = {
  warning: "bg-amber-500 text-amber-950",
  info: "bg-sky-500 text-sky-950",
  success: "bg-emerald-600 text-white",
  danger: "bg-red-600 text-white",
  neutral: "bg-ink text-white",
};

const LIST_ICONS = {
  warning: Clock3,
  info: Clock3,
  success: CheckCircle2,
  danger: CircleAlert,
  neutral: ScrollText,
};

function TimelineSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-[120px] animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}

function bacaIdentitasPerusahaan(payload, fallbackLowongan) {
  const lowongan =
    payload?.lowongan ?? payload?.lamaran?.lowongan ?? fallbackLowongan ?? {};
  const perusahaan = lowongan.perusahaan ?? payload?.perusahaan;
  const nama =
    lowongan.nama_perusahaan ??
    (typeof perusahaan === "string"
      ? perusahaan
      : perusahaan?.nama ?? perusahaan?.nama_perusahaan) ??
    payload?.data_penerimaan?.nama_perusahaan;
  const posisi = lowongan.posisi ?? lowongan.judul ?? payload?.posisi_lowongan;
  const logoUrl = resolveLogoUrl({
    ...lowongan,
    perusahaan: lowongan.perusahaan ?? perusahaan,
  });

  if (!nama && !posisi && !logoUrl) return null;

  return { name: nama, position: posisi, logoUrl };
}

export default function TimelinePage() {
  usePageTitle("Timeline lamaran | RuangMagang");

  const { id } = useParams();
  const fetchTimeline = useCallback(() => getTimelineLamaran(id), [id]);
  const { data, loading, error, reload } = useApiResource(fetchTimeline, {
    key: `peserta:lamaran:timeline:${id}`,
  });

  const statusDiterima = data?.status_saat_ini === "diterima";
  const identitasLangsung = bacaIdentitasPerusahaan(data);
  const perluCariIdentitas =
    statusDiterima && (!identitasLangsung?.name || !identitasLangsung?.logoUrl);
  const fetchRiwayatPenerimaan = useCallback(
    () => (perluCariIdentitas ? getLamaranDiterima() : Promise.resolve({ items: [] })),
    [perluCariIdentitas],
  );
  const riwayatPenerimaan = useApiResource(fetchRiwayatPenerimaan, {
    key: `peserta:lamaran:timeline-identitas:${id}:${perluCariIdentitas ? "lookup" : "skip"}`,
  });
  const lamaranDiterima = riwayatPenerimaan.data?.items?.find(
    (item) => String(item.id ?? item.lamaran_id) === String(data?.id ?? id),
  );
  const timeline = data?.timeline?.filter(Boolean) ?? [];
  const identitasRiwayat = bacaIdentitasPerusahaan({}, lamaranDiterima?.lowongan);
  const perusahaan =
    identitasLangsung || identitasRiwayat
      ? {
          name: identitasLangsung?.name ?? identitasRiwayat?.name,
          position: identitasLangsung?.position ?? identitasRiwayat?.position,
          logoUrl: identitasLangsung?.logoUrl ?? identitasRiwayat?.logoUrl,
        }
      : null;
  const companyMissing =
    perluCariIdentitas && !perusahaan && !riwayatPenerimaan.loading && !riwayatPenerimaan.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/siswa/lamaran"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke riwayat lamaran
          </Link>
          <h1 className="mt-2 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Timeline lamaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {data?.status_label ?? "Status lamaran"} • catatan dari perusahaan dan sistem
          </p>
        </div>
      </div>

      {!loading && !error && data?.status_saat_ini === "diterima" && (
        <DataPenerimaanPanel
          data={data?.data_penerimaan}
          company={perusahaan}
          companyLoading={perluCariIdentitas && riwayatPenerimaan.loading}
          companyError={
            perluCariIdentitas && riwayatPenerimaan.error
              ? riwayatPenerimaan.error?.response?.data?.message ??
                "Identitas perusahaan gagal dimuat dari riwayat lamaran."
              : null
          }
          onRetryCompany={riwayatPenerimaan.reload}
          companyMissing={companyMissing}
          description="Rincian penerimaan dan pembimbing magang dari perusahaan."
          emptyMessage="Perusahaan sudah menerima lamaran Anda, tetapi data penerimaan belum diisi."
        />
      )}

      {loading ? (
        <TimelineSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
            Timeline lamaran gagal dimuat
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
            {error?.response?.data?.message ?? "Periksa koneksi ke server lalu coba lagi."}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : timeline.length === 0 ? (
        <EmptyState
          title="Timeline kosong"
          description="Lamaran ini belum memiliki catatan status. Riwayat akan tampil setelah terjadi perubahan status."
          icon={ScrollText}
        />
      ) : (
        <div className="relative space-y-5">
          <div className="absolute bottom-2 left-[15px] top-2 w-px bg-ink/10" aria-hidden="true" />
          {timeline.map((item, index) => {
            const tone = riwayatStatusTones[item.status] ?? "neutral";
            const Icon = LIST_ICONS[tone] ?? ScrollText;
            const label = riwayatStatusLabel[item.status] ?? item.status ?? "—";
            const from = item.status_sebelumnya
              ? riwayatStatusLabel[item.status_sebelumnya] ?? item.status_sebelumnya
              : null;

            return (
              <div key={`${item.waktu}-${index}`} className="flex gap-3">
                <span
                  className={`relative z-10 mt-1 grid size-7 shrink-0 place-items-center rounded-full ring-2 ring-cream-deep ${DOT_STYLES[tone]}`}
                >
                  <Icon className="size-3" aria-hidden="true" />
                </span>
                <article className="min-w-0 flex-1 rounded-[20px] border border-ink/5 bg-white/70 p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill tone={tone}>{label}</StatusPill>
                    <span className="text-[10.5px] font-semibold text-moss/70">
                      {formatWaktu(item.waktu)}
                    </span>
                  </div>
                  {item.oleh && (
                    <p className="mt-2 text-[10.5px] font-semibold text-moss/70 uppercase">
                      Oleh {item.oleh}
                    </p>
                  )}
                  {item.catatan && (
                    <p className="mt-1.5 text-[12px] leading-relaxed text-moss">{item.catatan}</p>
                  )}
                  {from && (
                    <p className="mt-1.5 text-[10.5px] font-semibold text-moss/70">
                      Sebelumnya: {from}
                    </p>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
