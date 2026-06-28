import { describe, expect, it } from "vitest";
import {
  cleanIsbnInput,
  convertIsbn10To13,
  isValidIsbn10,
  isValidIsbn13,
  normalizeIsbn,
} from "@/lib/isbn";

describe("cleanIsbnInput", () => {
  it("ハイフン・空白・全角空白を除去し大文字化する", () => {
    expect(cleanIsbnInput(" 978-4-10-100154-8 ")).toBe("9784101001548");
    expect(cleanIsbnInput("4-10-100154-x")).toBe("410100154X");
  });
});

describe("isValidIsbn10", () => {
  it("正しいISBN-10を受理する", () => {
    expect(isValidIsbn10("4101001545")).toBe(true);
    expect(isValidIsbn10("0306406152")).toBe(true);
  });
  it("チェックディジット不正を拒否する", () => {
    expect(isValidIsbn10("4101001546")).toBe(false);
    expect(isValidIsbn10("123456789")).toBe(false);
  });
});

describe("isValidIsbn13", () => {
  it("正しいISBN-13を受理する", () => {
    expect(isValidIsbn13("9784101001548")).toBe(true);
    expect(isValidIsbn13("9780306406157")).toBe(true);
  });
  it("チェックディジット不正を拒否する", () => {
    expect(isValidIsbn13("9784101001549")).toBe(false);
  });
});

describe("convertIsbn10To13", () => {
  it("ISBN-10をISBN-13へ変換する", () => {
    expect(convertIsbn10To13("4101001545")).toBe("9784101001548");
    expect(convertIsbn10To13("0306406152")).toBe("9780306406157");
  });
  it("不正なISBN-10はnullを返す", () => {
    expect(convertIsbn10To13("4101001546")).toBeNull();
  });
});

describe("normalizeIsbn", () => {
  it("ISBN-13はそのまま正規化する", () => {
    expect(normalizeIsbn("978-4-10-100154-8")).toEqual({
      ok: true,
      normalized: "9784101001548",
    });
  });
  it("ISBN-10はISBN-13へ変換して正規化する", () => {
    expect(normalizeIsbn("4-10-100154-5")).toEqual({
      ok: true,
      normalized: "9784101001548",
    });
  });
  it("空入力はエラー", () => {
    expect(normalizeIsbn("   ").ok).toBe(false);
  });
  it("桁数不正はエラー", () => {
    expect(normalizeIsbn("12345").ok).toBe(false);
  });
  it("チェックディジット不正はエラー", () => {
    expect(normalizeIsbn("9784101001549").ok).toBe(false);
  });
});
