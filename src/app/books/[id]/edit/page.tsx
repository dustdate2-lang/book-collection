import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookById, listTagNames } from "@/lib/books";
import { BookForm, type BookFormValues } from "@/components/BookForm";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

// 蔵書編集（仕様9.7）。登録画面と同等の編集フォームを表示する。
export default async function EditBookPage({ params }: { params: Params }) {
  const { id } = await params;
  const [book, tagSuggestions] = await Promise.all([getBookById(id), listTagNames()]);
  if (!book) notFound();

  const initialValues: BookFormValues = {
    isbn: book.isbn ?? "",
    title: book.title,
    subtitle: book.subtitle ?? "",
    authors: book.authors ?? "",
    publisher: book.publisher ?? "",
    publishedDate: book.publishedDate ?? "",
    coverImageUrl: book.coverImageUrl ?? "",
    format: book.format,
    storageLocation: book.storageLocation ?? "",
    purchaseDate: book.purchaseDate ? book.purchaseDate.slice(0, 10) : "",
    readingStatus: book.readingStatus,
    reviewMemo: book.reviewMemo ?? "",
    managementMemo: book.managementMemo ?? "",
    isFavorite: book.isFavorite,
    tags: book.tags.join(", "),
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">蔵書の編集</h1>
        <p className="mt-1 text-sm text-muted">「{book.title}」の登録内容を編集します。</p>
      </div>

      <BookForm
        mode="edit"
        bookId={book.id}
        initialValues={initialValues}
        tagSuggestions={tagSuggestions}
      />

      <Link href={`/books/${book.id}`} className="text-sm text-shelf underline">
        詳細へ戻る
      </Link>
    </div>
  );
}
