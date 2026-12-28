export interface Filters {
  sted: string;
  ukedag: string;
  kategori: string;
  sok: string;
}

/** An empty place overrides an Oslo default, so `?sted=` must survive sharing. */
export function filterParams(filters: Filters, defaultPlace: string, search = ""): URLSearchParams {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(filters)) {
    if (value === (key === "sted" ? defaultPlace : "")) params.delete(key);
    else params.set(key, value);
  }
  return params;
}

/** Allow searches with a non-Norwegian keyboard without changing the displayed names. */
export function searchKey(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ø", "o")
    .replaceAll("æ", "ae")
    .replace(/['’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
