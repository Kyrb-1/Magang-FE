import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Ban,
  Building2,
  CalendarClock,
  CircleCheck,
  CircleX,
  Clock,
  Clock3,
  Info,
  MapPin,
  Send,
  Users,
} from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal, labelHariTersisa } from "../../lib/format";
import { resolveLogoUrl } from "./api";
import { lamaranInfo, statusLabels, statusTones } from "./constants";
import { bacaKuota } from "./quota";
import { statusLowongan } from "./status";

const ikonLamaran = {
  success: CircleCheck,
  warning: Clock,
  info: Clock,
  danger: CircleX,
  neutral: Ban,
};

const gayaLamaran = {
  success: "bg-emerald-50 text-emerald-900 ring-emerald-700/15",
  warning: "bg-amber-50 text-amber-900 ring-amber-700/15",
  info: "bg-sky-50 text-sky-900 ring-sky-700/15",
  danger: "bg-red-50 text-red-800 ring-red-600/15",
  neutral: "bg-ink/5 text-moss ring-ink/10",
};

function Logo({ lowongan }) {
  const [broken, setBroken] = useState(false);
  const url = resolveLogoUrl(lowongan);
  const initial = (lowongan.nama_perusahaan ?? "?").charAt(0).toUpperCase();

  return (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-leaf text-base font-extrabold text-white">
      {url && !broken ? (
        <img src={url} alt="" className="size-full object-cover" onError={() => setBroken(true)} />
      ) : (
        initial
      )}
    </span>
  );
}

function Chip({ icon: Icon, children }) {
  if (!children) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[10.5px] font-semibold text-moss ring-1 ring-ink/5">
      <Icon className="size-3" aria-hidden="true" />
      {children}
    </span>
  );
}

export default function LowonganCard({ lowongan }) {
  const { kuota, terisi, sisa, terisiDiketahui, diketahui, penuh } = bacaKuota(lowongan);
  const persen =
    diketahui && terisiDiketahui && kuota > 0
      ? Math.min(Math.round((terisi / kuota) * 100), 100)
      : 0;
  const status = statusLowongan(lowongan);
  const sudahMelamar = Boolean(lowongan.sudah_mendaftar ?? lowongan.sudah_daftar);
  const statusLamaran = lowongan.status_lamaran ?? null;
  const lamaranTampil =
    statusLamaran && statusLamaran !== "dibatalkan"
      ? statusLamaran
      : lowongan.pernah_ditolak
        ? "ditolak"
        : null;
  const adaLamaran = Boolean(lamaranTampil) || (sudahMelamar && !statusLamaran);
  const infoLamaran = lamaranInfo[lamaranTampil] ?? {
    label: "Pendaftaran diajukan",
    tone: "neutral",
  };
  const IkonLamaran = ikonLamaran[infoLamaran.tone] ?? CircleCheck;
  const bisaMelamar =
    !adaLamaran &&
    (typeof lowongan.bisa_dilamar === "boolean"
      ? lowongan.bisa_dilamar
      : status === "aktif" && !penuh);

  const labelTombol =
    status === "belum"
      ? "Belum dibuka"
      : status !== "aktif"
        ? "Pendaftaran ditutup"
        : penuh
          ? "Kuota penuh"
          : "Belum dapat dilamar";
  const detailUrl = `/siswa/lowongan/${lowongan.id}`;

  return (
    <article className="group relative flex h-full cursor-pointer flex-col rounded-[26px] border border-ink/10 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-leaf/30 hover:shadow-[0_30px_60px_-42px_rgba(5,46,22,0.55)]">
      <Link
        to={detailUrl}
        aria-label={`Lihat detail lowongan ${lowongan.posisi} di ${lowongan.nama_perusahaan}`}
        className="absolute inset-0 z-0 rounded-[26px] focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
      />
      <div className="pointer-events-none relative z-10">
      <div className="flex items-start justify-between gap-3">
        <Logo lowongan={lowongan} />
        <StatusPill tone={statusTones[status]}>{statusLabels[status]}</StatusPill>
      </div>

      <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-moss/70 uppercase">
        {lowongan.bidang || "Umum"}
      </p>
      <div className="mt-1 flex items-center gap-1.5">
        <h3 className="text-[17px] leading-snug font-extrabold tracking-tight text-ink">
          {lowongan.posisi}
        </h3>
        <ArrowUpRight
          className="size-4 shrink-0 text-moss opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-semibold text-moss">
        <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{lowongan.nama_perusahaan}</span>
      </p>
      
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip icon={MapPin}>{lowongan.lokasi}</Chip>
        <Chip icon={Clock3}>{lowongan.sistem_kerja || lowongan.tipe_kerja}</Chip>
        <Chip icon={CalendarClock}>{lowongan.durasi}</Chip>
      </div>

      <div className="mt-5">
        {diketahui ? (
          <>
            <div className="flex items-center justify-between text-[11.5px] font-bold text-moss">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" />
                {terisiDiketahui
                  ? `${terisi} dari ${kuota} terisi`
                  : `${kuota} kursi tersedia`}
              </span>
              <span className={penuh ? "text-moss/60" : "text-emerald-800"}>
                {terisiDiketahui
                  ? penuh
                    ? "Kuota penuh"
                    : `Sisa ${sisa}`
                  : "Kuota tersedia"}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream-deep">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-leaf"
                style={{ width: `${persen}%` }}
              />
            </div>
          </>
        ) : (
          <p className="flex items-start gap-1.5 rounded-xl bg-cream/70 px-3 py-2 text-[11px] leading-relaxed font-semibold text-moss">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Informasi kuota belum tersedia dari server.
          </p>
        )}
      </div>

      <div className="mt-auto border-t border-ink/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.14em] text-moss/70 uppercase">
              Batas pendaftaran
            </p>
            <p className="mt-0.5 text-[12.5px] font-extrabold text-ink">
              {formatTanggal(lowongan.batas_pendaftaran)}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
              status === "aktif"
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-700/15"
                : "bg-ink/5 text-moss ring-1 ring-ink/10"
            }`}
          >
            {labelHariTersisa(lowongan.batas_pendaftaran, status)}
          </span>
        </div>
      
        <Link
          to={detailUrl}
          className="relative z-20 mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-emerald-800 underline-offset-2 pointer-events-auto hover:underline"
        >
          Lihat detail lowongan
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>

        <div className="relative z-20 mt-3">
          {adaLamaran ? (
            <div
              className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 ring-1 ${gayaLamaran[infoLamaran.tone]}`}
            >
              <IkonLamaran className="size-4 shrink-0" aria-hidden="true" />
              <p className="text-[12px] leading-snug font-bold">{infoLamaran.label}</p>
            </div>
          ) : bisaMelamar ? (
            <Link
              to={`/siswa/lowongan/${lowongan.id}/lamaran`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition pointer-events-auto hover:-translate-y-0.5"
            >
              <Send className="size-4" aria-hidden="true" />
              Lamar sekarang
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-cream-deep px-4 py-2.5 text-[12.5px] font-bold text-moss/60 pointer-events-auto"
            >
              <Send className="size-4" aria-hidden="true" />
              {labelTombol}
            </button>
          )}
        </div>
      </div>
      </div>
    </article>
  );
}
