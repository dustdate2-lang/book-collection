import Link from "next/link";
import { listTagNames } from "@/lib/books";
import { IsbnRegister } from "@/components/IsbnRegister";

export const dynamic = "force-dynamic";

// ISBN検索・登録（仕様9.4）。
export default async function IsbnRegisterPage() {
  const tagSuggestions = await listTagNames();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">ISBNから登録</h1>
        <p className="mt-1 text-sm text-muted">
          ISBNを入力して書誌情報を取得し、内容を確認してから登録します。
        </p>
      </div>

      <IsbnRegister tagSuggestions={tagSuggestions} />

      <Link href="/books/new" className="text-sm text-shelf underline">
        登録方法の選択に戻る
      </Link>
    </div>
  );
}
