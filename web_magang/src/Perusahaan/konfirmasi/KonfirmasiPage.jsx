import { useCallback, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Search,
  X,
} from "lucide-react";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import StatCard from "../../components/ui/StatCard";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import { perPageOptions } from "../../lib/options";
import { bacaJudulLowongan } from "../lowongan/judul";
import useOpsiLowongan from "../lowongan/useOpsiLowongan";
import { ErrorPanel } from "../verifikasi/Feedback";
import KonfirmasiTable from "./KonfirmasiTable";
import { listKonfirmasi } from "./api";
import { tampilkanOptions } from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const emptyResult = {
  items: [],
  ringkasan: { menunggu_keputusan: 0, siap_diputuskan: 0, belum_siap: 0 },
  meta: { total: 0, page: 1, lastPage: 1, perPage: 10 },
};

export default function KonfirmasiPage() {
  usePageTitle("Konfirmasi penerimaan | RuangMagang");

  const [tampilkan, setTampilkan] = useState("siap");
  const [q, setQ] = useState("");
  const [lowonganId, setLowonganId] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const kataKunci = useDebouncedValue(q.trim(), 350);

  const opsiResource = useOpsiLowongan();
  const lowonganOptions = useMemo(
    () => [
      { value: "", label: "Semua lowongan" },
      ...opsiResource.items.map((item) => ({
        value: String(item.id),
        label: bacaJudulLowongan(item),
      })),
    ],
    [opsiResource.items],
  );

  const fetchKonfirmasi = useCallback(
    () => listKonfirmasi({ tampilkan, lowonganId, q: kataKunci, perPage, page }),
    [tampilkan, lowonganId, kataKunci, perPage, page],
  );

  const { data, loading, error, reload } = useApiResource(fetchKonfirmasi, {
    key: `perusahaan:konfirmasi:${tampilkan}|${lowonganId}|${kataKunci}|${perPage}|${page}`,
  });

  const items = data?.items ?? [];
  const ringkasan = data?.ringkasan ?? emptyResult.ringkasan;
  const meta = data?.meta ?? emptyResult.meta;
  const total = meta.total;
  const activePage = meta.page;
  const lastPage = Math.max(meta.lastPage, 1);
  const firstRow = total ? (activePage - 1) * meta.perPage + 1 : 0;
  const lastRow = Math.min(activePage * meta.perPage, total);
  const hasSearch = Boolean(q.trim() || lowonganId);
  const hasFilter = hasSearch || tampilkan !== "siap";
  const pesanError =
    error?.response?.data?.message ??
    "Daftar konfirmasi gagal dimuat. Periksa koneksi lalu coba lagi.";

  const resetFilter = () => {
    setTampilkan("siap");
    setQ("");
    setLowonganId("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor perusahaan
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Konfirmasi penerimaan
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat lamaran yang menunggu keputusan..."
              : `${ringkasan.menunggu_keputusan} lamaran menunggu keputusan, ${ringkasan.siap_diputuskan} siap diputuskan.`}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Clock3}
          label="Menunggu keputusan"
          value={ringkasan.menunggu_keputusan}
          loading={loading && !data}
          hint="Seluruh lamaran berstatus menunggu."
          tone="warning"
        />
        <StatCard
          icon={CheckCircle2}
          label="Siap diputuskan"
          value={ringkasan.siap_diputuskan}
          loading={loading && !data}
          hint="Dokumen wajib sudah diterima."
          tone="success"
        />
        <StatCard
          icon={CircleAlert}
          label="Belum siap"
          value={ringkasan.belum_siap}
          loading={loading && !data}
          hint="Masih ada dokumen wajib yang belum diterima."
          tone="danger"
        />
      </div>

      {opsiResource.error && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            Daftar lowongan untuk filter belum dapat dimuat.
          </p>
          <button
            type="button"
            onClick={opsiResource.reload}
            className="self-start rounded-full border border-amber-700/20 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-amber-900 sm:self-auto"
          >
            Muat lowongan
          </button>
        </div>
      )}

      {tampilkan === "siap" && ringkasan.belum_siap > 0 && (
        <div className="flex flex-col gap-2 rounded-2xl border border-sky-700/15 bg-sky-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] leading-relaxed text-sky-900">
            {ringkasan.belum_siap} lamaran belum siap diputuskan karena dokumen wajibnya belum
            lengkap.
          </p>
          <button
            type="button"
            onClick={() => {
              setTampilkan("semua");
              setPage(1);
            }}
            className="self-start rounded-full border border-sky-700/20 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-sky-900 sm:self-auto"
          >
            Lihat semua lamaran
          </button>
        </div>
      )}

      <Panel
        title="Daftar lamaran"
        description="Pilih lamaran yang siap untuk menerima atau menolak siswa."
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama pelamar atau posisi..."
              aria-label="Cari lamaran"
              maxLength={100}
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={tampilkan}
            onChange={(value) => {
              setTampilkan(value);
              setPage(1);
            }}
            options={tampilkanOptions}
            ariaLabel="Tampilkan lamaran"
            className="lg:w-[210px]"
          />

          <SelectMenu
            value={lowonganId}
            onChange={(value) => {
              setLowonganId(value);
              setPage(1);
            }}
            options={lowonganOptions}
            ariaLabel="Filter lowongan"
            className="lg:w-[210px]"
          />

          <SelectMenu
            value={perPage}
            onChange={(value) => {
              setPerPage(Number(value));
              setPage(1);
            }}
            options={perPageOptions}
            ariaLabel="Jumlah baris per halaman"
            className="lg:w-[130px]"
          />

          {hasFilter && (
            <button
              type="button"
              onClick={resetFilter}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 text-[12px] font-bold text-moss transition hover:text-ink"
            >
              <X className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <div className="mt-4">
          {error ? (
            <ErrorPanel
              title="Daftar konfirmasi gagal dimuat"
              description={pesanError}
              onRetry={reload}
            />
          ) : (
            <KonfirmasiTable
              items={items}
              loading={loading}
              hasFilter={hasSearch}
              tampilkan={tampilkan}
              judulMap={opsiResource.judulMap}
            />
          )}
        </div>

        {!loading && !error && total > 0 && (    
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} lamaran
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(activePage - 1)}
                disabled={activePage <= 1}
                className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[12px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Sebelumnya
              </button>
              <span className="px-1 text-[12px] font-bold text-ink">
                {activePage} / {lastPage}
              </span>
              <button
                type="button"
                onClick={() => setPage(activePage + 1)}
                disabled={activePage >= lastPage}
                className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[12px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                Berikutnya
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
