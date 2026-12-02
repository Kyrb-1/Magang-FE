import { useCallback, useMemo } from "react";
import useApiResource from "../../hooks/useApiResource";
import { listLowongan } from "./api";
import { petaJudulLowongan } from "./judul";

async function ambilSemuaLowongan() {
  const pertama = await listLowongan({ perPage: 50, page: 1 });
  const items = [...pertama.items];

  for (let page = 2; page <= pertama.meta.lastPage; page += 1) {
    const berikut = await listLowongan({ perPage: 50, page });
    items.push(...berikut.items);
  }

  return { items, total: pertama.meta.total };
}

export default function useOpsiLowongan() {
  const fetcher = useCallback(() => ambilSemuaLowongan(), []);
  const resource = useApiResource(fetcher, { key: "perusahaan:lowongan:opsi" });
  const items = useMemo(() => resource.data?.items ?? [], [resource.data]);
  const judulMap = useMemo(() => petaJudulLowongan(items), [items]);

  return { ...resource, items, judulMap };
}
