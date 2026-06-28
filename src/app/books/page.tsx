import Link from "next/link";
import { Suspense } from "react";
import { listBooks } from "@/lib/books";
import { parseListQuery } from "@/lib/query";
import { BookFilters } from "@/components/BookFilters";
import { BookViews } from "@/components/BookViews";
import { Pagination } from "@/components/Pagination";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BooksPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = parseListQuery(params);
  const result = await listBooks(query);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">蔵書一覧</h1>
        <Link href="/books/new" className="btn-primary">
          新規登録
        </Link>
      </div>

      {/* useSearchParams を使うクライアントコンポーネントは Suspense で包む */}
      <Suspense fallback={<div className="card h-40 animate-pulse" />}>
        <BookFilters />
      </Suspense>

      <p className="text-sm text-muted" aria-live="polite">
        検索結果: {result.total} 件
      </p>

      {result.books.length === 0 ? (
        <div className="card p-8 text-center text-muted">
          <p>条件に一致する書籍は見つかりませんでした。</p>
          <p className="mt-1 text-sm">検索語や絞り込み条件を変更してみてください。</p>
        </div>
      ) : (
        <>
          <BookViews books={result.books} />
          <Pagination query={query} page={result.page} totalPages={result.totalPages} />
        </>
      )}
    </div>
  );
}
