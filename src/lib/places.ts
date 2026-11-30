export type Place = {
  id: string;
  /** First line, e.g. "123 Candy Cane Lane". */
  label: string;
  /** Second line, e.g. "Regina, Saskatchewan, Canada". */
  detail: string;
  /** The town Santa visits; shown as "your city". */
  city: string;
  lat: number;
  lng: number;
};

export const MIN_QUERY_LENGTH = 3;
export const MAX_QUERY_LENGTH = 120;

export function normalizeQuery(q: string) {
  return q.trim().replace(/\s+/g, " ").toLowerCase().slice(0, MAX_QUERY_LENGTH);
}
