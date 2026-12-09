const POLA_TEKNIS =
  /sqlstate|unknown column|column not found|syntax error|integrity constraint|queryexception|stack trace|undefined (index|variable|property)|call to (a member function|null)|too few arguments|connection (refused|timed out)|could not find driver|the route .+ could not be found|route .+ not defined/i;

export const PESAN_ERROR_UMUM = "Terjadi kesalahan di server. Silakan coba lagi.";

export function pesanErrorRamah(pesan, fallback = PESAN_ERROR_UMUM) {
  const teks = typeof pesan === "string" ? pesan.trim() : "";

  if (!teks) return fallback;
  if (POLA_TEKNIS.test(teks)) return fallback;

  return teks;
}
