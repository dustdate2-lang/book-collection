import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">ページが見つかりません</h1>
      <p className="mt-3 text-muted">
        お探しの書籍やページは存在しないか、削除された可能性があります。
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn-secondary">
          ダッシュボードへ
        </Link>
        <Link href="/books" className="btn-primary">
          蔵書一覧へ
        </Link>
      </div>
    </div>
  );
}
