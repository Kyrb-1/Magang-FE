import { useState } from "react";
import {
  Building2,
  CalendarClock,
  Clock3,
  MapPin,
  Send,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import StatusPill from "../../components/ui/StatusPill";
import ProgressBar from "../../components/ui/ProgressBar";
import { formatTanggal, hariTersisa } from "../../lib/format";
import { resolveLogoUrl } from "../../Peserta/lowongan/api";
import { bacaKuota } from "../../Peserta/lowongan/quota";
import { statusLabels, statusTones } from "../../Peserta/lowongan/constants";
import { statusLowongan } from "../../Peserta/lowongan/status";

function DetailChip({ icon: Icon, children }) {
  if (!children) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[10.5px] font-semibold text-moss ring-1 ring-ink/5">
      <Icon className="size-3" aria-hidden="true" />
      {children}
    </span>
  );
}

function CompanyLogo({ lowongan, perusahaan }) {
  const [broken, setBroken] = useState(false);
  const logoUrl = resolveLogoUrl(lowongan);

  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-base font-bold text-white">
      {logoUrl && !broken ? (
        <img
          src={logoUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        perusahaan.charAt(0).toUpperCase()
      )}
    </div>
  );
}

function statusPendaftaran(lowongan) {
  const daysRemaining = hariTersisa(lowongan.batas_pendaftaran);

  if (daysRemaining !== null) {
    return daysRemaining < 0 ? "ditutup" : "aktif";
  }

  return statusLowongan(lowongan);
}

export default function JobCard({ lowongan }) {
  const { kuota, terisi, sisa, terisiDiketahui, diketahui, penuh } = bacaKuota(lowongan);
  const status = statusPendaftaran(lowongan);
  const perusahaan = lowongan.nama_perusahaan || "Perusahaan";
  const persen =
    diketahui && terisiDiketahui && kuota > 0
      ? Math.min(Math.round((terisi / kuota) * 100), 100)
      : 0;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-5 transition-colors hover:border-leaf/40">
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo lowongan={lowongan} perusahaan={perusahaan} />
        <StatusPill tone={statusTones[status]}>{statusLabels[status]}</StatusPill>
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-bold tracking-[0.12em] text-moss/70 uppercase">
          {lowongan.bidang || "Umum"}
        </p>
        <h3 className="mt-1 text-[17px] leading-snug font-extrabold tracking-tight">
          {lowongan.posisi || "Lowongan magang"}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-moss">
          <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{perusahaan}</span>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <DetailChip icon={MapPin}>{lowongan.lokasi}</DetailChip>
        <DetailChip icon={Clock3}>{lowongan.sistem_kerja || lowongan.tipe_kerja}</DetailChip>
        <DetailChip icon={CalendarClock}>{lowongan.durasi}</DetailChip>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 text-[11px] font-bold text-moss">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden="true" />
            {diketahui
              ? terisiDiketahui
                ? `${terisi} dari ${kuota} kuota terisi`
                : `${kuota} kuota tersedia`
              : "Kuota belum tersedia"}
          </span>
          {terisiDiketahui && (
            <span className={penuh ? "text-moss/60" : "text-emerald-800"}>
              {penuh ? "Kuota penuh" : `Sisa ${sisa} kuota`}
            </span>
          )}
        </div>

        {diketahui && terisiDiketahui && kuota > 0 && (
          <ProgressBar
            value={persen}
            size="sm"
            label={`Kuota terisi ${terisi} dari ${kuota}`}
            className="mt-2"
          />
        )}

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.14em] text-moss/70 uppercase">
              Batas pendaftaran
            </p>
            <p className="mt-0.5 text-[12.5px] font-extrabold text-ink">
              {formatTanggal(lowongan.batas_pendaftaran)}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold ${
              status === "aktif"
                ? "bg-lime-50 text-emerald-800 ring-1 ring-emerald-700/10"
                : "bg-cream text-moss ring-1 ring-ink/5"
            }`}
          >
            {statusLabels[status]}
          </span>
        </div>

        <Link
          to="/daftar"
          aria-label={`Mendaftar untuk melamar ${lowongan.posisi} di ${perusahaan}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5"
        >
          <Send className="size-4" aria-hidden="true" />
          Lamar sekarang
        </Link>
      </div>
    </article>
  );
}
