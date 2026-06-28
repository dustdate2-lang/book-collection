"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FORMATS,
  FORMAT_LABELS,
  READING_STATUSES,
  READING_STATUS_LABELS,
  SORT_LABELS,
  SORT_OPTIONS,
} from "@/lib/constants";

// 検索・絞り込み・並び替えのUI。変更内容をURLクエリへ反映する（仕様6.10）。
// フィルターやキーワードを変えたらページ番号は1に戻す。
export function BookFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get("q") ?? "");

  // 戻る/進むでURLが変わったら入力欄も同期する。
  useEffect(() => {
    setKeyword(searchParams.get("q") ?? "");
  }, [searchParams]);

  function updateParam(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    // 絞り込み変更時はページを先頭へ。
    if (!("page" in updates)) params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/books?${qs}` : "/books");
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam({ q: keyword.trim() || null });
  }

  const readingStatus = searchParams.get("readingStatus") ?? "";
  const format = searchParams.get("format") ?? "";
  const favorite = searchParams.get("favorite") === "true";
  const sort = searchParams.get("sort") ?? "created-desc";

  return (
    <div className="card space-y-4 p-4">
      <form onSubmit={onSearchSubmit} className="flex gap-2" role="search">
        <label htmlFor="keyword" className="sr-only">
          キーワード検索
        </label>
        <input
          id="keyword"
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="書名・著者・ISBN・メモ・タグで検索"
          className="field-input"
        />
        <button type="submit" className="btn-primary whitespace-nowrap">
          検索
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-status" className="field-label">
            読書状態
          </label>
          <select
            id="filter-status"
            className="field-input"
            value={readingStatus}
            onChange={(e) => updateParam({ readingStatus: e.target.value || null })}
          >
            <option value="">すべて</option>
            {READING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {READING_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-format" className="field-label">
            所有形態
          </label>
          <select
            id="filter-format"
            className="field-input"
            value={format}
            onChange={(e) => updateParam({ format: e.target.value || null })}
          >
            <option value="">すべて</option>
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {FORMAT_LABELS[f]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="field-label">
            並び替え
          </label>
          <select
            id="filter-sort"
            className="field-input"
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {SORT_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label className="inline-flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              className="h-5 w-5 rounded border-shelf/40"
              checked={favorite}
              onChange={(e) => updateParam({ favorite: e.target.checked ? "true" : null })}
            />
            <span className="text-sm">お気に入りのみ</span>
          </label>
        </div>
      </div>
    </div>
  );
}
