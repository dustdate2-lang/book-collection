import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { bookInputSchema } from "@/lib/validation";
import { formatZodErrors } from "@/lib/api-helpers";
import {
  checkIsbnAvailability,
  getBookById,
  softDeleteBook,
  updateBook,
} from "@/lib/books";

type Params = { params: Promise<{ id: string }> };

// GET /api/books/[id]
export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const book = await getBookById(id);
  if (!book) {
    return NextResponse.json({ message: "書籍が見つかりません。" }, { status: 404 });
  }
  return NextResponse.json({ book });
}

// PUT /api/books/[id] : 編集（仕様6.5）。
export async function PUT(request: Request, { params }: Params) {
  const { id } = await params;

  const existing = await getBookById(id);
  if (!existing) {
    return NextResponse.json({ message: "書籍が見つかりません。" }, { status: 404 });
  }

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

  // ISBN変更時は重複確認。自分自身は除外（仕様6.5）。
  if (input.isbn) {
    const availability = await checkIsbnAvailability(input.isbn, id);
    if (availability.state === "duplicate") {
      return NextResponse.json(
        { message: "このISBNの書籍はすでに登録されています。", existing: availability.book },
        { status: 409 },
      );
    }
    if (availability.state === "deleted") {
      return NextResponse.json(
        { message: "このISBNの書籍は削除済みデータとして存在します。" },
        { status: 409 },
      );
    }
  }

  const book = await updateBook(id, input);
  return NextResponse.json({ book });
}

// DELETE /api/books/[id] : 論理削除（仕様6.6）。
export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const existing = await getBookById(id);
  if (!existing) {
    return NextResponse.json({ message: "書籍が見つかりません。" }, { status: 404 });
  }
  try {
    await softDeleteBook(id);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ message: "書籍が見つかりません。" }, { status: 404 });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
