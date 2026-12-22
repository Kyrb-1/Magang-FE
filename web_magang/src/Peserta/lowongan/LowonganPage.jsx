import { useEffect, useMemo, useState } from "react";
import { CircleAlert, Info, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import ProfilSiswaNotice from "../../components/ui/ProfilSiswaNotice";
import { isProfilSiswaBelumLengkapError } from "../../lib/profilSiswa";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import EmptyState from "../../components/ui/EmptyState";
import SelectMenu from "../../components/ui/SelectMenu";
import ToastNotice from "../../components/ui/ToastNotice";
import { getLamaranDiterima } from "../lamaran/api";
import RiwayatPenerimaanNotice from "../lamaran/RiwayatPenerimaanNotice";
import LowonganCard from "./LowonganCard";
import { listLowonganPeserta } from "./api";
import { sortOptions, statusFilterOptions } from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const fetchLowongan = () => listLowonganPeserta({ status: "semua" });

function CardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-[264px] animate-pulse rounded-[26px] bg-white/60" />
      ))}
    </div>
  );
}

export default function LowonganPage() {
  usePageTitle("Lowongan | RuangMagang");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("batas");
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(() => location.state?.notice ?? "");
  const perluMuatUlang = Boolean(location.state?.refresh);

  const { data, loading, error, reload } = useApiResource(fetchLowongan, {
    key: "peserta:lowongan",
  });
  const penerimaan = useApiResource(getLamaranDiterima, {
    key: "peserta:lamaran:penerimaan-detail",
  });

  useEffect(() => {
    if (!perluMuatUlang) return;

    reload();
    navigate(location.pathname, { replace: true, state: null });
  }, [perluMuatUlang, navigate, reload, location.pathname]);

  const items = useMemo(() => data ?? [], [data]);
  const jumlahDibuka = items.filter((lowongan) => lowongan.status === "aktif").length;
  const hasFilter = Boolean(search.trim() || status);
  const jumlahDiterima = penerimaan.data?.total ?? 0;
  const sedangMemeriksaPenerimaan = penerimaan.loading || penerimaan.refreshing;
  const profilBelumLengkap = isProfilSiswaBelumLengkapError(penerimaan.error);
  const bisaMelamarGlobal =
    jumlahDiterima === 0 &&
    !sedangMemeriksaPenerimaan &&
    !penerimaan.error &&
    Number.isFinite(penerimaan.data?.total);
  const alasanTidakBisaMelamar =
    jumlahDiterima > 0
      ? "Sudah diterima"
      : penerimaan.error
        ? profilBelumLengkap
          ? "Lengkapi profil"
          : "Status belum dapat diperiksa"
        : "Memeriksa status";

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const result = items.filter((lowongan) => {
      if (status && lowongan.status !== status) return false;
      if (!keyword) return true;

      return [lowongan.posisi, lowongan.nama_perusahaan, lowongan.bidang, lowongan.lokasi].some(
        (value) => (value ?? "").toLowerCase().includes(keyword),
      );
    });

    return [...result].sort((a, b) => {
      if (a.status !== b.status) return a.status === "aktif" ? -1 : 1;
      if (sort === "kuota") return Number(b.sisa_kuota ?? 0) - Number(a.sisa_kuota ?? 0);
      if (sort === "perusahaan") {
        return (a.nama_perusahaan ?? "").localeCompare(b.nama_perusahaan ?? "", "id");
      }

      return (a.batas_pendaftaran ?? "9999-12-31").localeCompare(
        b.batas_pendaftaran ?? "9999-12-31",
      );
    });
  }, [items, search, status, sort]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Area siswa</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Lowongan magang
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat lowongan..."
              : hasFilter
                ? `${filtered.length} dari ${items.length} lowongan sesuai filter.`
                : `${jumlahDibuka} lowongan dibuka dari ${items.length} lowongan.`}
          </p>
        </div>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {jumlahDiterima > 0 ? (
        <RiwayatPenerimaanNotice penerimaan={penerimaan.data} />
      ) : penerimaan.error ? (
        profilBelumLengkap ? (
          <ProfilSiswaNotice description="Buat dan simpan profil siswa terlebih dahulu sebelum mengajukan lamaran." />
        ) : (
          <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3.5">
            <p className="text-[12.5px] leading-relaxed font-semibold text-amber-900">
              Riwayat penerimaan gagal diperiksa, jadi pengajuan lamaran dinonaktifkan sementara.
            </p>
            <button
              type="button"
              onClick={penerimaan.reload}
              className="mt-2 text-[12px] font-bold text-amber-900 underline underline-offset-2"
            >
              Coba periksa lagi
            </button>
          </div>
        )
      ) : sedangMemeriksaPenerimaan ? (
        <p role="status" className="text-[12px] font-semibold text-moss">
          Memeriksa riwayat penerimaan sebelum Anda dapat melamar...
        </p>
      ) : null}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
        <p className="text-[12.5px] leading-relaxed text-moss">
          Daftar lowongan dan angka kuota terisi berlaku untuk semua siswa, bukan data lamaran akun
          ini. Status lamaran pribadi ditampilkan pada masing-masing kartu. Pastikan profil dan
          dokumen lengkap sebelum mengajukan lamaran. Lamaran yang masih berjalan tidak dapat
          diajukan ulang; jika pernah diterima, Anda tidak dapat melamar lagi.
        </p>
      </div>

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari posisi, perusahaan, atau lokasi..."
            aria-label="Cari lowongan"
            className={`${inputClass} pr-4 pl-10`}
          />
        </div>

        <SelectMenu
          value={status}
          onChange={setStatus}
          options={statusFilterOptions}
          ariaLabel="Filter status lowongan"
          className="lg:w-[160px]"
        />

        <SelectMenu
          value={sort}
          onChange={setSort}
          options={sortOptions}
          ariaLabel="Urutkan lowongan"
          className="lg:w-[240px]"
        />

      </div>

      {loading ? (
        <CardSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Lowongan gagal dimuat</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
            Periksa koneksi ke server lalu coba lagi.
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={items.length === 0 ? "Belum ada lowongan" : "Tidak ada lowongan yang cocok"}
          description={
            items.length === 0
              ? "Lowongan yang dipublikasikan perusahaan akan muncul di sini."
              : "Coba ubah kata kunci atau filter status yang dipilih."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((lowongan) => (
            <LowonganCard
              key={lowongan.id}
              lowongan={lowongan}
              canApplyGlobally={bisaMelamarGlobal}
              applyDisabledReason={alasanTidakBisaMelamar}
            />
          ))}
        </div>
      )}
    </div>
  );
}