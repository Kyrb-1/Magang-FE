import {
  Briefcase,
  CalendarDays,
  CircleAlert,
  Globe,
  MapPin,
  Phone,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import Panel from "../components/ui/Panel";
import StatCard from "../components/ui/StatCard";
import StatusPill from "../components/ui/StatusPill";
import useApiResource from "../hooks/useApiResource";
import usePageTitle from "../hooks/usePageTitle";
import useSession from "../hooks/useSession";
import { formatTanggal } from "../lib/format";
import { getProfilPerusahaan } from "./api";
import { listLowongan } from "./lowongan/api";
import {
  statusLabels,
  statusPendaftaranLabels,
  statusPendaftaranTones,
  tipeKerjaLabels,
} from "./lowongan/constants";

const fetchProfil = () => getProfilPerusahaan();
const fetchLowonganTerbaru = () => listLowongan({ perPage: 5, page: 1 });

function statusTone(status) {
  if (status === "aktif") return "success";
  if (status === "ditolak" || status === "nonaktif") return "warning";

  return "neutral";
}

function ListSkeleton() {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  usePageTitle("Dashboard Perusahaan | RuangMagang");

  const session = useSession();
  const profilResource = useApiResource(fetchProfil, { key: "perusahaan:profil" });
  const lowonganResource = useApiResource(fetchLowonganTerbaru, {
    key: "perusahaan:lowongan:terbaru",
  });

  const profil = profilResource.data;
  const lowongan = lowonganResource.data?.items ?? [];
  const totalLowonganHalaman = lowonganResource.data?.meta?.total ?? 0;

  const nama = profil?.nama ?? session?.user?.name ?? "Perusahaan";
  const hariIni = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Dashboard</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Halo, {nama}
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">{hariIni}</p>
        </div>

      </div>

      {profilResource.error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            Profil perusahaan belum dapat dimuat. Periksa koneksi ke server lalu muat ulang.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={Briefcase}
          label="Lowongan dibuka"
          value={profil?.lowongan_dibuka ?? 0}
          loading={profilResource.loading}
          to="/perusahaan/lowongan"
          hint="Lowongan berstatus buka milik perusahaan Anda."
        />
        <StatCard
          icon={CalendarDays}
          label="Total lowongan"
          value={profil?.jumlah_lowongan ?? totalLowonganHalaman}
          loading={profilResource.loading}
          hint="Seluruh lowongan yang pernah dibuat."
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <Panel
            title="Lowongan terbaru"
            description="Lima lowongan terakhir yang Anda buat."
            to="/perusahaan/lowongan"
            linkLabel="Buka daftar lowongan perusahaan"
          >
            {lowonganResource.loading ? (
              <ListSkeleton />
            ) : lowongan.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center">
                <p className="text-[12.5px] text-moss">
                  {lowonganResource.error
                    ? "Lowongan belum dapat dimuat."
                    : "Belum ada lowongan. Tambahkan lowongan pertama Anda."}
                </p>
                {!lowonganResource.error && (
                  <Link
                    to="/perusahaan/lowongan"
                    className="pointer-events-auto relative z-20 mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-[12px] font-bold text-white transition hover:bg-emerald-800"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Tambah lowongan
                  </Link>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-ink/5">
                {lowongan.map((item) => {
                  const status = item.status_pendaftaran ?? item.status;

                  return (
                    <li key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                        <Briefcase className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-extrabold text-ink">
                          {item.posisi ?? item.judul}
                        </p>
                        <p className="truncate text-[11.5px] text-moss">
                          {[
                            item.lokasi,
                            tipeKerjaLabels[item.tipe_kerja] ?? item.sistem_kerja,
                            `${item.terisi ?? 0}/${item.kuota ?? 0} terisi`,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>
                      <StatusPill tone={statusPendaftaranTones[status] ?? "neutral"}>
                        {statusPendaftaranLabels[status] ?? statusLabels[status] ?? status ?? "—"}
                      </StatusPill>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

        </div>

        <div className="space-y-5">
          <Panel
            title="Profil perusahaan"
            to="/perusahaan/profil"
            linkLabel="Buka profil perusahaan"
          >
            {profilResource.loading ? (
              <ListSkeleton />
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-[13.5px] font-extrabold text-ink">{profil?.nama ?? "—"}</p>
                  <p className="text-[11.5px] text-moss">{profil?.bidang ?? "Bidang belum diisi"}</p>
                </div>

                <ul className="space-y-2 text-[12px] text-moss">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    <span>{profil?.alamat || "Alamat belum diisi"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{profil?.no_telepon || "Telepon belum diisi"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{profil?.website || "Website belum diisi"}</span>
                  </li>
                </ul>

                <div className="flex items-center gap-2 border-t border-ink/5 pt-3">
                  <StatusPill tone={statusTone(profil?.status)}>
                    {profil?.pesan_status ?? profil?.status ?? "Belum ada status"}
                  </StatusPill>
                  {profil?.dibuat_pada && (
                    <span className="text-[11px] text-moss">
                      sejak {formatTanggal(profil.dibuat_pada.slice(0, 10))}
                    </span>
                  )}
                </div>
              </div>
            )}
          </Panel>

        </div>
      </div>
    </div>
  );
}
