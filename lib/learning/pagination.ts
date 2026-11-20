/** Stable ordered page reads avoid PostgREST's silent 1000-row response cap. */
export async function readPages<T>(
  load: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: unknown }>,
  size = 500,
  maxPages = 100,
): Promise<{ data: T[]; error: unknown }> {
  const data: T[] = [];
  for (let page = 0; page < maxPages; page++) {
    const result = await load(page * size, (page + 1) * size - 1);
    if (result.error) return { data: [], error: result.error };
    const rows = result.data ?? [];
    data.push(...rows);
    if (rows.length < size) return { data, error: null };
  }
  return {
    data: [],
    error: new Error("Catalog exceeds safe pagination bound"),
  };
}
