import {
  Briefcase,
  DoorClosed,
  DoorOpen,
  GraduationCap,
} from "lucide-react";
import useApiResource from "../hooks/useApiResource";
import usePageTitle from "../hooks/usePageTitle";
import useSession from "../hooks/useSession";
import { fetchProfile } from "./api";
import Panel from "../components/ui/Panel";
import ProfileAvatar from "../components/ui/ProfileAvatar";
import ProgressBar from "../components/ui/ProgressBar";
import StatCard from "../components/ui/StatCard";
import StatusPill from "../components/ui/StatusPill";
import { formatTanggal } from "../lib/format";
import { resolveFotoUrl } from "../lib/profilePhoto";
import { listLowongan } from "./lowongan/api";
import { statusLabels, statusPendaftaranTones } from "./lowongan/constants";
import { listSiswa } from "./siswa/api";

const TERBARU = { perPage: 5, page: 1 };
const LOWONGAN_BUKA = { perPage: 1, page: 1, status: "buka" };

const fetchSiswaTerbaru = () => listSiswa(TERBARU);
const fetchLowonganTerbaru = () => listLowongan(TERBARU);
const fetchLowonganBuka = () => listLowongan(LOWONGAN_BUKA);

function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

function EmptyNote({ children }) {
  return (
    <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center text-[12.5px] text-moss">
      {children}
    </p>
  );
}

export default function DashboardPage() {
  usePageTitle("Dashboard | RuangMagang");

  const session = useSession();
  const profile = useApiResource(fetchProfile, { key: "dashboard:profil" });
  const lowonganBuka = useApiResource(fetchLowonganBuka, { key: "dashboard:lowongan-buka" });
  const siswaTerbaru = useApiResource(fetchSiswaTerbaru, { key: "dashboard:siswa-terbaru" });
  const lowonganTerbaru = useApiResource(fetchLowonganTerbaru, {
    key: "dashboard:lowongan-terbaru",
  });

  const nama = profile.data?.name ?? session?.user?.name ?? "Administrator";
  const namaDepan = nama.split(" ")[0];
  const hariIni = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date());

  const totalSiswa = siswaTerbaru.data?.meta?.total ?? 0;
  const totalLowongan = lowonganTerbaru.data?.meta?.total ?? 0;
  const jumlahBuka = lowonganBuka.data?.meta?.total ?? 0;
  const jumlahTutup = Math.max(totalLowongan - jumlahBuka, 0);
  const persenBuka = totalLowongan > 0 ? Math.round((jumlahBuka / totalLowongan) * 100) : 0;
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Dashboard</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Selamat datang, {namaDepan}
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">{hariIni}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={GraduationCap}
          label="Total siswa"
          value={totalSiswa}
          hint="Akun siswa terdaftar"
          loading={siswaTerbaru.loading}
          to="/admin/siswa"
        />
        <StatCard
          icon={Briefcase}
          label="Total lowongan"
          value={totalLowongan}
          hint="Seluruh lowongan tersimpan"
          loading={lowonganTerbaru.loading}
          to="/admin/lowongan"
        />
        <StatCard
          icon={DoorOpen}
          label="Lowongan dibuka"
          value={jumlahBuka}
          hint="Sedang menerima pendaftar"
          loading={lowonganBuka.loading}
          to="/admin/lowongan"
        />
        <StatCard
          icon={DoorClosed}
          label="Lowongan ditutup"
          value={jumlahTutup}
          hint="Tidak menerima pendaftar"
          loading={lowonganTerbaru.loading || lowonganBuka.loading}
          to="/admin/lowongan"
        />
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel
          title="Siswa terbaru"
          description="Lima akun siswa yang paling baru ditambahkan."
          to="/admin/siswa"
          linkLabel="Buka daftar siswa"
        >
          {siswaTerbaru.loading ? (
            <ListSkeleton />
          ) : siswaTerbaru.error ? (
            <EmptyNote>Data siswa belum dapat dimuat.</EmptyNote>
          ) : siswaTerbaru.data?.items?.length ? (
            <ul className="divide-y divide-ink/5">
              {siswaTerbaru.data.items.map((siswa) => (
                <li key={siswa.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <ProfileAvatar
                    name={siswa.nama_lengkap}
                    photoUrl={resolveFotoUrl(siswa)}
                    className="bg-gradient-to-br from-emerald-500 to-leaf text-white"
                  />
                  <div className="min-w-0 flex-[0.75]">
                    <p className="truncate text-[12.5px] font-extrabold text-ink">{siswa.nama_lengkap}</p>
                    <p className="truncate text-[11.5px] text-moss">
                      {siswa.kelas || "Tanpa kelas"} • {siswa.jurusan || "Tanpa jurusan"}
                    </p>
                  </div>
                  <div className="hidden min-w-0 flex-[1.25] border-l border-ink/10 pl-4 sm:block">
                    <p className="text-[10px] font-semibold tracking-wide text-moss/70 uppercase">NIS</p>
                    <p className="truncate text-[11.5px] font-bold text-ink">
                      {siswa.nis || "Belum tersedia"}
                    </p>
                  </div>
                  <StatusPill tone={siswa.akun?.status === "aktif" ? "success" : "neutral"}>
                    {siswa.akun?.status === "aktif" ? "Aktif" : "Nonaktif"}
                  </StatusPill>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyNote>Belum ada siswa terdaftar.</EmptyNote>
          )}
        </Panel>

        <Panel
          title="Lowongan terbaru"
          description="Lima lowongan yang paling baru dibuat."
          to="/admin/lowongan"
          linkLabel="Buka daftar lowongan"
        >
          {lowonganTerbaru.loading ? (
            <ListSkeleton />
          ) : lowonganTerbaru.error ? (
            <EmptyNote>Data lowongan belum dapat dimuat.</EmptyNote>
          ) : lowonganTerbaru.data?.items?.length ? (
            <ul className="divide-y divide-ink/5">
              {lowonganTerbaru.data.items.map((lowongan) => {
                const label =
                  lowongan.status_pendaftaran ??
                  statusLabels[lowongan.status] ??
                  lowongan.status;

                return (
                  <li key={lowongan.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                      <Briefcase className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-extrabold text-ink">{lowongan.judul}</p>
                      <p className="truncate text-[11.5px] text-moss">
                        {lowongan.nama_perusahaan} • tutup {formatTanggal(lowongan.tanggal_tutup)}
                      </p>
                    </div>
                    <StatusPill
                      tone={
                        statusPendaftaranTones[label] ??
                        (lowongan.status === "buka" ? "success" : "neutral")
                      }
                    >
                      {label}
                    </StatusPill>
                  </li>
                );
              })}
            </ul>
          ) : ( 
            <EmptyNote>Belum ada lowongan dibuat.</EmptyNote> 
          )}
        </Panel>
      </div>
          
      <Panel title="Komposisi lowongan" description="Perbandingan lowongan yang dibuka dan ditutup.">
        {totalLowongan === 0 ? (
          <EmptyNote>Belum ada lowongan untuk dihitung.</EmptyNote>
        ) : (
          <>
            <ProgressBar
              value={persenBuka}
              label={`Lowongan dibuka ${jumlahBuka} dari ${totalLowongan}`}
            />
            <div className="mt-3 flex items-center justify-between text-[12px] font-bold">
              <span className="text-emerald-800">Dibuka {jumlahBuka} ({persenBuka}%)</span>
              <span className="text-moss">Ditutup {jumlahTutup}</span>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
