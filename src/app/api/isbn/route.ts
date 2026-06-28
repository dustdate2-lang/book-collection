import { NextResponse } from "next/server";
import { normalizeIsbn } from "@/lib/isbn";
import { checkIsbnAvailability } from "@/lib/books";
import { fetchBookFromOpenBd } from "@/lib/openbd";

// POST /api/isbn  : ISBNを検証・正規化し、重複確認のうえOpenBDから書誌情報を取得する。
// レスポンスのstatusで呼び出し側が分岐する。
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "invalid", message: "リクエストが不正です。" }, { status: 400 });
  }

  const isbnRaw = (body as { isbn?: unknown })?.isbn;
  if (typeof isbnRaw !== "string") {
    return NextResponse.json(
      { status: "invalid", message: "ISBNを入力してください。" },
      { status: 400 },
    );
  }

  // 形式検証 + 正規化（仕様8章）
  const normResult = normalizeIsbn(isbnRaw);
  if (!normResult.ok) {
    return NextResponse.json({ status: "invalid", message: normResult.error }, { status: 400 });
  }
  const normalized = normResult.normalized;

  // 重複確認（仕様5.3 / 6.4.1）
  const availability = await checkIsbnAvailability(normalized);
  if (availability.state === "duplicate") {
    return NextResponse.json({
      status: "duplicate",
      normalizedIsbn: normalized,
      existing: availability.book,
      message: "このISBNの書籍はすでに登録されています。",
    });
  }
  if (availability.state === "deleted") {
    return NextResponse.json({
      status: "deleted",
      normalizedIsbn: normalized,
      message: "このISBNの書籍は削除済みデータとして存在します。",
    });
  }

  // OpenBD取得（失敗しても手入力へ移行できるようstatusで返す・仕様6.4.2 / 11.3）
  const result = await fetchBookFromOpenBd(normalized);
  if (result.status === "found") {
    return NextResponse.json({
      status: "found",
      normalizedIsbn: normalized,
      book: { ...result.book, isbn: normalized },
    });
  }
  if (result.status === "not_found") {
    return NextResponse.json({
      status: "not_found",
      normalizedIsbn: normalized,
      message: "書籍情報を取得できませんでした。ISBNを確認するか、手入力で登録してください。",
    });
  }
  return NextResponse.json({
    status: "error",
    normalizedIsbn: normalized,
    message: "書誌情報の取得中にエラーが発生しました。時間をおくか、手入力で登録してください。",
  });
}
