# 蔵書管理サイト（MVP）

所有する紙書籍・電子書籍を登録し、PC・スマートフォンから閲覧・検索・編集できる蔵書管理 Web サイトです。書籍の所有情報に加えて、読書状態と感想メモを管理できます。

> [!WARNING]
> **本サイトは開発用プロトタイプです。認証機能がないため、公開環境には非公開情報（個人を特定できる情報や公開したくない感想メモなど）を登録しないでください。**
> URL を知っている第三者がデータを閲覧・変更できる可能性があります。動作確認用のサンプルデータを中心に使用してください。

## 主な機能

- ダッシュボード（蔵書数の概要・最近登録した書籍）
- ISBN からの書誌情報取得登録（OpenBD 連携）／手入力登録
- ISBN のない書籍の登録、同一 ISBN の重複登録防止
- 蔵書一覧（グリッド／リスト表示切替、表示方式はブラウザに保存）
- キーワード検索・読書状態／所有形態／お気に入りでの絞り込み・並び替え
- 検索・絞り込み・並び替え・ページの URL クエリ反映（戻る/進む・ブックマーク対応）
- 蔵書詳細の閲覧、編集、確認付きの論理削除
- レスポンシブ対応（PC・スマートフォン）

## 技術構成

| 分類 | 採用技術 |
| --- | --- |
| フレームワーク | Next.js（App Router） |
| 言語 | TypeScript |
| スタイル | Tailwind CSS |
| データベース | SQLite（開発デフォルト。PostgreSQL へ移行可能） |
| ORM | Prisma |
| 入力検証 | Zod |
| 書誌情報 API | OpenBD |
| 単体・結合テスト | Vitest |
| E2E テスト | Playwright |

> データベースは再現容易性とシークレット不要を優先し、初期は **SQLite** を採用しています。PostgreSQL（Supabase など）へ移行する場合は `prisma/schema.prisma` の `datasource` の `provider` と `.env` の `DATABASE_URL` を変更してください。

## セットアップ手順

前提: Node.js 20 以上。

```bash
# 1. 依存関係のインストール
npm install

# 2. 環境変数の準備（.env.example をコピー）
cp .env.example .env

# 3. データベースの作成（マイグレーション適用）
npm run prisma:migrate

# 4. サンプルデータの投入（任意）
npm run db:seed

# 5. 開発サーバーの起動
npm run dev
```

起動後、ブラウザで http://localhost:3000 を開きます。

## 利用可能なスクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド（Prisma クライアント生成を含む） |
| `npm run start` | 本番サーバー起動 |
| `npm run lint` | ESLint |
| `npm run typecheck` | 型チェック（`tsc --noEmit`） |
| `npm run test` | 単体・結合テスト（Vitest） |
| `npm run test:e2e` | E2E テスト（Playwright。`npx playwright install` が別途必要） |
| `npm run prisma:migrate` | マイグレーション作成・適用 |
| `npm run prisma:reset` | DB リセット＋シード再投入 |
| `npm run db:seed` | サンプルデータ投入 |

## 環境変数

`.env.example` を参照してください。実際の値を記載した `.env` は **コミットしないでください**（`.gitignore` 済み）。

| 変数名 | 説明 |
| --- | --- |
| `DATABASE_URL` | データベース接続文字列（SQLite のデフォルトは `file:./dev.db`） |
| `OPENBD_API_BASE_URL` | OpenBD API のベース URL（通常変更不要・API キー不要） |

## ディレクトリ構成

```
src/
  app/                 # 画面・API ルート（App Router）
    page.tsx           # ダッシュボード (/)
    books/             # 一覧・登録・詳細・編集
    api/               # books / isbn の REST API（将来の外部利用も想定）
  components/          # UI コンポーネント
  lib/                 # ドメインロジック（ISBN・検証・データアクセス・OpenBD）
prisma/
  schema.prisma        # DB スキーマ
  seed.ts              # サンプルデータ生成
tests/
  unit/                # Vitest 単体テスト
  e2e/                 # Playwright E2E テスト
```

## デプロイについて（Vercel 等）

認証を実装せずに公開環境へデプロイする場合、上記の警告のとおり**非公開情報を登録しない運用**を厳守してください。アプリ画面の上部にも同趣旨の警告を常時表示しています。

SQLite はサーバーレス環境ではファイル永続化に制約があります。Vercel 等へ本格的にデプロイする場合は PostgreSQL（Supabase など）への移行を推奨します。

## セキュリティ・公開上の注意

- `.env`・実データベースファイル・接続文字列・API キー・実ユーザーの蔵書データはリポジトリに含めません。
- 入力値はクライアント・サーバー双方で検証します（Zod）。
- メモ等のユーザー入力は HTML として実行せずテキスト表示します（XSS 対策）。
- 秘密情報を誤ってコミットした場合は、ファイル削除だけでなく該当情報の失効・再発行と Git 履歴からの除去を行ってください。

## 今後の予定（MVP 対象外）

認証、CSV インポート／エクスポート、星評価、読書統計、バーコード読み取り、外部サービス連携 など。認証導入後に本番運用へ移行する想定です。

## ライセンス

[MIT License](./LICENSE)
