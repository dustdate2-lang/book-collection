import {
  FORMAT_LABELS,
  READING_STATUS_LABELS,
  type Format,
  type ReadingStatus,
} from "@/lib/constants";

// 色だけに依存しないよう、テキストラベル＋色の両方で状態を表す（仕様12.6 / 14.2）。

const STATUS_STYLE: Record<ReadingStatus, string> = {
  UNREAD: "bg-stone-200 text-stone-800",
  READING: "bg-blue-100 text-blue-900",
  COMPLETED: "bg-green-100 text-green-900",
  PAUSED: "bg-amber-100 text-amber-900",
};

export function ReadingStatusBadge({ status }: { status: ReadingStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {READING_STATUS_LABELS[status]}
    </span>
  );
}

export function FormatBadge({ format }: { format: Format }) {
  return (
    <span className="inline-flex items-center rounded-full border border-shelf/30 px-2 py-0.5 text-xs font-medium text-shelf">
      {FORMAT_LABELS[format]}
    </span>
  );
}

export function FavoriteMark({ isFavorite }: { isFavorite: boolean }) {
  if (!isFavorite) return null;
  return (
    <span className="inline-flex items-center text-amber-600" title="お気に入り" aria-label="お気に入り">
      ★
    </span>
  );
}
