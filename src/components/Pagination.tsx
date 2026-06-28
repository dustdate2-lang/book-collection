import Link from "next/link";
import type { ListQuery } from "@/lib/books";
import { buildQueryString } from "@/lib/query";

// 検索・絞り込み・並び替え条件を維持したままページ移動する（仕様6.2 / 6.10）。
export function Pagination({
  query,
  page,
  totalPages,
}: {
  query: ListQuery;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const prev = page > 1 ? `/books${buildQueryString({ ...query, page: page - 1 })}` : null;
  const next = page < totalPages ? `/books${buildQueryString({ ...query, page: page + 1 })}` : null;

  return (
    <nav className="flex items-center justify-center gap-4 pt-2" aria-label="ページネーション">
      {prev ? (
        <Link href={prev} className="btn-secondary" rel="prev">
          前へ
        </Link>
      ) : (
        <span className="btn-secondary pointer-events-none opacity-40" aria-disabled>
          前へ
        </span>
      )}
      <span className="text-sm text-muted" aria-current="page">
        {page} / {totalPages} ページ
      </span>
      {next ? (
        <Link href={next} className="btn-secondary" rel="next">
          次へ
        </Link>
      ) : (
        <span className="btn-secondary pointer-events-none opacity-40" aria-disabled>
          次へ
        </span>
      )}
    </nav>
  );
}
