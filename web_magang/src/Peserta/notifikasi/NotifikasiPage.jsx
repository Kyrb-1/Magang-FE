import { useCallback, useMemo, useState } from "react";
import {
  Bell,
  ChevronRight,
  CircleAlert,
  Clock3,
  Loader2,
  MailOpen,
  Search,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import SelectMenu from "../../components/ui/SelectMenu";
import StatusPill from "../../components/ui/StatusPill";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatWaktu } from "../../lib/format";
import { parseValidationError } from "../../lib/validationError";
import { bacaNotifikasi, bacaSemuaNotifikasi, getNotifikasi } from "./api";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const filterOptions = [
  { value: "", label: "Semua notifikasi" },
  { value: "unread", label: "Belum dibaca" },
];

function Skeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-[104px] animate-pulse rounded-2xl bg-white/70" />
      ))}
    </div>
  );
}

export default function NotifikasiPage() {
  usePageTitle("Notifikasi | RuangMagang");

  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [semuaDibaca, setSemuaDibaca] = useState(false);
  const [membaca, setMembaca] = useState(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  const params = useMemo(
    () => ({ q: q.trim(), belum_dibaca: filter === "unread" ? true : undefined, page }),
    [q, filter, page],
  );

  const fetchNotifikasi = useCallback(() => getNotifikasi(params), [params]);
  const { data, loading, error, reload } = useApiResource(fetchNotifikasi, {
    key: `peserta:notifikasi:${JSON.stringify(params)}`,
  });

  const notifikasi = useMemo(
    () => data?.items?.filter(Boolean) ?? [],
    [data],
  );
  const meta = data?.meta ?? null;
  const terakhir = Math.max(1, Number(meta?.terakhir ?? 1));
  const jumlanBelumDibaca = useMemo(
    () => notifikasi.filter((n) => !n.sudah_dibaca).length,
    [notifikasi],
  );

  const ubahPage = (delta) =>
    setPage((sebelumnya) => Math.min(Math.max(sebelumnya + delta, 1), terakhir));

  const baca = async (id, pendaftaranId) => {
    if (membaca) return;

    setMembaca(id);

    try {
      await bacaNotifikasi(id);
      reload();

      if (pendaftaranId) {
        navigate(`/siswa/lamaran/${pendaftaranId}/timeline`, { replace: true });
      }
    } catch (err) {
      setNoticeType("error");
      setNotice(parseValidationError(err).message);
    } finally {
      setMembaca(null);
    }
  };

  const semua = async () => {
    if (semuaDibaca) return;

    setSemuaDibaca(true);
    setMembaca("semua");

    try {
      await bacaSemuaNotifikasi();
      setNoticeType("success");
      setNotice("Semua notifikasi ditandai sudah dibaca.");
      reload();
    } catch (err) {
      setNoticeType("error");
      setNotice(parseValidationError(err).message);
    } finally {
      setSemuaDibaca(false);
      setMembaca(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Area siswa
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Notifikasi
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat notifikasi..."
              : `${jumlanBelumDibaca} belum dibaca${jumlanBelumDibaca > 0 ? "." : ""}`}
          </p>
        </div>
      </div>

      <ToastNotice
        message={notice}
        type={noticeType}
        onClose={() => setNotice("")}
      />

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
            placeholder="Cari judul atau pesan..."
            aria-label="Cari notifikasi"
            className={`${inputClass} pr-4 pl-10`}
          />
        </div>

        <SelectMenu
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          options={filterOptions}
          ariaLabel="Filter notifikasi"
          className="lg:w-[180px]"
        />


        {q || filter ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setFilter("");
              setPage(1);
            }}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 text-[12px] font-bold text-moss transition hover:text-ink"
          >
            <X className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        ) : (
          <button
            type="button"
            onClick={semua}
            disabled={semuaDibaca || jumlanBelumDibaca === 0}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 text-[12px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {semuaDibaca ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
            Baca semua
          </button>
        )}
      </div>

      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
            Notifikasi gagal dimuat
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
            {error?.response?.data?.message ?? "Periksa koneksi ke server lalu coba lagi."}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : notifikasi.length === 0 ? (
        <EmptyState
          title={
            filter === "unread" ? "Belum ada notifikasi yang belum dibaca" : "Belum ada notifikasi"
          }
          description="Notifikasi di sini akan muncul jika ada peristiwa dari lamaran Anda."
        />
      ) : (
        <div className="space-y-3">
          {notifikasi.map((item) => {
            const belumDibaca = !item.sudah_dibaca;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => baca(item.id, item.pendaftaran_id)}
                aria-label={`${item.judul ?? "Notifikasi"}${belumDibaca ? " (belum dibaca)" : ""}`}
                className={`group flex w-full items-start gap-3 rounded-2xl border border-l-[3px] bg-white p-4 text-left shadow-[0_1px_2px_rgba(10,28,19,0.05)] transition hover:shadow-[0_6px_18px_rgba(10,28,19,0.08)] sm:gap-4 sm:p-5 ${
                  belumDibaca
                    ? "border-ink/10 border-l-amber-500 hover:border-emerald-700/25"
                    : "border-ink/10 border-l-transparent hover:border-emerald-700/25"
                }`}
              >
                <span
                  className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ring-1 ${
                    belumDibaca
                      ? "bg-amber-50 text-amber-700 ring-amber-700/15"
                      : "bg-ink/5 text-moss ring-ink/10"
                  }`}
                >
                  {belumDibaca ? (
                    <Bell className="size-4" aria-hidden="true" />
                  ) : (
                    <MailOpen className="size-4" aria-hidden="true" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <span className="text-[14px] leading-snug font-extrabold text-ink">
                      {item.judul}
                    </span>
                    <StatusPill tone={belumDibaca ? "warning" : "neutral"}>
                      {belumDibaca ? "Baru" : "Sudah dibaca"}
                    </StatusPill>
                  </span>

                  <span className="mt-1.5 block text-[12.5px] leading-relaxed font-medium text-ink/75">
                    {item.pesan}
                  </span>

                  <span className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-moss">
                    <Clock3 className="size-3.5 shrink-0 text-moss/70" aria-hidden="true" />
                    {formatWaktu(item.waktu)}
                  </span>
                </span>

                <ChevronRight
                  className="mt-2 size-4 shrink-0 text-moss/40 transition group-hover:translate-x-0.5 group-hover:text-emerald-800"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}

      {!loading && !error && notifikasi.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] font-bold text-moss">
            Halaman {meta?.halaman ?? page} / {terakhir} · {meta?.total ?? 0} notifikasi
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => ubahPage(-1)}
              disabled={(meta?.halaman ?? page) <= 1}
              className="rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-[11px] font-bold text-moss transition hover:text-ink disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => ubahPage(1)}
              disabled={(meta?.halaman ?? page) >= terakhir}
              className="rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-[11px] font-bold text-moss transition hover:text-ink disabled:opacity-50"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
