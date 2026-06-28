"use client";

import Link from "next/link";
import { useState } from "react";
import { BookForm, emptyBookForm, type BookFormValues } from "./BookForm";

// ISBN検索→確認フォーム表示の一連の流れ（仕様6.4.1 / 9.4）。
// OpenBD取得失敗時はISBNを保持したまま手入力フォームへ移行する（仕様6.4.2）。
type Phase = "input" | "form";

export function IsbnRegister({ tagSuggestions }: { tagSuggestions: string[] }) {
  const [isbn, setIsbn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<{ id: string; title: string } | null>(null);
  const [phase, setPhase] = useState<Phase>("input");
  const [formInitial, setFormInitial] = useState<BookFormValues>(emptyBookForm);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setDuplicate(null);
    if (isbn.trim() === "") {
      setError("ISBNを入力してください。");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/isbn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isbn }),
      });
      const data = await res.json().catch(() => ({}));

      switch (data.status) {
        case "found":
          // 取得結果を編集可能なフォームへ反映（自動登録はしない・仕様6.4.1）。
          setFormInitial({
            ...emptyBookForm,
            isbn: data.book.isbn ?? data.normalizedIsbn ?? "",
            title: data.book.title ?? "",
            subtitle: data.book.subtitle ?? "",
            authors: data.book.authors ?? "",
            publisher: data.book.publisher ?? "",
            publishedDate: data.book.publishedDate ?? "",
            coverImageUrl: data.book.coverImageUrl ?? "",
          });
          setNotice("書誌情報を取得しました。内容を確認・修正して登録してください。");
          setPhase("form");
          break;

        case "not_found":
        case "error":
          // ISBNを保持したまま手入力フォームへ移行（仕様6.4.2）。
          setFormInitial({ ...emptyBookForm, isbn: data.normalizedIsbn ?? isbn.trim() });
          setNotice(
            data.message ??
              "書籍情報を取得できませんでした。ISBNを確認するか、手入力で登録してください。",
          );
          setPhase("form");
          break;

        case "duplicate":
          setDuplicate(data.existing ?? null);
          setError(data.message ?? "このISBNの書籍はすでに登録されています。");
          break;

        case "deleted":
          setError(
            data.message ??
              "このISBNの書籍は削除済みデータとして存在します。復元機能は未対応です。",
          );
          break;

        case "invalid":
        default:
          setError(data.message ?? "ISBNを確認してください。");
      }
    } catch {
      setError("通信エラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setLoading(false);
    }
  }

  if (phase === "form") {
    return (
      <div className="space-y-4">
        {notice && (
          <div className="rounded-md border border-shelf/30 bg-paper p-3 text-sm text-ink" role="status">
            {notice}
          </div>
        )}
        <BookForm
          mode="create"
          initialValues={formInitial}
          tagSuggestions={tagSuggestions}
          submitLabel="この内容で登録する"
        />
        <button
          type="button"
          className="text-sm text-shelf underline"
          onClick={() => {
            setPhase("input");
            setNotice(null);
          }}
        >
          ISBN検索に戻る
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSearch} className="card space-y-4 p-4">
      <div>
        <label htmlFor="isbn-search" className="field-label">
          ISBN
        </label>
        <div className="flex gap-2">
          <input
            id="isbn-search"
            className="field-input"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            placeholder="978-4-10-100154-8"
            inputMode="numeric"
            aria-invalid={!!error}
          />
          <button type="submit" className="btn-primary whitespace-nowrap" disabled={loading}>
            {loading ? "検索中…" : "検索"}
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">
          ISBN-10 / ISBN-13、ハイフンあり・なしどちらでも入力できます。
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <p>{error}</p>
          {duplicate && (
            <p className="mt-1">
              <Link href={`/books/${duplicate.id}`} className="font-medium underline">
                登録済みの「{duplicate.title}」を開く
              </Link>
            </p>
          )}
        </div>
      )}

      <p className="text-sm text-muted">
        ISBNがない書籍は{" "}
        <Link href="/books/new/manual" className="text-shelf underline">
          手入力で登録
        </Link>{" "}
        してください。
      </p>
    </form>
  );
}
