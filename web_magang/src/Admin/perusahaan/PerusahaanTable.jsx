import { useState } from "react";
import { Building2, CircleAlert, Eye } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import StatusPill from "../../components/ui/StatusPill";
import { readStatusPerusahaan } from "./constants";
import { resolveLogoUrl } from "./api";

const cellClass = "border-y border-ink/5 bg-white/70 px-2 py-3 sm:px-3";

function CompanyLogo({ perusahaan }) {
  const [gagal, setGagal] = useState(false);
  const logo = resolveLogoUrl(perusahaan);
  const initial = (perusahaan.nama ?? "P").charAt(0).toUpperCase();

  return (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-600 to-leaf text-[13px] font-extrabold text-white">
      {logo && !gagal ? (
        <img
          src={logo}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          onError={() => setGagal(true)}
        />
      ) : initial || <Building2 className="size-4" aria-hidden="true" />}
    </span>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

export default function PerusahaanTable({ items, loading, error, onDetail, onRetry }) {
  if (loading) return <TableSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
        <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
        <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
          Data perusahaan gagal dimuat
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
        title="Belum ada perusahaan"
        description="Perusahaan yang mendaftar akan muncul di sini. Sesuaikan kata kunci atau filter jika pencarian tidak menemukan hasil."
      />
    );
  }

  return (
    <div className="w-full min-w-0">
      <table className="w-full table-fixed border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">
            <th className="w-[56%] px-2 pb-1 font-bold lg:w-[27%]">Perusahaan</th>
            <th className="hidden px-3 pb-1 font-bold lg:table-cell lg:w-[27%]">Kontak</th>
            <th className="hidden px-3 pb-1 font-bold lg:table-cell lg:w-[16%]">Lowongan</th>
            <th className="w-[22%] px-2 pb-1 font-bold lg:w-[13%]">Status</th>
            <th className="w-[22%] px-2 pb-1 text-right font-bold lg:w-[17%]">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((perusahaan) => {
            const status = readStatusPerusahaan(perusahaan.status);

            return (
              <tr key={perusahaan.id} className="group">
                <td className={`${cellClass} rounded-l-2xl border-l`}>
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <CompanyLogo perusahaan={perusahaan} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">
                        {perusahaan.nama}
                      </p>
                      <p className="truncate text-[11.5px] font-semibold text-moss">
                        {perusahaan.bidang || "Bidang belum diisi"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={`${cellClass} hidden lg:table-cell`}>
                  <p className="truncate text-[12.5px] font-bold text-ink">
                    {perusahaan.akun?.email ?? "—"}
                  </p>
                  <p className="truncate text-[11.5px] text-moss">
                    {perusahaan.no_telepon || "Nomor belum diisi"}
                  </p>
                </td>
                <td className={`${cellClass} hidden lg:table-cell`}>
                  <p className="text-[12.5px] font-bold text-ink">
                    {perusahaan.lowongan_dibuka ?? 0} dibuka
                  </p>
                  <p className="text-[11.5px] text-moss">
                    dari {perusahaan.jumlah_lowongan ?? 0} lowongan
                  </p>
                </td>
                <td className={cellClass}>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </td>
                <td className={`${cellClass} rounded-r-2xl border-r`}>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onDetail(perusahaan.id)}
                      aria-label={`Lihat detail ${perusahaan.nama}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-2.5 py-2 text-[11.5px] font-bold text-moss transition hover:text-ink sm:px-3.5"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Detail</span>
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
