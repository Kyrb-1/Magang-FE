import api from "../../lib/api";

const ENDPOINT = "/admin/lowongan";

export async function listLowongan({ search, status, perPage, page }) {
  const params = { per_page: perPage, page };

  if (search) params.search = search;
  if (status) params.status = status;

  const { data } = await api.get(ENDPOINT, { params });

  return {
    items: data.data ?? [],
    meta: data.meta ?? {},
  };
}
