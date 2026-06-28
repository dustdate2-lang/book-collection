import {
  DEFAULT_SORT,
  isFormat,
  isReadingStatus,
  isSortOption,
} from "./constants";
import type { ListQuery } from "./books";

// Next.js のページに渡る searchParams（文字列 or 配列）を正規化する。
type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** URLのクエリパラメータを ListQuery へ変換する（不正値は無視）。 */
export function parseListQuery(params: RawSearchParams): ListQuery {
  const q = first(params.q)?.trim();
  const readingStatusRaw = first(params.readingStatus);
  const formatRaw = first(params.format);
  const favoriteRaw = first(params.favorite);
  const sortRaw = first(params.sort);
  const pageRaw = first(params.page);

  const page = pageRaw ? Number.parseInt(pageRaw, 10) : 1;

  return {
    q: q || undefined,
    readingStatus: isReadingStatus(readingStatusRaw) ? readingStatusRaw : undefined,
    format: isFormat(formatRaw) ? formatRaw : undefined,
    favorite: favoriteRaw === "true" ? true : undefined,
    sort: isSortOption(sortRaw) ? sortRaw : DEFAULT_SORT,
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** ListQuery から URL クエリ文字列を組み立てる（初期値は省略）。 */
export function buildQueryString(query: ListQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.readingStatus) params.set("readingStatus", query.readingStatus);
  if (query.format) params.set("format", query.format);
  if (query.favorite) params.set("favorite", "true");
  if (query.sort && query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const s = params.toString();
  return s ? `?${s}` : "";
}
