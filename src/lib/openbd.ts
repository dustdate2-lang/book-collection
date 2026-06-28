// OpenBD 連携（仕様11章）。
// - 取得失敗・タイムアウトでも既存機能に影響させない（呼び出し側で握る）
// - 技術的な例外をそのまま画面へ出さない

export type OpenBdBook = {
  isbn?: string;
  title?: string;
  subtitle?: string;
  authors?: string;
  publisher?: string;
  publishedDate?: string;
  coverImageUrl?: string;
};

export type OpenBdResult =
  | { status: "found"; book: OpenBdBook }
  | { status: "not_found" }
  | { status: "error" };

const API_BASE = process.env.OPENBD_API_BASE_URL ?? "https://api.openbd.jp/v1";
const TIMEOUT_MS = 8000;

/**
 * 正規化済みISBNでOpenBDへ問い合わせ、書誌情報を返す。
 * 取得できない場合やエラー時は status で区別して返し、例外は投げない。
 */
export async function fetchBookFromOpenBd(normalizedIsbn: string): Promise<OpenBdResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/get?isbn=${encodeURIComponent(normalizedIsbn)}`, {
      signal: controller.signal,
      // OpenBDのレスポンスはキャッシュしすぎないよう毎回取得
      cache: "no-store",
    });
    if (!res.ok) return { status: "error" };

    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || data.length === 0 || data[0] == null) {
      return { status: "not_found" };
    }
    const book = parseOpenBdEntry(data[0]);
    if (!book) return { status: "not_found" };
    return { status: "found", book };
  } catch {
    // タイムアウト・通信失敗など。詳細は画面に出さない。
    return { status: "error" };
  } finally {
    clearTimeout(timer);
  }
}

// OpenBDのレスポンス構造は緩いため、必要項目を安全に取り出す。
function parseOpenBdEntry(entry: unknown): OpenBdBook | null {
  if (typeof entry !== "object" || entry === null) return null;
  const e = entry as Record<string, unknown>;
  const summary = (e.summary ?? {}) as Record<string, unknown>;

  const get = (v: unknown): string | undefined => {
    if (typeof v === "string") {
      const t = v.trim();
      return t === "" ? undefined : t;
    }
    return undefined;
  };

  const title = get(summary.title);
  if (!title) return null; // 最低限タイトルがなければ「見つからない」扱い

  return {
    isbn: get(summary.isbn),
    title,
    publisher: get(summary.publisher),
    publishedDate: get(summary.pubdate),
    authors: get(summary.author),
    coverImageUrl: normalizeCover(get(summary.cover)),
  };
}

// httpsの書影のみ採用する（仕様7.1 coverImageUrl はHTTPSが基本）。
function normalizeCover(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (/^https:\/\//i.test(url)) return url;
  if (/^http:\/\//i.test(url)) return url.replace(/^http:/i, "https:");
  return undefined;
}
