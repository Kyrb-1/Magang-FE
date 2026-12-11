import { BriefcaseBusiness, CircleAlert, Lock, LockOpen, Pencil, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal, hariTersisa } from "../../lib/format";
import {
  statusLabels,
  statusPendaftaranLabels,
  statusPendaftaranTones,
  tipeKerjaLabels,
} from "./constants";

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

function statusPill(lowongan) {
  const status = lowongan.status_pendaftaran ?? lowongan.status;

  return {
    label: statusPendaftaranLabels[status] ?? statusLabels[status] ?? status ?? "—",
    tone: statusPendaftaranTones[status] ?? (lowongan.status === "buka" ? "success" : "neutral"),
  };
}

function masihBuka(lowongan) {
  const status = String(lowongan.status_pendaftaran ?? lowongan.status ?? "").toLowerCase();

  return !["tutup", "ditutup", "berakhir"].includes(status);
}

function sudahTutup(lowongan) {
  return !masihBuka(lowongan);
}

export default function LowonganTable({
  items,
  loading,
  error,
  onRetry,
  onEdit,
  onTutup,
  onBuka,
  onDelete,
}) {
  if (loading) return <TableSkeleton />;

  if (error) {
    const belumDiverifikasi = error?.response?.status === 403;

    return (
      <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
        <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
        <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
          {belumDiverifikasi ? "Akun belum diverifikasi oleh admin" : "Lowongan gagal dimuat"}
        </p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
          {belumDiverifikasi
            ? "Anda dapat mengelola lowongan setelah akun perusahaan disetujui."
            : "Periksa koneksi ke backend lalu coba lagi."}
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
        description="Tambahkan lowongan pertama agar mulai terlihat oleh calon peserta magang."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1000px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Lowongan</th>
            <th className="px-4 pb-1 font-bold whitespace-nowrap">Penempatan</th>
            <th className="px-4 pb-1 font-bold whitespace-nowrap">Periode</th>
            <th className="px-4 pb-1 font-bold whitespace-nowrap">Kuota</th>
            <th className="w-px px-4 pb-1 font-bold whitespace-nowrap">Status</th>
            <th className="w-px px-4 pb-1 text-right font-bold whitespace-nowrap">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((lowongan) => {
            const pill = statusPill(lowongan);
            const sisa = hariTersisa(lowongan.tanggal_tutup);
            const kuota = Number(lowongan.kuota ?? 0);
            const terisi = Number(lowongan.terisi ?? 0);
            const sisaKuota = Number(lowongan.sisa_kuota ?? Math.max(kuota - terisi, 0));

            return (
              <tr key={lowongan.id}>
                <td className={`${cellClass} rounded-l-2xl border-l`}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                      <BriefcaseBusiness className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">
                        {lowongan.posisi ?? lowongan.judul}
                      </p>
                      <p className="truncate text-[11.5px] font-semibold text-moss">
                        {lowongan.bidang || "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>
                  <p className="text-[12.5px] font-bold text-ink">{lowongan.lokasi || "—"}</p>
                  <p className="mt-0.5 truncate text-[11.5px] text-moss">
                    {[
                      tipeKerjaLabels[lowongan.tipe_kerja] ?? lowongan.sistem_kerja,
                      lowongan.durasi_bulan ? `${lowongan.durasi_bulan} bulan` : null,
                    ]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </p>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>
                  <p className="text-[12px] font-bold text-ink">
                    {formatTanggal(lowongan.tanggal_buka)} – {formatTanggal(lowongan.tanggal_tutup)}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-moss">
                    {sisa === null
                      ? "—"
                      : sisa > 0
                        ? `${sisa} hari lagi`
                        : sisa === 0
                          ? "Ditutup hari ini"
                          : "Sudah lewat"}

                  </p>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>
                  <p className="text-[12.5px] font-bold text-ink">
                    {terisi} / {kuota}
                  </p>
                  <p className="text-[11.5px] text-moss">
                    {sisaKuota > 0 ? `Sisa ${sisaKuota} kuota` : "Kuota penuh"}
                  </p>
                </td>
                <td className={`${cellClass} w-px whitespace-nowrap`}>
                  <StatusPill tone={pill.tone}>{pill.label}</StatusPill>
                </td>
                <td className={`${cellClass} w-px rounded-r-2xl border-r whitespace-nowrap`}>
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      to={`/perusahaan/pendaftaran?lowongan=${lowongan.id}`}
                      aria-label={`Lihat pendaftar lowongan ${lowongan.posisi ?? lowongan.judul}`}
                      className="grid size-8 place-items-center rounded-full border border-ink/10 bg-white text-moss transition hover:text-ink"
                    >
                      <Users className="size-3.5" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit(lowongan)}
                      aria-label={`Ubah lowongan ${lowongan.posisi ?? lowongan.judul}`}
                      className="grid size-8 place-items-center rounded-full border border-ink/10 bg-white text-moss transition hover:text-ink"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </button>
                    {onTutup && masihBuka(lowongan) && (
                      <button
                        type="button"
                        onClick={() => onTutup(lowongan)}
                        aria-label={`Tutup lowongan ${lowongan.posisi ?? lowongan.judul}`}
                        className="grid size-8 place-items-center rounded-full border border-amber-700/15 bg-white text-amber-700 transition hover:bg-amber-50"
                      >
                        <Lock className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {onBuka && sudahTutup(lowongan) && (
                      <button
                        type="button"
                        onClick={() => onBuka(lowongan)}
                        aria-label={`Buka kembali lowongan ${lowongan.posisi ?? lowongan.judul}`}
                        className="grid size-8 place-items-center rounded-full border border-emerald-700/15 bg-white text-emerald-700 transition hover:bg-emerald-50"
                      >
                        <LockOpen className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDelete(lowongan)}
                      aria-label={`Hapus lowongan ${lowongan.posisi ?? lowongan.judul}`}
                      className="grid size-8 place-items-center rounded-full border border-red-600/15 bg-white text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
