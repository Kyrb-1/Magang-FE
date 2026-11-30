export function parseValidationError(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  const payload = error?.response?.data;
  const fields = {};
  const sumber = [payload?.data, payload?.errors].find(
    (nilai) => nilai && typeof nilai === "object" && !Array.isArray(nilai),
  );

  if (sumber) {
    Object.entries(sumber).forEach(([key, value]) => {
      fields[key] = Array.isArray(value) ? value[0] : String(value);
    });
  }

  return {
    message: payload?.message ?? fallback,
    fields,
  };
}
