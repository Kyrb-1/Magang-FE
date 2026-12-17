import { Briefcase, Building2 } from "lucide-react";
import useApiResource from "../hooks/useApiResource";
import usePageTitle from "../hooks/usePageTitle";
import useSession from "../hooks/useSession";
import Panel from "../components/ui/Panel";
import ProgressBar from "../components/ui/ProgressBar";
import StatCard from "../components/ui/StatCard";
import StatusPill from "../components/ui/StatusPill";
import { formatTanggal } from "../lib/format";
import { listLowonganPeserta } from "./lowongan/api";
import { statusLabels, statusTones } from "./lowongan/constants";
import { bacaKuota } from "./lowongan/quota";

const fetchLowongan = () => listLowonganPeserta();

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
  const { data, loading, error } = useApiResource(fetchLowongan, {
    key: "peserta:lowongan",
  });
  const items = data ?? [];
  const aktif = items.filter((lowongan) => lowongan.status === "aktif");
  const jumlahPerusahaan = new Set(aktif.map((lowongan) => lowongan.nama_perusahaan)).size;
  const kuotaAktif = aktif.map(bacaKuota);
  const ringkasanKuotaLengkap =
    kuotaAktif.length > 0 &&
    kuotaAktif.every((kuota) => kuota.diketahui && kuota.terisiDiketahui);
  const totalKuota = kuotaAktif.reduce((total, kuota) => total + (kuota.kuota ?? 0), 0);
  const terisi = kuotaAktif.reduce(
    (total, kuota) => total + (kuota.terisiDiketahui ? kuota.terisi : 0),
    0,
  );
  const sisaKuota = Math.max(totalKuota - terisi, 0);
  const persenTerisi = totalKuota > 0 ? Math.round((terisi / totalKuota) * 100) : 0;

  const terdekat = [...aktif]
    .sort((a, b) =>
      (a.batas_pendaftaran ?? "9999-12-31").localeCompare(b.batas_pendaftaran ?? "9999-12-31"),
    )
    .slice(0, 4);

  const nama = session?.user?.name ?? "Siswa";
  const namaDepan = nama.split(" ")[0];
  const hariIni = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Dashboard</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Halo, {namaDepan}
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">{hariIni}</p>
        </div>

        <div></div>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3">
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            Lowongan belum dapat dimuat. Periksa koneksi ke server lalu muat ulang.
          </p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={Briefcase}
          label="Lowongan dibuka"
          value={aktif.length}
          loading={loading}
          to="/siswa/lowongan"
          hint="Lowongan yang masih menerima pendaftaran."
        />
        <StatCard
          icon={Building2}
          label="Perusahaan"
          value={jumlahPerusahaan}
          loading={loading}
          hint="Perusahaan mitra yang membuka lowongan."
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel
          title="Batas pendaftaran terdekat"
          description="Lowongan yang paling cepat ditutup."
          to="/siswa/lowongan"
          linkLabel="Buka daftar lowongan"
        >
          {loading ? (
            <ListSkeleton />
          ) : terdekat.length === 0 ? (
            <EmptyNote>
              {error ? "Data lowongan belum dapat dimuat." : "Belum ada lowongan yang dibuka."}
            </EmptyNote>
          ) : (
            <ul className="divide-y divide-ink/5">
              {terdekat.map((lowongan) => (
                <li key={lowongan.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                    <Briefcase className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-extrabold text-ink">{lowongan.posisi}</p>
                    <p className="truncate text-[11.5px] text-moss">
                      {lowongan.nama_perusahaan} • tutup {formatTanggal(lowongan.batas_pendaftaran)}
                    </p>
                  </div>
                  <StatusPill tone={statusTones.aktif}>{statusLabels.aktif}</StatusPill>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Kapasitas lowongan aktif"
          description="Total tempat magang pada semua lowongan aktif, bukan batas lamaran per siswa."
        >
          {loading ? (
            <div className="h-20 animate-pulse rounded-xl bg-cream-deep/50" />
          ) : error ? (
            <EmptyNote>Data kuota lowongan belum dapat dimuat.</EmptyNote>
          ) : aktif.length === 0 ? (
            <EmptyNote>Belum ada lowongan aktif untuk diringkas.</EmptyNote>
          ) : !ringkasanKuotaLengkap ? (
            <EmptyNote>Informasi kuota belum tersedia untuk semua lowongan aktif.</EmptyNote>
          ) : (
            <>
              <ProgressBar
                value={persenTerisi}
                label={`Kuota terisi ${terisi} dari ${totalKuota}`}
              />
              <div className="mt-3 flex items-center justify-between text-[12px] font-bold">
                <span className="text-emerald-800">
                  Terisi {terisi} dari {totalKuota} ({persenTerisi}%)
                </span>
                <span className="text-moss">Tersedia {sisaKuota} tempat</span>
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
