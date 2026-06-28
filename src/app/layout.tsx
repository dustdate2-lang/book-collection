import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "蔵書管理サイト",
  description: "所有する紙書籍・電子書籍を登録し、閲覧・検索・編集できる蔵書管理サイト（開発用プロトタイプ）。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen">
        {/* 認証なしの開発用プロトタイプである旨を明示（仕様13.5） */}
        <div
          role="alert"
          className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900"
        >
          本サイトは開発用プロトタイプです。認証機能がないため、公開環境には非公開情報を登録しないでください。
        </div>

        <header className="border-b border-shelf/20 bg-paper">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-shelf">
              蔵書管理サイト
            </Link>
            <nav className="flex items-center gap-2" aria-label="メインナビゲーション">
              <Link href="/books" className="btn-secondary">
                蔵書一覧
              </Link>
              <Link href="/books/new" className="btn-primary">
                新規登録
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

        <footer className="mt-8 border-t border-shelf/20 py-6 text-center text-xs text-muted">
          蔵書管理サイト MVP — 開発用プロトタイプ（認証なし）
        </footer>
      </body>
    </html>
  );
}
