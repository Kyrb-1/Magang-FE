import { UserRound } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { readStatusPendaftar } from "./constants";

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

export default function PendaftarTable({ items, loading, hasFilter }) {
  if (loading) return <TableSkeleton />;

  if (!items.length) {
    return (
      <EmptyState
        title={hasFilter ? "Tidak ada pendaftar sesuai filter" : "Belum ada pendaftar"}
        description={
          hasFilter
            ? "Ubah atau reset filter status untuk melihat pendaftar lainnya."
            : "Pendaftar yang melamar lowongan ini akan muncul di sini."
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Pelamar</th>
            <th className="px-4 pb-1 font-bold">Kelas & jurusan</th>
            <th className="px-4 pb-1 font-bold">Tanggal daftar</th>
            <th className="px-4 pb-1 font-bold">Status</th>
          </tr>
        </thead>
        <tbody>
          {items.map((pendaftar) => {
            const siswa = pendaftar.siswa;
            const status = readStatusPendaftar(pendaftar.status);

            return (
              <tr key={pendaftar.id}>
                <td className={`${cellClass} rounded-l-2xl border-l`}>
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
                      </p>
                    </div>
                  </div>
                </td>
                <td className={cellClass}>
                  <p className="text-[12.5px] font-bold text-ink">{siswa?.kelas || "—"}</p>
                  <p className="mt-0.5 truncate text-[11.5px] text-moss">
                    {siswa?.jurusan || "Jurusan belum diisi"}
                  </p>
                </td>
                <td className={cellClass}>
                  <p className="text-[12px] font-bold text-ink">
                    {formatWaktu(pendaftar.tanggal_daftar)}
                  </p>
                </td>
                <td className={`${cellClass} rounded-r-2xl border-r`}>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
