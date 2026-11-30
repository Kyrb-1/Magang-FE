import { useEffect } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

export default function PhotoPreviewDialog({ src, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <button
        type="button"
        aria-label="Tutup foto profil"
        onClick={onClose}
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="foto-preview-title"
        className="relative flex max-h-[90vh] w-full max-w-[720px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink p-3 shadow-2xl sm:p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="foto-preview-title" className="text-[13px] font-bold text-white">
            Foto profil
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup foto profil"
            className="grid size-8 shrink-0 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="grid min-h-0 flex-1 place-items-center overflow-hidden">
          <img
            src={src}
            alt="Foto profil diperbesar"
            className="max-h-[calc(90vh-5rem)] max-w-full rounded-xl object-contain"
          />
        </div>
      </section>
    </div>,
    document.body,
  );
}
