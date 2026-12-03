import { useCallback, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Lock,
  LockOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import { perPageOptions } from "../../lib/options";
import LowonganFormDrawer from "./LowonganFormDrawer";
import LowonganTable from "./LowonganTable";
import { deleteLowongan, listLowongan, ubahStatusLowongan } from "./api";
import { statusFilterOptions } from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

export default function LowonganPage() {
  usePageTitle("Lowongan | RuangMagang");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [drawer, setDrawer] = useState({ open: false, lowonganId: null });
  const [notice, setNotice] = useState("");
  const [targetHapus, setTargetHapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const [hapusError, setHapusError] = useState("");
  const [targetStatus, setTargetStatus] = useState(null);
  const [mengubahStatus, setMengubahStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const fetcher = useCallback(
    () => listLowongan({ search: debouncedSearch.trim(), status, perPage, page }),
    [debouncedSearch, status, perPage, page],
  );

  const { data, loading, error, reload } = useApiResource(fetcher, {
    key: `perusahaan:lowongan:${debouncedSearch.trim()}|${status}|${perPage}|${page}`,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? { total: 0, page: 1, lastPage: 1, perPage };
  const total = meta.total;
  const activePage = meta.page;
  const lastPage = Math.max(meta.lastPage, 1);
  const firstRow = total ? (activePage - 1) * meta.perPage + 1 : 0;
  const lastRow = Math.min(activePage * meta.perPage, total);
  const hasFilter = Boolean(search || status);

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const openCreate = () => {
    setDrawer({ open: true, lowonganId: null });
  };

  const openEdit = (lowongan) => {
    setDrawer({ open: true, lowonganId: lowongan.id });
  };

  const handleSaved = (pesan) => {
    setDrawer({ open: false, lowonganId: null });
    setNotice(pesan);
    reload();
  };

  const konfirmasiHapus = async () => {
    if (!targetHapus) return;

    setMenghapus(true);
    setHapusError("");

    try {
      await deleteLowongan(targetHapus.id);
      setNotice("Lowongan berhasil dihapus.");
      setTargetHapus(null);
      reload();
    } catch (err) {
      const pesan =
        err?.response?.data?.message ?? "Lowongan gagal dihapus. Periksa koneksi lalu coba lagi.";
      setHapusError(pesan);
    } finally {
      setMenghapus(false);
    }
  };

  const konfirmasiStatus = async () => {
    if (!targetStatus) return;

    const { lowongan, status } = targetStatus;

    setMengubahStatus(true);
    setStatusError("");

    try {
      const payload = await ubahStatusLowongan(lowongan.id, status);
      const pesanDefault =
        status === "tutup" ? "Lowongan berhasil ditutup." : "Lowongan berhasil dibuka kembali.";

      setNotice(payload?.message ?? pesanDefault);
      setTargetStatus(null);
      reload();
    } catch (err) {
      const pesan =
        err?.response?.data?.message ??
        err?.message ??
        (status === "tutup"
          ? "Lowongan gagal ditutup. Periksa koneksi lalu coba lagi."
          : "Lowongan gagal dibuka. Periksa koneksi lalu coba lagi.");

      setStatusError(pesan);
    } finally {
      setMengubahStatus(false);
    }
  };

  const bukaDialogStatus = (lowongan, status) => {
    setStatusError("");
    setTargetHapus(null);
    setHapusError("");
    setTargetStatus({ lowongan, status });
  };

  const targetLowongan = targetStatus?.lowongan ?? null;
  const akanDitutup = targetStatus?.status === "tutup";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor perusahaan
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Lowongan
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat lowongan..."
              : hasFilter
                ? `${total} lowongan sesuai filter.`
                : `${total} lowongan milik perusahaan Anda.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            Tambah lowongan
          </button>
        </div>
      </div> 

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
        <p className="text-[12.5px] leading-relaxed text-moss">
          Lowongan berstatus dibuka tampil di halaman lowongan siswa selama tanggal tutup belum
          lewat. Lowongan yang sudah memiliki pendaftar tidak dapat dihapus, tetapi bisa ditutup
          dan dibuka kembali sesuai kebutuhan.
        </p>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      <Panel
        title="Daftar lowongan"
        description="Kelola lowongan magang yang dipublikasikan perusahaan Anda."
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss/70"
              aria-hidden="true"
            /> j            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama posisi..."
              aria-label="Cari lowongan"
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={status}
            onChange={(value) => {
              setStatus(value); 
              setPage(1);
            }}   
            options={statusFilterOptions}
            ariaLabel="Filter status lowongan"
            className="lg:w-[160px]"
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

        as,d,w;sd,flladslwz++=/for await (const lslwols,w;<l />mcn,a
        <fa>adhdNSAJOhdansank,f,wlslalksakwkdM</fa> of object) {
          
        }

        <div className="mt-4">
          <LowonganTable
            items={items}
            loading={loading}
            error={error}
            onRetry={reload}
            onEdit={openEdit}
            onTutup={(lowongan) => bukaDialogStatus(lowongan, "tutup")}
            onBuka={(lowongan) => bukaDialogStatus(lowongan, "buka")}
            onDelete={(lowongan) => {
              setHapusError("");
              setTargetHapus(lowongan);
            }}
          />
        </div>my sugar

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} lowongan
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
      {drawer.open && (
        <LowonganFormDrawer
          lowonganId={drawer.lowonganId}
          onClose={() => setDrawer({ open: false, lowonganId: null })}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(targetHapus)}
        title="Hapus lowongan?"
        description={
          targetHapus
            ? `Lowongan "${targetHapus.posisi ?? targetHapus.judul}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Hapus lowongan"
        pendingLabel="Menghapus..."
        pending={menghapus}
        error={hapusError}
        secondaryLabel={hapusError ? "Tutup lowongan" : ""}
        onSecondary={() => {
          if (targetHapus) bukaDialogStatus(targetHapus, "tutup");
        }}
        onConfirm={konfirmasiHapus}
        onClose={() => {
          if (menghapus) return;

          setTargetHapus(null);
          setHapusError("");
        }}
      />

      <ConfirmDialog
        open={Boolean(targetStatus)}
        title={akanDitutup ? "Tutup lowongan?" : "Buka kembali lowongan?"}
        description={
          targetLowongan
            ? akanDitutup
              ? `Lowongan "${targetLowongan.posisi ?? targetLowongan.judul}" akan ditutup sehingga tidak menerima pendaftar baru. Data pendaftar yang sudah masuk tetap tersimpan.`
              : `Lowongan "${targetLowongan.posisi ?? targetLowongan.judul}" akan dibuka kembali dan tampil di halaman lowongan siswa.`
            : ""
        }
        confirmLabel={akanDitutup ? "Tutup lowongan" : "Buka lowongan"}
        pendingLabel={akanDitutup ? "Menutup..." : "Membuka..."}
        pending={mengubahStatus}
        error={statusError}
        tone="primary"
        icon={akanDitutup ? Lock : LockOpen}
        onConfirm={konfirmasiStatus}
        onClose={() => {
          if (mengubahStatus) return;
                                                                                                                                                                     faeFda
          setTargetStatus(null);
          setStatusError("");
        }}
      />
    </div>
  );
}