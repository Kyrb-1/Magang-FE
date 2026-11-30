const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatTanggal(value) {
  if (!value) return "—";

  const dateOnly = String(value).match(/^\d{4}-\d{2}-\d{2}(?=$|T|\s)/)?.[0];
  const date = dateOnly ? new Date(`${dateOnly}T00:00:00`) : new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function hariTersisa(value) {
  if (!value) return null;

  const target = new Date(`${value}T00:00:00`);

  if (Number.isNaN(target.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function labelHariTersisa(value, status) {
  if (status === "ditutup") return "Pendaftaran ditutup";

  const days = hariTersisa(value);

  if (days === null) return "—";
  if (days < 0) return "Batas sudah lewat";
  if (days === 0) return "Tutup hari ini";

  return `${days} hari lagi`;
}

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatWaktu(value) {
  if (!value) return "—";

  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? "—" : timeFormatter.format(date);
}

export function formatUkuranFile(kb) {
  const size = Number(kb);

  if (!Number.isFinite(size) || size <= 0) return "—";
  if (size < 1024) return `${size} KB`;

  const mb = size / 1024;

  return `${mb.toFixed(mb >= 10 ? 0 : 1).replace(".", ",")} MB`;
}
