import { useEffect, useRef, useState } from "react";
import { Loader2, X, ZoomIn, ZoomOut } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";

const CROP_SIZE = 256;
const OUTPUT_SIZE = 512;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

function imageScale(width, height, zoom) {
  return Math.max(CROP_SIZE / width, CROP_SIZE / height) * zoom;
}

function clampOffset(offset, width, height, zoom) {
  const scale = imageScale(width, height, zoom);
  const renderedWidth = width * scale;
  const renderedHeight = height * scale;
  const maxX = Math.max(0, (renderedWidth - CROP_SIZE) / 2);
  const maxY = Math.max(0, (renderedHeight - CROP_SIZE) / 2);

  return {
    x: Math.min(Math.max(offset.x, -maxX), maxX),
    y: Math.min(Math.max(offset.y, -maxY), maxY),
  };
}

function createCroppedFile(image, fileName, zoom, offset) {
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext("2d");

  if (!context) throw new Error("Foto tidak dapat diproses. Silakan coba lagi.");

  const scale = imageScale(image.naturalWidth, image.naturalHeight, zoom);
  const renderedWidth = image.naturalWidth * scale;
  const renderedHeight = image.naturalHeight * scale;
  const left = (CROP_SIZE - renderedWidth) / 2 + offset.x;
  const top = (CROP_SIZE - renderedHeight) / 2 + offset.y;
  const sourceSize = CROP_SIZE / scale;
  const sourceX = Math.min(
    Math.max(-left / scale, 0),
    image.naturalWidth - sourceSize,
  );
  const sourceY = Math.min(
    Math.max(-top / scale, 0),
    image.naturalHeight - sourceSize,
  );

  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Foto tidak dapat diproses. Silakan coba lagi."));
          return;
        }

        const baseName = fileName.replace(/\.[^.]+$/, "") || "foto-profil";
        resolve(
          new File([blob], `${baseName}.jpg`, {
            type: "image/jpeg",
            lastModified: Date.now(),
          }),
        );
      },
      "image/jpeg",
      0.9,
    );
  });
}

export default function PhotoCropDialog({
  src,
  fileName,
  busy = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  const imageRef = useRef(null);
  const dragRef = useRef(null);
  const [dimensions, setDimensions] = useState(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);
  const [cropError, setCropError] = useState("");

  const isBusy = busy || processing;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isBusy) onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBusy, onCancel]);

  const handleImageLoad = (event) => {
    const image = event.currentTarget;
    const nextDimensions = {
      width: image.naturalWidth,
      height: image.naturalHeight,
    };

    setDimensions(nextDimensions);
    setOffset(clampOffset({ x: 0, y: 0 }, nextDimensions.width, nextDimensions.height, zoom));
  };

  const handleZoom = (value) => {
    const nextZoom = Number(value);
    setZoom(nextZoom);

    if (dimensions) {
      setOffset((current) =>
        clampOffset(current, dimensions.width, dimensions.height, nextZoom),
      );
    }
  };

  const handlePointerDown = (event) => {
    if (!dimensions || isBusy) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;

    if (!drag || !dimensions) return;

    setOffset(
      clampOffset(
        {
          x: drag.offsetX + event.clientX - drag.pointerX,
          y: drag.offsetY + event.clientY - drag.pointerY,
        },
        dimensions.width,
        dimensions.height,
        zoom,
      ),
    );
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleConfirm = async () => {
    if (!imageRef.current || !dimensions || isBusy) return;

    setCropError("");
    setProcessing(true);

    try {
      const croppedFile = await createCroppedFile(
        imageRef.current,
        fileName,
        zoom,
        offset,
      );

      await onConfirm(croppedFile);
    } catch (caught) {
      setCropError(caught.message || "Foto tidak dapat diproses. Silakan coba lagi.");
    } finally {
      setProcessing(false);
    }
  };

  const scale = dimensions ? imageScale(dimensions.width, dimensions.height, zoom) : 1;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
      <button
        type="button"
        aria-label="Tutup pengaturan foto"
        onClick={() => {
          if (!isBusy) onCancel();
        }}
        className="fixed inset-0 bg-ink/50 backdrop-blur-sm"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="foto-crop-title"
        className="relative my-auto w-full max-w-[390px] rounded-2xl border border-ink/10 bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="foto-crop-title" className="text-[16px] font-extrabold text-ink">
              Atur foto profil
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-moss">
              Geser foto untuk mengatur posisi, lalu atur zoom sesuai kebutuhan.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            aria-label="Batal mengatur foto"
            className="grid size-8 shrink-0 place-items-center rounded-full text-moss transition hover:bg-cream disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <div
            role="application"
            aria-label="Geser gambar untuk mengatur posisi potongan"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative size-64 touch-none overflow-hidden rounded-full bg-ink/10 ${
              dimensions && !isBusy ? "cursor-grab active:cursor-grabbing" : "cursor-wait"
            }`}
          >
            <img
              ref={imageRef}
              src={src}
              alt=""
              draggable="false"
              onLoad={handleImageLoad}
              onError={() => setCropError("Foto tidak dapat dibaca. Pilih file gambar lain.")}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: dimensions ? dimensions.width * scale : "100%",
                height: dimensions ? dimensions.height * scale : "100%",
                left: "50%",
                top: "50%",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
            {!dimensions && (
              <span className="absolute inset-0 grid place-items-center text-[12px] font-semibold text-moss">
                Memuat foto...
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <ZoomOut className="size-4 shrink-0 text-moss" aria-hidden="true" />
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step="0.01"
            value={zoom}
            onChange={(event) => handleZoom(event.target.value)}
            disabled={!dimensions || isBusy}
            aria-label="Perbesar foto"
            className="w-full accent-emerald-700"
          />
          <ZoomIn className="size-4 shrink-0 text-moss" aria-hidden="true" />
        </div>
        <p className="mt-1 text-center text-[11px] font-semibold text-moss">
          Zoom {zoom.toFixed(1)}×
        </p>

        <FieldError id="foto-crop-error">{cropError || error}</FieldError>

        <div className="mt-5 flex justify-end gap-2 border-t border-ink/5 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="rounded-full border border-ink/10 bg-white px-4 py-2.5 text-[12px] font-bold text-moss transition hover:text-ink disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!dimensions || isBusy}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isBusy && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            {busy ? "Mengunggah..." : processing ? "Memproses..." : "Gunakan foto"}
          </button>
        </div>
      </section>
    </div>
  );
}
