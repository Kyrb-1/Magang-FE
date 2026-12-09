import { ArrowUpRight, FileText, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { cariJudulLowongan } from "../lowongan/judul";
import { readStatusVerifikasi } from "./constants";

const cellClass = "border-y border-ink/5 bg-white/70 px-4 py-3";

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

function initialOf(nama) {
  return (nama ?? "?").charAt(0).toUpperCase();
}

export default function VerifikasiTable({ items, loading, hasFilter, judulMap }) {
  if (loading) return <TableSkeleton />;

  if (!items.length) {
    return (
      <EmptyState
        icon={FileText}
        title={hasFilter ? "Tidak ada lamaran sesuai filter" : "Belum ada lamaran masuk"}
        description={
          hasFilter
            ? "Ubah kata kunci atau filter untuk melihat lamaran lainnya."
            : "Lamaran yang masuk ke lowongan perusahaan Anda akan muncul di sini."
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Pelamar</th>
            <th className="px-4 pb-1 font-bold">Lowongan</th>
            <th className="px-4 pb-1 font-bold whitespace-nowrap">Tanggal daftar</th>
            <th className="px-4 pb-1 font-bold whitespace-nowrap">Dokumen</th>
            <th className="w-px px-4 pb-1 font-bold whitespace-nowrap">Status verifikasi</th>
            <th className="w-px px-4 pb-1 font-bold whitespace-nowrap">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((lamaran) => {
            const siswa = lamaran.siswa;
            const judul = cariJudulLowongan(judulMap, lamaran.lowongan);
            const statusLamaran = String(lamaran.status_lamaran ?? "").toLowerCase();
            const statusKeputusan = ["diterima", "ditolak", "dibatalkan"].includes(statusLamaran)
              ? statusLamaran
              : null;
            const status = statusKeputusan
              ? readStatusVerifikasi(statusKeputusan)
              : readStatusVerifikasi(
                  lamaran.status_verifikasi,
                  lamaran.status_verifikasi_label,
                );

            return (
              <tr key={lamaran.id}>
                <td className={`${cellClass} rounded-l-2xl border-l`}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-deep text-[12px] font-extrabold text-moss">
                      {siswa ? (
                        initialOf(siswa.nama_lengkap)
                      ) : (
                        <UserRound className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">
                        {siswa?.nama_lengkap ?? "Data pelamar tidak tersedia"}
                      </p>
                      <p className="truncate text-[11.5px] font-semibold text-moss">
                        {siswa?.nis ? `NIS ${siswa.nis}` : "NIS belum tersedia"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={cellClass}>
                  <p className="max-w-[220px] truncate text-[12.5px] font-bold text-ink">
                    {judul || "Lowongan tidak tersedia"}
                  </p>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>
                  <p className="text-[12px] font-semibold text-ink">
                    {formatWaktu(lamaran.tanggal_daftar)}
                  </p>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss">
                    <FileText className="size-3.5" aria-hidden="true" />
                    {lamaran.jumlah_dokumen ?? 0} dokumen
                  </span>
                </td>
                <td className={`${cellClass} w-px whitespace-nowrap`}>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </td>
                <td className={`${cellClass} w-px rounded-r-2xl border-r text-right whitespace-nowrap`}>
                  <Link
                    to={`/perusahaan/verifikasi/${lamaran.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
                  >
                    Periksa
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
