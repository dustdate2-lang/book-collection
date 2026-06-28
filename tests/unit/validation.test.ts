import { describe, expect, it } from "vitest";
import { bookInputSchema } from "@/lib/validation";

const base = { title: "テスト書籍", format: "PHYSICAL" as const };

describe("bookInputSchema", () => {
  it("書名と所有形態があれば成功する", () => {
    const result = bookInputSchema.safeParse(base);
    expect(result.success).toBe(true);
  });

  it("書名が空白のみなら失敗する", () => {
    const result = bookInputSchema.safeParse({ ...base, title: "   " });
    expect(result.success).toBe(false);
  });

  it("書名前後の空白は除去される", () => {
    const result = bookInputSchema.safeParse({ ...base, title: "  銀河鉄道の夜  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.title).toBe("銀河鉄道の夜");
  });

  it("ISBNは正規化される（ISBN-10→13）", () => {
    const result = bookInputSchema.safeParse({ ...base, isbn: "4-10-100154-5" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.isbn).toBe("9784101001548");
  });

  it("不正なISBNは失敗する", () => {
    const result = bookInputSchema.safeParse({ ...base, isbn: "9784101001549" });
    expect(result.success).toBe(false);
  });

  it("空ISBNはundefinedになる（任意項目）", () => {
    const result = bookInputSchema.safeParse({ ...base, isbn: "" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.isbn).toBeUndefined();
  });

  it("不正な書影URLは失敗する", () => {
    const result = bookInputSchema.safeParse({ ...base, coverImageUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("httpsの書影URLは成功する", () => {
    const result = bookInputSchema.safeParse({
      ...base,
      coverImageUrl: "https://example.com/cover.jpg",
    });
    expect(result.success).toBe(true);
  });

  it("タグはカンマ区切り文字列から配列へ変換され重複が除去される", () => {
    const result = bookInputSchema.safeParse({ ...base, tags: "小説, 文学, 小説" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.tags).toEqual(["小説", "文学"]);
  });

  it("不正な所有形態は失敗する", () => {
    const result = bookInputSchema.safeParse({ ...base, format: "AUDIO" });
    expect(result.success).toBe(false);
  });

  it("readingStatus未指定はUNREADになる", () => {
    const result = bookInputSchema.safeParse(base);
    if (result.success) expect(result.data.readingStatus).toBe("UNREAD");
  });
});
