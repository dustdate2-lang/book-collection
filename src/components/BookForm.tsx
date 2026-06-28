"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  FORMATS,
  FORMAT_LABELS,
  READING_STATUSES,
  READING_STATUS_LABELS,
} from "@/lib/constants";

// フォームが扱う値（すべて文字列ベース。tagsはカンマ区切り文字列）。
export type BookFormValues = {
  isbn: string;
  title: string;
  subtitle: string;
  authors: string;
  publisher: string;
  publishedDate: string;
  coverImageUrl: string;
  format: string;
  storageLocation: string;
  purchaseDate: string;
  readingStatus: string;
  reviewMemo: string;
  managementMemo: string;
  isFavorite: boolean;
  tags: string;
};

export const emptyBookForm: BookFormValues = {
  isbn: "",
  title: "",
  subtitle: "",
  authors: "",
  publisher: "",
  publishedDate: "",
  coverImageUrl: "",
  format: "PHYSICAL",
  storageLocation: "",
  purchaseDate: "",
  readingStatus: "UNREAD",
  reviewMemo: "",
  managementMemo: "",
  isFavorite: false,
  tags: "",
};

type FieldErrors = Record<string, string>;

export function BookForm({
  mode,
  bookId,
  initialValues,
  tagSuggestions = [],
  submitLabel,
}: {
  mode: "create" | "edit";
  bookId?: string;
  initialValues: BookFormValues;
  tagSuggestions?: string[];
  submitLabel?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<BookFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<{ id: string; title: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof BookFormValues>(key: K, value: BookFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  // クライアント側の最低限の検証（書名必須）。詳細はサーバ側Zodでも検証する。
  function validateClient(): boolean {
    const next: FieldErrors = {};
    if (values.title.trim() === "") next.title = "書名は必須です。";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGeneralError(null);
    setDuplicate(null);
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...values,
        tags: values.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const url = mode === "create" ? "/api/books" : `/api/books/${bookId}`;
      const method = mode === "create" ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 201 || res.ok) {
        const data = await res.json();
        router.push(`/books/${data.book.id}`);
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));

      // 重複（仕様5.3）：既存書籍への導線を表示する。
      if (res.status === 409 && data.existing) {
        setDuplicate(data.existing);
        setGeneralError(data.message ?? "このISBNの書籍はすでに登録されています。");
        return;
      }
      if (data.errors) setErrors(data.errors);
      setGeneralError(data.message ?? "登録に失敗しました。入力内容を確認してください。");
    } catch {
      setGeneralError("通信エラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {generalError && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <p>{generalError}</p>
          {duplicate && (
            <p className="mt-1">
              <Link href={`/books/${duplicate.id}`} className="font-medium underline">
                登録済みの「{duplicate.title}」を開く
              </Link>
            </p>
          )}
        </div>
      )}

      <fieldset className="card space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold text-shelf">書誌情報</legend>

        <Field label="書名" htmlFor="title" required error={errors.title}>
          <input
            id="title"
            className="field-input"
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            aria-invalid={!!errors.title}
            aria-required
          />
        </Field>

        <Field label="副題" htmlFor="subtitle">
          <input
            id="subtitle"
            className="field-input"
            value={values.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
          />
        </Field>

        <Field label="著者" htmlFor="authors">
          <input
            id="authors"
            className="field-input"
            value={values.authors}
            onChange={(e) => set("authors", e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="出版社" htmlFor="publisher">
            <input
              id="publisher"
              className="field-input"
              value={values.publisher}
              onChange={(e) => set("publisher", e.target.value)}
            />
          </Field>
          <Field label="出版日" htmlFor="publishedDate" hint="例: 2020, 2020-03, 2020-03-15">
            <input
              id="publishedDate"
              className="field-input"
              value={values.publishedDate}
              onChange={(e) => set("publishedDate", e.target.value)}
            />
          </Field>
        </div>

        <Field label="ISBN" htmlFor="isbn" error={errors.isbn} hint="10桁/13桁・ハイフン可。空欄でも登録できます。">
          <input
            id="isbn"
            className="field-input"
            value={values.isbn}
            onChange={(e) => set("isbn", e.target.value)}
            aria-invalid={!!errors.isbn}
          />
        </Field>

        <Field label="書影URL" htmlFor="coverImageUrl" error={errors.coverImageUrl} hint="https:// で始まる画像URL">
          <input
            id="coverImageUrl"
            type="url"
            className="field-input"
            value={values.coverImageUrl}
            onChange={(e) => set("coverImageUrl", e.target.value)}
            aria-invalid={!!errors.coverImageUrl}
          />
        </Field>
      </fieldset>

      <fieldset className="card space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold text-shelf">所有情報</legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="所有形態" htmlFor="format" required error={errors.format}>
            <select
              id="format"
              className="field-input"
              value={values.format}
              onChange={(e) => set("format", e.target.value)}
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {FORMAT_LABELS[f]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="保管場所" htmlFor="storageLocation" hint="本棚、実家、Kindle など">
            <input
              id="storageLocation"
              className="field-input"
              value={values.storageLocation}
              onChange={(e) => set("storageLocation", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="購入日" htmlFor="purchaseDate" error={errors.purchaseDate}>
            <input
              id="purchaseDate"
              type="date"
              className="field-input"
              value={values.purchaseDate}
              onChange={(e) => set("purchaseDate", e.target.value)}
              aria-invalid={!!errors.purchaseDate}
            />
          </Field>

          <Field label="お気に入り" htmlFor="isFavorite">
            <label className="inline-flex min-h-11 items-center gap-2">
              <input
                id="isFavorite"
                type="checkbox"
                className="h-5 w-5 rounded border-shelf/40"
                checked={values.isFavorite}
                onChange={(e) => set("isFavorite", e.target.checked)}
              />
              <span className="text-sm">お気に入りに追加</span>
            </label>
          </Field>
        </div>

        <Field label="タグ" htmlFor="tags" hint="カンマ区切りで複数指定できます（例: 小説, 文学, 村上春樹）">
          <input
            id="tags"
            className="field-input"
            value={values.tags}
            onChange={(e) => set("tags", e.target.value)}
            list="tag-suggestions"
          />
          <datalist id="tag-suggestions">
            {tagSuggestions.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
      </fieldset>

      <fieldset className="card space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold text-shelf">読書情報</legend>

        <Field label="読書状態" htmlFor="readingStatus" required>
          <select
            id="readingStatus"
            className="field-input"
            value={values.readingStatus}
            onChange={(e) => set("readingStatus", e.target.value)}
          >
            {READING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {READING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="感想メモ" htmlFor="reviewMemo" hint="本の内容に関する感想">
          <textarea
            id="reviewMemo"
            rows={4}
            className="field-input"
            value={values.reviewMemo}
            onChange={(e) => set("reviewMemo", e.target.value)}
          />
        </Field>

        <Field label="管理メモ" htmlFor="managementMemo" hint="所有・保管などのメモ">
          <textarea
            id="managementMemo"
            rows={3}
            className="field-input"
            value={values.managementMemo}
            onChange={(e) => set("managementMemo", e.target.value)}
          />
        </Field>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "保存中…" : (submitLabel ?? (mode === "create" ? "登録する" : "保存する"))}
        </button>
        <Link
          href={mode === "edit" && bookId ? `/books/${bookId}` : "/books"}
          className="btn-secondary"
        >
          キャンセル
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {required && <span className="ml-1 text-red-700" aria-hidden> *</span>}
        {required && <span className="sr-only">（必須）</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
