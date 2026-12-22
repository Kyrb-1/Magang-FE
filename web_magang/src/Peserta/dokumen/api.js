import api from "../../lib/api";

const ENDPOINT = "/peserta/dokumen";

export async function listDokumen() {
  const { data } = await api.get(ENDPOINT);

  if (data?.status === false) {
    throw new Error(data.message ?? "Dokumen gagal dimuat.");
  }

  return unwindDokumen(data?.data);
}
export async function unggahDokumen(jenis, file, onProgress) {
  const form = new FormData();
  form.append("file", file);

  const { data } = await api.post(`${ENDPOINT}/${jenis}`, form, {
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return;

      onProgress(Math.min(Math.round((event.loaded / event.total) * 100), 100));
    },
  });

  return data;
}

export async function hapusDokumen(jenis) {
  const { data } = await api.delete(`${ENDPOINT}/${jenis}`);

  return data;
}

export async function unduhDokumen(jenis, namaFile) {
  const response = await api.get(`${ENDPOINT}/${jenis}`, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download =
    bacaNamaUnduhan(response.headers["content-disposition"]) ||
    namaFile ||
    `dokumen-${jenis}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function ambilFileDokumen(jenis, namaFile) {
  const { data } = await api.get(`${ENDPOINT}/${jenis}`, { responseType: "blob" });

  return new File([data], namaFile || `dokumen-${jenis}`, { type: data.type });
}

export async function pesanKesalahan(error, fallback) {
  let payload = error?.response?.data;

  if (payload instanceof Blob) {
    try {
      payload = JSON.parse(await payload.text());
    } catch {
      payload = null;
    }
  }

  const fields = payload?.data;

  if (fields && typeof fields === "object") {
    const first = Object.values(fields)[0];

    if (first) return Array.isArray(first) ? first[0] : String(first);
  }

  return payload?.message ?? fallback;
}

function bacaNamaUnduhan(contentDisposition) {
  if (typeof contentDisposition !== "string") return null;

  const encoded = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const plain = contentDisposition.match(/filename="?([^";]+)"?/i)?.[1];
  const nama = encoded ?? plain;

  if (!nama) return null;

  try {
    return encoded ? decodeURIComponent(nama) : nama;
  } catch {
    return nama;
  }
}

function isDokumen(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function unwindDokumen(payload) {
  if (Array.isArray(payload)) {
    return payload.filter((item) => isDokumen(item) && item.jenis);
  }

  if (!isDokumen(payload)) return [];

  const hasil = Object.entries(payload).flatMap(([key, value]) => {
    if (Array.isArray(value)) {
      return value.filter((item) => isDokumen(item) && item.jenis);
    }

    if (!isDokumen(value)) return [];

    return [value.jenis ? value : { ...value, jenis: key }];
  });

  return hasil.filter(
    (item, index) => hasil.findIndex((lain) => lain.jenis === item.jenis) === index,
  );
}
