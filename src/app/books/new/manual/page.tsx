import Link from "next/link";
import { listTagNames } from "@/lib/books";
import { BookForm, emptyBookForm } from "@/components/BookForm";

export const dynamic = "force-dynamic";

// 手入力登録（仕様9.5）。登録可能な全項目を表示し、書名のみ必須。
export default async function ManualRegisterPage() {
  const tagSuggestions = await listTagNames();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">手入力で登録</h1>
        <p className="mt-1 text-sm text-muted">
          書名のみ必須です。ISBNのない書籍も登録できます。
        </p>
      </div>

      <BookForm mode="create" initialValues={emptyBookForm} tagSuggestions={tagSuggestions} />

      <Link href="/books/new" className="text-sm text-shelf underline">
        登録方法の選択に戻る
      </Link>
    </div>
  );
}
