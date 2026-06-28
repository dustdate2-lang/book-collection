// 列挙値とその日本語表示ラベル（仕様7.2 / 7.3）。
// 内部値は英語、画面表示は日本語（仕様12.3）。

export const READING_STATUSES = ["UNREAD", "READING", "COMPLETED", "PAUSED"] as const;
export type ReadingStatus = (typeof READING_STATUSES)[number];

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  UNREAD: "未読",
  READING: "読書中",
  COMPLETED: "読了",
  PAUSED: "中断",
};

export const FORMATS = ["PHYSICAL", "EBOOK"] as const;
export type Format = (typeof FORMATS)[number];

export const FORMAT_LABELS: Record<Format, string> = {
  PHYSICAL: "紙書籍",
  EBOOK: "電子書籍",
};

// 並び替え（仕様6.9）
export const SORT_OPTIONS = [
  "created-desc",
  "created-asc",
  "updated-desc",
  "title-asc",
  "authors-asc",
  "published-desc",
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const SORT_LABELS: Record<SortOption, string> = {
  "created-desc": "登録日の新しい順",
  "created-asc": "登録日の古い順",
  "updated-desc": "更新日の新しい順",
  "title-asc": "書名順",
  "authors-asc": "著者名順",
  "published-desc": "出版日の新しい順",
};

export const DEFAULT_SORT: SortOption = "created-desc";

// 1ページの表示件数（仕様6.2）
export const PAGE_SIZE = 24;

export function isReadingStatus(value: unknown): value is ReadingStatus {
  return typeof value === "string" && (READING_STATUSES as readonly string[]).includes(value);
}

export function isFormat(value: unknown): value is Format {
  return typeof value === "string" && (FORMATS as readonly string[]).includes(value);
}

export function isSortOption(value: unknown): value is SortOption {
  return typeof value === "string" && (SORT_OPTIONS as readonly string[]).includes(value);
}
