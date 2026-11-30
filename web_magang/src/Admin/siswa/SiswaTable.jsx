import { CircleAlert, Pencil, Trash2, UserRound } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { resolveFotoUrl } from "./api";

function Avatar({ siswa }) {
  const initial = siswa.nama_lengkap?.charAt(0)?.toUpperCase() ?? "S";

  return (
    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 to-leaf text-[12px] font-extrabold text-white">
      {siswa.foto_url ? (
        <img src={siswa.foto_url} alt="" className="size-full object-cover" />
      ) : (
        initial || <UserRound className="size-4" aria-hidden="true" />
      )}
    </span>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

export default function SiswaTable({ items, loading, error, onEdit, onDelete, onRetry }) {
  if (loading) return <TableSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
        <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
        <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Data siswa gagal dimuat</p>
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
        title="Belum ada data siswa"
        description="Data akan muncul setelah siswa terdaftar. Sesuaikan kata kunci atau filter jika pencarian tidak menemukan hasil."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[960px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="px-4 pb-1 font-bold">Siswa</th>
            <th className="px-4 pb-1 font-bold">Akun</th>
            <th className="px-4 pb-1 font-bold">Kelas</th>
            <th className="px-4 pb-1 font-bold">Penempatan</th>
            <th className="px-4 pb-1 font-bold">Status</th>
            <th className="px-4 pb-1 text-right font-bold">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((siswa) => (
            <tr key={siswa.id} className="group">
              <td className="rounded-l-2xl border-y border-l border-ink/5 bg-white/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar siswa={{ ...siswa, foto_url: resolveFotoUrl(siswa) }} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-extrabold text-ink">{siswa.nama_lengkap}</p>
                    <p className="text-[11.5px] font-semibold text-moss">NIS {siswa.nis}</p>
                  </div>
                </div>
              </td>
              <td className="border-y border-ink/5 bg-white/70 px-4 py-3">
                <p className="text-[12.5px] font-bold text-ink">{siswa.akun?.username ?? "—"}</p>
                <p className="truncate text-[11.5px] text-moss">{siswa.akun?.email ?? "—"}</p>
              </td>
              <td className="border-y border-ink/5 bg-white/70 px-4 py-3">
                <p className="text-[12.5px] font-bold text-ink">{siswa.kelas || "—"}</p>
                <p className="truncate text-[11.5px] text-moss">{siswa.jurusan || "—"}</p>
              </td>
              <td className="border-y border-ink/5 bg-white/70 px-4 py-3">
                {siswa.tempat_magang ? (
                  <>
                    <p className="truncate text-[12.5px] font-bold text-ink">
                      {siswa.tempat_magang.posisi || "—"}
                    </p>
                    <p className="truncate text-[11.5px] text-moss">
                      {siswa.tempat_magang.nama_perusahaan || "—"}
                    </p>
                  </>
                ) : (
                  <p className="text-[11.5px] text-moss/70">Belum ditempatkan</p>
                )}
              </td>
              <td className="border-y border-ink/5 bg-white/70 px-4 py-3">
                <StatusPill tone={siswa.akun?.status === "aktif" ? "success" : "neutral"}>
                  {siswa.akun?.status === "aktif" ? "Aktif" : "Nonaktif"}
                </StatusPill>
              </td>
              <td className="rounded-r-2xl border-y border-r border-ink/5 bg-white/70 px-4 py-3">
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(siswa.id)}
                    aria-label={`Ubah data ${siswa.nama_lengkap}`}
                    className="grid size-8 place-items-center rounded-full border border-ink/10 bg-white text-moss transition hover:text-ink"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(siswa)}
                    aria-label={`Hapus data ${siswa.nama_lengkap}`}
                    className="grid size-8 place-items-center rounded-full border border-ink/10 bg-white text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
