// ISBNの正規化・検証・変換（仕様8章）。
// - 入力: ISBN-10 / ISBN-13、ハイフンあり/なし、前後空白あり
// - 保存: ハイフン・空白を除去し、可能ならISBN-13へ変換

/** 前後空白・ハイフン・全角空白を取り除き、英数字（末尾X）のみにする */
export function cleanIsbnInput(raw: string): string {
  return raw
    .trim()
    .replace(/[　\s]/g, "")
    .replace(/-/g, "")
    .toUpperCase();
}

/** ISBN-10 のチェックディジット検証 */
export function isValidIsbn10(value: string): boolean {
  if (!/^\d{9}[\dX]$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (10 - i) * Number(value[i]);
  }
  const check = value[9] === "X" ? 10 : Number(value[9]);
  sum += check;
  return sum % 11 === 0;
}

/** ISBN-13 のチェックディジット検証 */
export function isValidIsbn13(value: string): boolean {
  if (!/^\d{13}$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += (i % 2 === 0 ? 1 : 3) * Number(value[i]);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === Number(value[12]);
}

/** ISBN-10 → ISBN-13 へ変換（978プレフィックス + チェックディジット再計算） */
export function convertIsbn10To13(isbn10: string): string | null {
  if (!isValidIsbn10(isbn10)) return null;
  const core = "978" + isbn10.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += (i % 2 === 0 ? 1 : 3) * Number(core[i]);
  }
  const check = (10 - (sum % 10)) % 10;
  return core + String(check);
}

export type IsbnNormalizeResult =
  | { ok: true; normalized: string }
  | { ok: false; error: string };

/**
 * 入力ISBNを検証し、保存用の正規化値（可能ならISBN-13）を返す。
 * 検証に失敗した場合はエラーメッセージを返す（仕様8.3）。
 */
export function normalizeIsbn(raw: string): IsbnNormalizeResult {
  const cleaned = cleanIsbnInput(raw);
  if (cleaned === "") {
    return { ok: false, error: "ISBNが入力されていません。" };
  }
  if (cleaned.length === 13) {
    if (!/^\d{13}$/.test(cleaned)) {
      return { ok: false, error: "ISBN-13は13桁の数字で入力してください。" };
    }
    if (!isValidIsbn13(cleaned)) {
      return { ok: false, error: "ISBNのチェックディジットが正しくありません。" };
    }
    return { ok: true, normalized: cleaned };
  }
  if (cleaned.length === 10) {
    if (!/^\d{9}[\dX]$/.test(cleaned)) {
      return { ok: false, error: "ISBN-10は数字9桁＋数字またはXで入力してください。" };
    }
    if (!isValidIsbn10(cleaned)) {
      return { ok: false, error: "ISBNのチェックディジットが正しくありません。" };
    }
    const converted = convertIsbn10To13(cleaned);
    return { ok: true, normalized: converted ?? cleaned };
  }
  return { ok: false, error: "ISBNは10桁または13桁で入力してください。" };
}
