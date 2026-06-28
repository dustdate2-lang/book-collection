import { NextResponse } from "next/server";
import { bookInputSchema } from "@/lib/validation";
import { formatZodErrors } from "@/lib/api-helpers";
import { checkIsbnAvailability, createBook, listBooks } from "@/lib/books";
import { parseListQuery } from "@/lib/query";

// GET /api/books : 一覧取得（将来の外部API利用を意識した読み取りエンドポイント）。
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const params = Object.fromEntries(searchParams.entries());
  const query = parseListQuery(params);
  const result = await listBooks(query);
  return NextResponse.json(result);
}

// POST /api/books : 新規登録（手入力・ISBN登録の確定の両方で使用）。
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "リクエストが不正です。" }, { status: 400 });
  }

  const parsed = bookInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "入力内容を確認してください。", errors: formatZodErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // ISBNがある場合は重複確認（仕様5.3）。
  if (input.isbn) {
    const availability = await checkIsbnAvailability(input.isbn);
    if (availability.state === "duplicate") {
      return NextResponse.json(
        {
          message: "このISBNの書籍はすでに登録されています。",
          existing: availability.book,
        },
        { status: 409 },
      );
    }
    if (availability.state === "deleted") {
      return NextResponse.json(
        { message: "このISBNの書籍は削除済みデータとして存在します。復元機能は未対応です。" },
        { status: 409 },
      );
    }
  }

  const book = await createBook(input);
  return NextResponse.json({ book }, { status: 201 });
}
