import Link from "next/link";
import { getDashboardStats } from "@/lib/books";
import { CoverImage } from "@/components/CoverImage";
import { FavoriteMark, FormatBadge, ReadingStatusBadge } from "@/components/Badges";

// 読み取りは常に最新を反映する（キャッシュしない）。
export const dynamic = "force-dynamic";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="card flex flex-col items-center justify-center px-3 py-4 text-center">
      <span className="text-3xl font-bold text-shelf">{value}</span>
      <span className="mt-1 text-sm text-muted">{label}</span>
    </div>
  );
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <p className="mt-1 text-sm text-muted">蔵書の概要を確認できます。</p>
      </section>

      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="sr-only">
          蔵書数の概要
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <StatCard label="総蔵書数" value={stats.total} />
          <StatCard label="紙書籍" value={stats.physical} />
          <StatCard label="電子書籍" value={stats.ebook} />
          <StatCard label="未読" value={stats.unread} />
          <StatCard label="読書中" value={stats.reading} />
          <StatCard label="読了" value={stats.completed} />
          <StatCard label="中断" value={stats.paused} />
        </div>
      </section>

      <section className="flex flex-wrap gap-3">
        <Link href="/books" className="btn-secondary">
          蔵書一覧を見る
        </Link>
        <Link href="/books/new" className="btn-primary">
          新規登録する
        </Link>
      </section>

      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="mb-3 text-lg font-semibold">
          最近登録した書籍
        </h2>
        {stats.recent.length === 0 ? (
          <p className="text-muted">
            まだ書籍が登録されていません。「新規登録」から最初の一冊を追加してください。
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {stats.recent.map((book) => (
              <li key={book.id} className="card overflow-hidden">
                <Link href={`/books/${book.id}`} className="block focus:outline-none focus:ring-2 focus:ring-shelf/40">
                  <div className="aspect-[3/4] w-full bg-paper">
                    <CoverImage src={book.coverImageUrl} title={book.title} />
                  </div>
                  <div className="space-y-1 p-2">
                    <p className="line-clamp-2 text-sm font-medium" title={book.title}>
                      <FavoriteMark isFavorite={book.isFavorite} /> {book.title}
                    </p>
                    {book.authors && (
                      <p className="line-clamp-1 text-xs text-muted">{book.authors}</p>
                    )}
                    <div className="flex flex-wrap gap-1">
                      <ReadingStatusBadge status={book.readingStatus} />
                      <FormatBadge format={book.format} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
