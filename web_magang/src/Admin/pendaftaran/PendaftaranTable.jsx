import { Building2, CircleAlert, Eye, UserRound } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { readStatusPendaftaran } from "./constants";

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

function initialOf(nama) {
  return (nama ?? "?").charAt(0).toUpperCase();
}

function Pelamar({ siswa }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-deep text-[12px] font-extrabold text-moss">
        {siswa ? initialOf(siswa.nama_lengkap) : <UserRound className="size-4" aria-hidden="true" />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-extrabold text-ink">
          {siswa?.nama_lengkap ?? "Data pelamar tidak tersedia"}
        </p>
        <p className="truncate text-[11.5px] font-semibold text-moss">
          {siswa?.nis ? `NIS ${siswa.nis}` : "—"}
          {siswa?.kelas ? ` • ${siswa.kelas}` : ""}
        </p>
      </div>
    </div>
  );
}

export default function PendaftaranTable({ items, loading, error, hasFilter, onRetry, onDetail }) {
  if (loading) return <TableSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
        <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
        <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
          Pendaftaran gagal dimuat
        </p>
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
        title={hasFilter ? "Tidak ada pendaftaran sesuai filter" : "Belum ada pendaftaran"}
        description={
          hasFilter
            ? "Ubah kata kunci atau reset filter status untuk melihat pendaftaran lainnya."
            : "Pendaftaran yang dikirim siswa akan muncul di sini."
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[960px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Pelamar</th>
            <th className="px-4 pb-1 font-bold">Lowongan</th>
            <th className="px-4 pb-1 font-bold">Perusahaan</th>
            <th className="px-4 pb-1 font-bold">Tanggal daftar</th>
            <th className="px-4 pb-1 font-bold">Status</th>
            <th className="px-4 pb-1 font-bold">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((pendaftaran) => {
            const status = readStatusPendaftaran(pendaftaran.status);

            return (
              <tr key={pendaftaran.id}>
                <td className={`${cellClass} rounded-l-2xl border-l`}>
                  <Pelamar siswa={pendaftaran.siswa} />
                </td>
                <td className={cellClass}>
                  <p className="truncate text-[12.5px] font-bold text-ink">
                    {pendaftaran.lowongan?.judul ?? "Lowongan tidak tersedia"}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-moss">
                    {[pendaftaran.lowongan?.bidang, pendaftaran.lowongan?.lokasi]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </p>
                </td>
                <td className={cellClass}>
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-cream-deep/70 text-moss">
                      <Building2 className="size-3.5" aria-hidden="true" />
                    </span>
                    <p className="truncate text-[12.5px] font-bold text-ink">
                      {pendaftaran.perusahaan?.nama ?? "—"}
                    </p>
                  </div>
                </td>
                <td className={cellClass}>
                  <p className="text-[12px] font-bold text-ink">
                    {formatWaktu(pendaftaran.tanggal_daftar)}
                  </p>
                </td>
                <td className={cellClass}>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </td>
                <td className={`${cellClass} rounded-r-2xl border-r`}>
                  <button
                    type="button"
                    onClick={() => onDetail?.(pendaftaran)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    Detail
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
