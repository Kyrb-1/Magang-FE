const AWALAN = "ruangmagang.peserta.profil";
const UKURAN_FOTO = 320;
const KUALITAS_FOTO = 0.8;

function identitasSesi(session) {
  const identitas =
    session?.user?.username ?? session?.user?.email ?? session?.user?.name ?? "tamu";

  return `${AWALAN}.${identitas}`;
}

function baca(kunci) {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage.getItem(kunci);
  } catch {
    return null;
  }
}

function tulis(kunci, nilai) {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(kunci, nilai);
    return true;
  } catch {
    return false;
  }
}

export function bacaDraftProfil(session) {
  const mentah = baca(`${identitasSesi(session)}.data`);

  if (!mentah) return null;

  try {
    const nilai = JSON.parse(mentah);

    return nilai && typeof nilai === "object" && !Array.isArray(nilai) ? nilai : null;
  } catch {
    return null;
  }
}

export function simpanDraftProfil(session, values) {
  if (!values) return;

  tulis(`${identitasSesi(session)}.data`, JSON.stringify(values));
}

export function bacaDraftFoto(session) {
  return baca(`${identitasSesi(session)}.foto`);
}

export function simpanDraftFoto(session, dataUrl) {
  if (!dataUrl) return;

  tulis(`${identitasSesi(session)}.foto`, dataUrl);
}

function muatGambar(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const gambar = new Image();

    gambar.onload = () => {
      URL.revokeObjectURL(url);
      resolve(gambar);
    };

    gambar.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak dapat dibaca."));
    };

    gambar.src = url;
  });
}

export async function buatPratinjauFoto(file) {
  try {
    const gambar = await muatGambar(file);
    const skala = Math.min(1, UKURAN_FOTO / Math.max(gambar.width, gambar.height));
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.max(1, Math.round(gambar.width * skala));
    kanvas.height = Math.max(1, Math.round(gambar.height * skala));

    const konteks = kanvas.getContext("2d");

    if (!konteks) return null;

    konteks.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);

    return kanvas.toDataURL("image/jpeg", KUALITAS_FOTO);
  } catch {
    return null;
  }
}
