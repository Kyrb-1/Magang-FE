import { ArrowUpRight, FileText, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { daftarKurang, readKesiapan } from "./constants";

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

export default function KonfirmasiTable({ items, loading, hasFilter, tampilkan }) {
  if (loading) return <TableSkeleton />;

  if (!items.length) {
    const kosong =
      tampilkan === "siap" && !hasFilter
        ? {
            title: "Belum ada lamaran yang siap diputuskan",
            description:
              "Selesaikan verifikasi seluruh dokumen wajib terlebih dahulu. Lamaran yang belum siap tetap dapat dilihat pada filter semua lamaran.",
          }
        : {
            title: hasFilter ? "Tidak ada lamaran sesuai filter" : "Belum ada lamaran menunggu keputusan",
            description: hasFilter
              ? "Ubah kata kunci, lowongan, atau tampilan daftar untuk melihat lamaran lainnya."
              : "Lamaran berstatus menunggu akan muncul di sini setelah pelamar mengirimkan berkasnya.",
          };

    return <EmptyState icon={FileText} title={kosong.title} description={kosong.description} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Pelamar</th>
            <th className="px-4 pb-1 font-bold">Lowongan</th>
            <th className="px-4 pb-1 font-bold">Tanggal daftar</th>
            <th className="px-4 pb-1 font-bold">Dokumen</th>
            <th className="px-4 pb-1 font-bold">Kesiapan</th>
            <th className="px-4 pb-1 font-bold">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((lamaran) => {
            const siswa = lamaran.siswa;
            const kesiapan = readKesiapan(lamaran.siap_diputuskan);
            const kurang = daftarKurang(lamaran.kurang);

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
                </td>``
                <td className={cellClass}>
                  <p className="max-w-[220px] truncate text-[12.5px] font-bold text-ink">
                    {lamaran.lowongan?.posisi ?? "Lowongan tidak tersedia"}
                  </p>
                </td>

                <td className={cellClass}>
                  <p className="text-[12px] font-semibold text-ink">
                    {formatWaktu(lamaran.tanggal_daftar)}
                  </p>
                </td>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
                <td className={cellClass}>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss">
                    <FileText className="size-3.5" aria-hidden="true" />
                    {lamaran.jumlah_dokumen ?? 0} dokumen
                  </span>
                </td>

                <td className={cellClass}>
                  <StatusPill tone={kesiapan.tone}>{kesiapan.label}</StatusPill>
                  {!lamaran.siap_diputuskan && kurang.length > 0 && (
                    <p
                      className="mt-1 max-w-[240px] truncate text-[11px] font-semibold text-moss"
                      title={kurang.join("; ")}
                    >
                      {kurang.join("; ")}
                    </p>
                  )}
                </td>
                <td className={`${cellClass} rounded-r-2xl border-r text-right`}>
                  <Link
                    to={`/perusahaan/konfirmasi/${lamaran.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
                  >
                    Tinjau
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
