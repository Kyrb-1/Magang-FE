import {
  ArrowRight,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatWaktu } from "../../lib/format";
import StatusPill from "../../components/ui/StatusPill";

function namaPerusahaan(lowongan) {
  if (typeof lowongan?.perusahaan === "string") return lowongan.perusahaan;

  return (
    lowongan?.perusahaan?.nama ??
    lowongan?.nama_perusahaan ??
    "Informasi perusahaan belum tersedia"
  );
}

export default function RiwayatPenerimaanNotice({ penerimaan }) {
  const total = Number(penerimaan?.total ?? 0);
  const items = Array.isArray(penerimaan?.items) ? penerimaan.items : [];
  const adaBeberapaPenerimaan = total > 1;

  if (total === 0) return null;

  const Icon = adaBeberapaPenerimaan ? CircleAlert : CircleCheck;

  return (
    <div
      role={adaBeberapaPenerimaan ? "alert" : "status"}
      className={`overflow-hidden rounded-[22px] border p-4 sm:p-5 ${
        adaBeberapaPenerimaan
          ? "border-red-600/20 bg-red-50"
          : "border-emerald-700/15 bg-emerald-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-2xl ${
            adaBeberapaPenerimaan
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.12em] text-moss/70 uppercase">
            Status penerimaan
          </p>
          <h3 className="mt-0.5 text-[14px] font-extrabold text-ink">
            {adaBeberapaPenerimaan
              ? `${total} lamaran berstatus diterima`
              : "Anda diterima magang"}
          </h3>
          <p className="mt-1 text-[12px] leading-relaxed text-moss">
            {adaBeberapaPenerimaan
              ? "Siswa hanya boleh memiliki satu penerimaan. Minta admin memeriksa data penempatan yang tercatat."
              : "Anda tidak dapat mengajukan lamaran lain, termasuk setelah masa magang selesai."}
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {items.map((item, index) => {
            const lowongan = item.lowongan ?? {};
            const lamaranId = item.id ?? item.lamaran_id;
            const posisi = lowongan.posisi ?? "Posisi magang";
            const perusahaan = namaPerusahaan(lowongan);

            return (
              <li
                key={lamaranId ?? `${lowongan.posisi ?? "lowongan"}-${index}`}
                className="rounded-2xl border border-ink/5 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest/10 text-forest">
                      <BriefcaseBusiness className="size-[18px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-extrabold leading-snug text-ink">
                        {posisi}
                      </h4>
                      <p className="mt-1.5 flex items-center gap-2 text-[13px] font-bold text-ink">
                        <Building2 className="size-4 shrink-0 text-forest" aria-hidden="true" />
                        {perusahaan}
                      </p>
                      {lowongan.lokasi && (
                        <p className="mt-1 flex items-center gap-2 text-[11.5px] text-moss">
                          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                          {lowongan.lokasi}
                        </p>
                      )}
                      {item.tanggal_daftar && (
                        <div className="mt-2 inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg bg-cream/80 px-2.5 py-1.5">
                          <CalendarDays className="size-3.5 text-forest" aria-hidden="true" />
                          <span className="text-[11px] font-semibold text-moss">
                            Lamaran diajukan
                          </span>
                          <time
                            dateTime={item.tanggal_daftar}
                            className="text-[11.5px] font-bold text-ink"
                          >
                            {formatWaktu(item.tanggal_daftar)}
                          </time>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 sm:shrink-0 sm:items-end">
                    <StatusPill tone="success">Diterima</StatusPill>
                    {lamaranId && (
                      <Link
                        to={`/siswa/lamaran/${lamaranId}/timeline`}
                        aria-label={`Lihat detail lamaran ${posisi} di ${perusahaan}`}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-forest px-4 py-2 text-[11.5px] font-bold text-white transition hover:bg-leaf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 sm:min-w-[180px]"
                      >
                        Detail penerimaan
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-white px-3 py-3 text-[11.5px] leading-relaxed text-moss">
          Detail posisi dan perusahaan belum tersedia dari server.
        </p>
      )}
    </div>
  );
}
