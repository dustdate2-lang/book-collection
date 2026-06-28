import { z } from "zod";
import { FORMATS, READING_STATUSES } from "./constants";
import { normalizeIsbn } from "./isbn";

// 入力検証スキーマ（仕様10章）。クライアント・サーバ両方で使用する。

// 空文字や空白のみは未入力扱いにして undefined へ寄せる前処理。
const emptyToUndefined = (v: unknown) => {
  if (typeof v !== "string") return v;
  const t = v.trim();
  return t === "" ? undefined : t;
};

const trimmedString = z.preprocess(emptyToUndefined, z.string().optional());

// 書影URL：入力された場合のみURL形式を検証（仕様10.4）。安全のためhttp/httpsのみ許可。
const coverImageUrlSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .url("書影URLの形式が正しくありません。")
    .refine((u) => /^https?:\/\//i.test(u), "書影URLはhttp(s)で始まる必要があります。")
    .optional(),
);

// 日付（YYYY-MM-DD）。不正な日付は受け付けない（仕様10.6）。
const optionalDateSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "日付の形式が正しくありません。")
    .optional(),
);

// ISBN：任意。入力された場合のみ検証し、正規化値へ変換する（仕様10.3）。
const isbnSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (val === undefined) return undefined;
      const result = normalizeIsbn(val);
      if (!result.ok) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: result.error });
        return z.NEVER;
      }
      return result.normalized;
    }),
);

// タグ：文字列配列。空文字タグは不可（仕様7.4）。重複は除去。
const tagsSchema = z.preprocess(
  (v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === "string") {
      return v
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "");
    }
    return [];
  },
  z
    .array(z.string().trim().min(1, "タグ名は空にできません。").max(50, "タグ名が長すぎます。"))
    .transform((arr) => Array.from(new Set(arr))),
);

// 書籍の作成・編集で共通利用する入力スキーマ。
export const bookInputSchema = z.object({
  isbn: isbnSchema,
  title: z
    .string({ required_error: "書名は必須です。" })
    .transform((v) => v.trim())
    .pipe(z.string().min(1, "書名は必須です。")),
  subtitle: trimmedString,
  authors: trimmedString,
  publisher: trimmedString,
  publishedDate: trimmedString, // 精度に幅があるため元文字列で保存（仕様21.2）
  coverImageUrl: coverImageUrlSchema,
  format: z.enum(FORMATS, { required_error: "所有形態を選択してください。" }),
  storageLocation: trimmedString,
  purchaseDate: optionalDateSchema,
  readingStatus: z.enum(READING_STATUSES).default("UNREAD"),
  reviewMemo: trimmedString,
  managementMemo: trimmedString,
  isFavorite: z.coerce.boolean().default(false),
  tags: tagsSchema.default([]),
});

export type BookInput = z.infer<typeof bookInputSchema>;

// ISBN検索の入力。
export const isbnLookupSchema = z.object({
  isbn: z.string().min(1, "ISBNを入力してください。"),
});
