import Link from "next/link";

// 新規登録方法の選択（仕様9.3）。
export default function NewBookChoicePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">新規登録</h1>
        <p className="mt-1 text-sm text-muted">登録方法を選択してください。</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/books/new/isbn"
          className="card flex flex-col gap-2 p-6 transition hover:border-shelf/40 hover:shadow"
        >
          <span className="text-lg font-semibold text-shelf">ISBNから登録</span>
          <span className="text-sm text-muted">
            ISBNを入力して書誌情報を自動取得します。内容を確認してから登録できます。
          </span>
        </Link>

        <Link
          href="/books/new/manual"
          className="card flex flex-col gap-2 p-6 transition hover:border-shelf/40 hover:shadow"
        >
          <span className="text-lg font-semibold text-shelf">手入力で登録</span>
          <span className="text-sm text-muted">
            ISBNのない書籍や、自動取得できない書籍を手入力で登録します。書名のみ必須です。
          </span>
        </Link>
      </div>

      <Link href="/books" className="btn-secondary">
        一覧へ戻る
      </Link>
    </div>
  );
}
