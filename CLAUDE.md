# CLAUDE.md

このリポジトリで作業する Claude Code 向けの指針。

## プロジェクト概要

蔵書管理 Web サイトの MVP（開発用プロトタイプ・**認証なし**）。Next.js (App Router) + TypeScript + Tailwind + Prisma(SQLite) + Zod + OpenBD。詳細仕様は別途「蔵書管理Webサイト MVP仕様書」に基づく。

## 重要な前提

- **認証・認可は MVP では実装しない。** ただし入力検証・XSS/SQLi 対策・秘密情報の非コミットは必須。
- **秘密情報をコードに埋め込まない。** `.env` と実データ（`*.db`）はコミットしない。`.env.example` には値ではなく項目名のみ記載する。
- 画面表示は日本語、コード上の識別子・DB 項目名は英語。
- 列挙値の内部値: 読書状態 `UNREAD/READING/COMPLETED/PAUSED`、所有形態 `PHYSICAL/EBOOK`。

## アーキテクチャ

- 読み取り（一覧・詳細・ダッシュボード）: Server Component から `src/lib/books.ts` のデータアクセス層を直接呼ぶ。
- 書き込み（登録・編集・削除）と ISBN 検索: `src/app/api/**` の Route Handler を Client Component から呼ぶ。将来の外部 API 利用を意識し、ドメインロジックは `src/lib` に集約して画面と密結合させない。
- 入力検証は `src/lib/validation.ts`（Zod）に集約し、クライアント・サーバー双方で使う。
- ISBN 処理は `src/lib/isbn.ts`、OpenBD は `src/lib/openbd.ts`（失敗時も例外を投げず status で返す）。

## 主要ディレクトリ

- `src/app` 画面と API ルート
- `src/components` UI コンポーネント
- `src/lib` ドメインロジック（constants / isbn / validation / openbd / books / query）
- `prisma` スキーマとシード

## 開発コマンド

変更後は必ず以下を実行し、結果を確認してから完了とする。

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

DB 操作: `npm run prisma:migrate`（マイグレーション）、`npm run db:seed`（サンプル投入）、`npm run prisma:reset`（リセット）。

## 実装ルール

- 実装前に既存コードを調査し、大きな変更は分割する。関係ないファイルは変更しない。
- `any` を安易に使わない。エラーを握りつぶさない。外部 API の失敗を考慮する。
- 将来の認証追加・API 共通化を妨げる密結合を避ける。
- データモデルの変更時は `prisma/schema.prisma` と `seed.ts`、関連する DTO/検証スキーマを揃える。
- SQLite は enum 非対応のため、`format`/`readingStatus` は文字列カラム＋Zod/union 型で制約している。

## 公開前チェック

- `git status` / `git ls-files` に `.env`・`*.db`・接続文字列・API キー・実データが含まれていないこと。
