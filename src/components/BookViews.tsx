"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BookDTO } from "@/lib/books";
import { CoverImage } from "./CoverImage";
import { FavoriteMark, FormatBadge, ReadingStatusBadge } from "./Badges";

type ViewMode = "grid" | "list";
const STORAGE_KEY = "book-view-mode";

// グリッド/リスト表示の切り替え。選択はブラウザ(localStorage)に保存し次回も維持する（仕様6.2）。
export function BookViews({ books }: { books: BookDTO[] }) {
  const [mode, setMode] = useState<ViewMode>("grid");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "grid" || saved === "list") setMode(saved);
    setHydrated(true);
  }, []);

  function choose(next: ViewMode) {
    setMode(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="inline-flex rounded-md border border-shelf/30" role="group" aria-label="表示方式">
          <button
            type="button"
            onClick={() => choose("grid")}
            aria-pressed={mode === "grid"}
            className={`min-h-11 px-4 text-sm ${mode === "grid" ? "bg-shelf text-paper" : "bg-white text-ink"}`}
          >
            グリッド
          </button>
          <button
            type="button"
            onClick={() => choose("list")}
            aria-pressed={mode === "list"}
            className={`min-h-11 px-4 text-sm ${mode === "list" ? "bg-shelf text-paper" : "bg-white text-ink"}`}
          >
            リスト
          </button>
        </div>
      </div>

      {/* hydration前はグリッドで暫定表示 */}
      {!hydrated || mode === "grid" ? <GridView books={books} /> : <ListView books={books} />}
    </div>
  );
}

function GridView({ books }: { books: BookDTO[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {books.map((book) => (
        <li key={book.id} className="card overflow-hidden">
          <Link
            href={`/books/${book.id}`}
            className="block focus:outline-none focus:ring-2 focus:ring-shelf/40"
          >
            <div className="aspect-[3/4] w-full bg-paper">
              <CoverImage src={book.coverImageUrl} title={book.title} />
            </div>
            <div className="space-y-1 p-2">
              <p className="line-clamp-2 text-sm font-medium" title={book.title}>
                <FavoriteMark isFavorite={book.isFavorite} /> {book.title}
              </p>
              {book.authors && <p className="line-clamp-1 text-xs text-muted">{book.authors}</p>}
              <div className="flex flex-wrap gap-1">
                <ReadingStatusBadge status={book.readingStatus} />
                <FormatBadge format={book.format} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ListView({ books }: { books: BookDTO[] }) {
  return (
    <ul className="divide-y divide-shelf/15 overflow-hidden rounded-lg border border-shelf/15 bg-white">
      {books.map((book) => (
        <li key={book.id}>
          <Link
            href={`/books/${book.id}`}
            className="flex gap-3 p-3 hover:bg-paper focus:outline-none focus:ring-2 focus:ring-shelf/40"
          >
            <div className="h-24 w-16 flex-shrink-0 overflow-hidden rounded bg-paper">
              <CoverImage src={book.coverImageUrl} title={book.title} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-medium" title={book.title}>
                <FavoriteMark isFavorite={book.isFavorite} /> {book.title}
              </p>
              {book.authors && <p className="text-sm text-muted">{book.authors}</p>}
              <p className="text-sm text-muted">
                {book.publisher && <span>{book.publisher}</span>}
                {book.isbn && <span className="ml-2">ISBN: {book.isbn}</span>}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <ReadingStatusBadge status={book.readingStatus} />
                <FormatBadge format={book.format} />
                <span className="text-xs text-muted">
                  更新: {new Date(book.updatedAt).toLocaleDateString("ja-JP")}
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
