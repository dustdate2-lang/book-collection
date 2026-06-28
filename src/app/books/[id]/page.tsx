import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookById } from "@/lib/books";
import { FORMAT_LABELS, READING_STATUS_LABELS } from "@/lib/constants";
import { CoverImage } from "@/components/CoverImage";
import { FavoriteMark } from "@/components/Badges";
import { DeleteBookButton } from "@/components/DeleteBookButton";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("ja-JP");
}

function formatDate(iso: string | null): string | null {
  return iso ? new Date(iso).toLocaleDateString("ja-JP") : null;
}

// 定義リストの1行。
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-2 py-2 sm:grid-cols-4">
      <dt className="col-span-1 text-sm font-medium text-muted">{label}</dt>
      <dd className="col-span-2 text-sm sm:col-span-3">{value || <span className="text-muted">—</span>}</dd>
    </div>
  );
}

export default async function BookDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const book = await getBookById(id);
  if (!book) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/books" className="text-sm text-shelf underline">
          ← 一覧へ戻る
        </Link>
        <div className="flex gap-2">
          <Link href={`/books/${book.id}/edit`} className="btn-secondary">
            編集
          </Link>
          <DeleteBookButton bookId={book.id} title={book.title} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <div className="mx-auto w-40 md:mx-0 md:w-full">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg border border-shelf/15 bg-paper">
            <CoverImage src={book.coverImageUrl} title={book.title} />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold">
              <FavoriteMark isFavorite={book.isFavorite} /> {book.title}
            </h1>
            {book.subtitle && <p className="mt-1 text-lg text-muted">{book.subtitle}</p>}
            {book.authors && <p className="mt-1 text-base">{book.authors}</p>}
          </div>

          {book.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {book.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-shelf/10 px-2.5 py-0.5 text-xs text-shelf"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <dl className="divide-y divide-shelf/10">
            <Row label="ISBN" value={book.isbn} />
            <Row label="出版社" value={book.publisher} />
            <Row label="出版日" value={book.publishedDate} />
            <Row label="所有形態" value={FORMAT_LABELS[book.format]} />
            <Row label="保管場所" value={book.storageLocation} />
            <Row label="購入日" value={formatDate(book.purchaseDate)} />
            <Row label="読書状態" value={READING_STATUS_LABELS[book.readingStatus]} />
            <Row label="お気に入り" value={book.isFavorite ? "はい" : "いいえ"} />
            <Row label="登録日時" value={formatDateTime(book.createdAt)} />
            <Row label="更新日時" value={formatDateTime(book.updatedAt)} />
          </dl>
        </div>
      </div>

      {/* メモはHTMLとして実行せずテキストで表示する（仕様10.5）。改行を保持。 */}
      <section className="space-y-4">
        <div className="card p-4">
          <h2 className="mb-2 text-sm font-semibold text-shelf">感想メモ</h2>
          {book.reviewMemo ? (
            <p className="whitespace-pre-wrap text-sm">{book.reviewMemo}</p>
          ) : (
            <p className="text-sm text-muted">未記入</p>
          )}
        </div>
        <div className="card p-4">
          <h2 className="mb-2 text-sm font-semibold text-shelf">管理メモ</h2>
          {book.managementMemo ? (
            <p className="whitespace-pre-wrap text-sm">{book.managementMemo}</p>
          ) : (
            <p className="text-sm text-muted">未記入</p>
          )}
        </div>
      </section>
    </div>
  );
}
