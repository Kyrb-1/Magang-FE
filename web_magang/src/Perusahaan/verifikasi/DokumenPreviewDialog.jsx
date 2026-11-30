import { useEffect, useState } from "react";
import { Download, FileText, Loader2, X } from "lucide-react";
import { ambilBerkasDokumen, pesanGagalBerkas } from "./api";

export default function DokumenPreviewDialog({ lamaranId, dokumen, onClose }) {
  const [state, setState] = useState({
    loading: true,
    error: "",
    url: "",
    namaFile: "",
    mime: "",
  });

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    ambilBerkasDokumen(lamaranId, dokumen)
      .then(({ blob, namaFile }) => {
        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        setState({
          loading: false,
          error: "",
          url: objectUrl,
          namaFile,
          mime: blob.type || "",
        });
      })
      .catch(async (error) => {
        const pesan = await pesanGagalBerkas(
          error,
          `${dokumen.label} gagal ditampilkan. Coba unduh berkasnya.`,
        );

        if (active) {
          setState({
            loading: false,
            error: pesan,
            url: "",
            namaFile: "",
            mime: "",
          });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [lamaranId, dokumen]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleUnduh = () => {
    if (!state.url) return;

    const anchor = document.createElement("a");
    anchor.href = state.url;
    anchor.download = state.namaFile || `dokumen-${dokumen.jenis}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const isPdf = state.mime === "application/pdf" || state.namaFile.toLowerCase().endsWith(".pdf");
  const isImage = state.mime.startsWith("image/");

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Tutup pratinjau"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        className="relative flex h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[22px] border border-ink/5 bg-cream shadow-[0_40px_80px_-30px_rgba(10,28,19,0.6)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
              <FileText className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="preview-title" className="truncate text-[14px] font-extrabold text-ink">
                {dokumen.label}
              </h2>
              <p className="truncate text-[11.5px] text-moss">
                {state.namaFile || "Menyiapkan pratinjau dokumen..."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="grid size-8 shrink-0 place-items-center rounded-full text-moss transition hover:bg-white/70 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 bg-cream-deep/60">
          {state.loading ? (
            <div className="grid h-full place-items-center">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-moss">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Memuat dokumen...
              </span>
            </div>
          ) : state.error ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div>
                <FileText className="mx-auto size-8 text-moss/60" aria-hidden="true" />
                <p className="mt-2 text-[13px] font-extrabold text-ink">Dokumen gagal dimuat</p>
                <p className="mx-auto mt-1 max-w-[26rem] text-[12px] leading-relaxed text-moss">
                  {state.error}
                </p>
              </div>
            </div>
          ) : isPdf ? (
            <iframe src={state.url} title={`Pratinjau ${dokumen.label}`} className="h-full w-full" />
          ) : isImage ? (
            <div className="grid h-full place-items-center overflow-auto p-4">
              <img
                src={state.url}
                alt={`Pratinjau ${dokumen.label}`}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            </div>
          ) : (
            <div className="grid h-full place-items-center px-6 text-center">
              <div>
                <FileText className="mx-auto size-8 text-moss/60" aria-hidden="true" />
                <p className="mt-2 text-[13px] font-extrabold text-ink">Pratinjau tidak tersedia</p>
                <p className="mt-1 text-[12px] leading-relaxed text-moss">
                  Unduh dokumen untuk membukanya di perangkat Anda.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink/5 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleUnduh}
            disabled={!state.url}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Unduh dokumen
          </button>
        </div>
      </div>
    </div>
  );
}
