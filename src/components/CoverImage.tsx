// 書影表示。取得できない場合は共通プレースホルダーに書名を表示する（仕様14.3）。
// 外部URLの画像は next/image ではなく通常の <img> で表示する（MVP方針）。

export function CoverImage({
  src,
  title,
  className = "",
}: {
  src: string | null | undefined;
  title: string;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`${title}の書影`}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-shelf/10 p-3 text-center ${className}`}
      role="img"
      aria-label={`${title}（書影なし）`}
    >
      <span className="text-xs font-medium text-muted">No Cover</span>
      <span className="line-clamp-4 text-sm text-ink/80">{title}</span>
    </div>
  );
}
