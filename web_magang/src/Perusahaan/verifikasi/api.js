import api from "../../lib/api";
import { listLowongan } from "../lowongan/api";

const ENDPOINT = "/perusahaan/verifikasi";
const DOKUMEN_ENDPOINT = "/perusahaan/pendaftar";

export async function listVerifikasi({ q, status, lowonganId, perPage, page } = {}) {
  const params = { per_page: perPage, page };

  if (q) params.q = q;
  if (status) params.status_verifikasi = status;
  if (lowonganId) params.lowongan_id = lowonganId;

  const { data } = await api.get(ENDPOINT, { params });
  const payload = data?.data ?? {};
  const items = Array.isArray(payload.items) ? payload.items.filter(Boolean) : [];

  return {
    items,
    meta: readMeta(payload.meta, page, perPage, items.length),
  };
}

export async function getVerifikasi(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}`);

  return data?.data ?? null;
}

export async function getRiwayatVerifikasi(id) {
  const { data } = await api.get(`${ENDPOINT}/${id}/riwayat`);

  return data?.data ?? { lamaran_id: id, riwayat: [] };
}

export async function mulaiVerifikasi(id) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/mulai`);

  return data;
}

export async function ubahStatusDokumen(id, jenis, payload) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/dokumen/${jenis}`, payload);

  return data;
}

export async function terimaSemuaDokumen(id) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/terima-semua`);

  return data;
}

export async function tolakSemuaDokumen(id, catatan) {
  const { data } = await api.patch(`${ENDPOINT}/${id}/tolak-semua`, { catatan });

  return data;
}

export async function listOpsiLowongan() {
  const first = await listLowongan({ perPage: 50, page: 1 });
  const items = [...first.items];

  for (let page = 2; page <= first.meta.lastPage; page += 1) {
    const next = await listLowongan({ perPage: 50, page });
    items.push(...next.items);
  }

  return { items, total: first.meta.total };
}

export async function ambilBerkasDokumen(lamaranId, dokumen) {
  const response = await api.get(pathDokumen(lamaranId, dokumen), { responseType: "blob" });

  return {
    blob: response.data,
    namaFile: readNamaFile(
      response.headers["content-disposition"],
      response.data?.type,
      dokumen.jenis,
    ),
  };
}

export async function pesanGagalBerkas(error, fallback) {
  let payload = error?.response?.data;

  if (payload instanceof Blob) {
    try {
      payload = JSON.parse(await payload.text());
    } catch {
      payload = null;
    }
  }

  return payload?.message ?? fallback;
}

function pathDokumen(lamaranId, dokumen) {
  if (dokumen?.url) {
    try {
      const parsed = new URL(dokumen.url, window.location.origin);
      const path = parsed.pathname.replace(/^\/api(?=\/)/, "");

      return `${path}${parsed.search}`;
    } catch {
      return `${DOKUMEN_ENDPOINT}/${lamaranId}/dokumen/${encodeURIComponent(dokumen.jenis)}`;
    }
  }

  return `${DOKUMEN_ENDPOINT}/${lamaranId}/dokumen/${encodeURIComponent(dokumen.jenis)}`;
}

function readMeta(meta, page, perPage, jumlahItem) {
  if (!meta) {
    return { total: jumlahItem, page: 1, lastPage: 1, perPage: jumlahItem || perPage };
  }

  return {
    total: Number(meta.total ?? jumlahItem),
    page: Number(meta.halaman ?? meta.current_page ?? page ?? 1),
    lastPage: Number(meta.terakhir ?? meta.last_page ?? 1),
    perPage: Number(meta.per_page ?? perPage),
  };
}

function readNamaFile(header, tipe, jenis) {
  if (typeof header === "string") {
    const utf8 = header.match(/filename\*=UTF-8''([^;]+)/i);
    const biasa = header.match(/filename="?([^";]+)"?/i);
    const nama = utf8?.[1] ?? biasa?.[1];

    if (nama) {
      try {
        return decodeURIComponent(nama);
      } catch {
        return nama;
      }
    }
  }

  return `dokumen-${jenis}.${ekstensiDariTipe(tipe)}`;
}

function ekstensiDariTipe(tipe) {
  const peta = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/zip": "zip",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  };

  return peta[tipe] ?? "bin";
}
