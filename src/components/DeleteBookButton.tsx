"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// 削除確認（仕様6.6）。ボタン押下では削除せず、書名入りの確認ダイアログを表示してから確定する。
export function DeleteBookButton({ bookId, title }: { bookId: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/books/${bookId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? "削除に失敗しました。");
        setDeleting(false);
        return;
      }
      router.push("/books");
      router.refresh();
    } catch {
      setError("通信エラーが発生しました。時間をおいて再度お試しください。");
      setDeleting(false);
    }
  }

  return (
    <>
      <button type="button" className="btn-danger" onClick={() => setOpen(true)}>
        削除
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div className="card w-full max-w-md space-y-4 p-5">
            <h2 id="delete-dialog-title" className="text-lg font-semibold">
              書籍の削除
            </h2>
            <p className="text-sm">
              『{title}』を削除します。この操作は取り消せません。
            </p>
            {error && (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setOpen(false)}
                disabled={deleting}
              >
                キャンセル
              </button>
              <button type="button" className="btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? "削除中…" : "削除する"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
