import { BriefcaseBusiness, CircleAlert } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal } from "../../lib/format";
import { statusLabels, statusPendaftaranTones } from "./constants";

const cellClass = "border-y border-ink/5 bg-white/70 px-4 py-3";

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

function Penempatan({ lowongan }) {
  const detail = [
    lowongan.bidang,
    lowongan.tipe_kerja,
    lowongan.durasi_bulan ? `${lowongan.durasi_bulan} bulan` : null,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <>
      <p className="text-[12.5px] font-bold text-ink">{lowongan.lokasi || "—"}</p>
      <p className="mt-0.5 truncate text-[11.5px] text-moss">{detail || "—"}</p>
    </>
  );
}

function Periode({ lowongan }) {
  const sisa = lowongan.sisa_hari;

  return (
    <>
      <p className="text-[12px] font-bold text-ink">
        {formatTanggal(lowongan.tanggal_buka)} – {formatTanggal(lowongan.tanggal_tutup)}
      </p>
      {sisa != null && (
        <p className="mt-0.5 text-[11.5px] text-moss">
          {sisa > 0 ? `${sisa} hari lagi` : "Tidak ada sisa hari"}
        </p>
      )}
    </>
  );
}

function statusPill(lowongan) {
  const label = lowongan.status_pendaftaran ?? statusLabels[lowongan.status] ?? lowongan.status;
  const tone =
    statusPendaftaranTones[label] ?? (lowongan.status === "buka" ? "success" : "neutral");

  return { label, tone };
}

export default function LowonganTable({ items, loading, error, onRetry }) {
  if (loading) return <TableSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
        <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
        <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Data lowongan gagal dimuat</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
          Periksa koneksi ke backend lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        title="Belum ada lowongan"
        description="Lowongan yang dipublikasikan akun perusahaan akan muncul di sini."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Lowongan</th>
            <th className="px-4 pb-1 font-bold">Penempatan</th>
            <th className="px-4 pb-1 font-bold">Periode</th>
            <th className="px-4 pb-1 font-bold">Kuota</th>
            <th className="px-4 pb-1 font-bold">Status</th>
          </tr>
        </thead>
        <tbody>
          {items.map((lowongan) => {
            const pill = statusPill(lowongan);

            return (
              <tr key={lowongan.id}>
                <td className={`${cellClass} rounded-l-2xl border-l`}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                      <BriefcaseBusiness className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">{lowongan.judul}</p>
                      <p className="truncate text-[11.5px] font-semibold text-moss">
                        {lowongan.nama_perusahaan}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={cellClass}>
                  <Penempatan lowongan={lowongan} />
                </td>
                <td className={cellClass}>
                  <Periode lowongan={lowongan} />
                </td>
                <td className={cellClass}>
                  <p className="text-[12.5px] font-bold text-ink">{lowongan.kuota ?? "—"}</p>
                  <p className="text-[11.5px] text-moss">peserta</p>
                </td>
                <td className={`${cellClass} rounded-r-2xl border-r`}>
                  <StatusPill tone={pill.tone}>{pill.label}</StatusPill>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
