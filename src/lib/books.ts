import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import {
  DEFAULT_SORT,
  PAGE_SIZE,
  type Format,
  type ReadingStatus,
  type SortOption,
} from "./constants";
import type { BookInput } from "./validation";

// 書籍の表示用シリアライズ型。日時はISO文字列、タグは文字列配列に整形する。
export type BookDTO = {
  id: string;
  isbn: string | null;
  title: string;
  subtitle: string | null;
  authors: string | null;
  publisher: string | null;
  publishedDate: string | null;
  coverImageUrl: string | null;
  format: Format;
  storageLocation: string | null;
  purchaseDate: string | null;
  readingStatus: ReadingStatus;
  reviewMemo: string | null;
  managementMemo: string | null;
  isFavorite: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

type BookWithTags = Prisma.BookGetPayload<{
  include: { bookTags: { include: { tag: true } } };
}>;

function toDTO(book: BookWithTags): BookDTO {
  return {
    id: book.id,
    isbn: book.isbn,
    title: book.title,
    subtitle: book.subtitle,
    authors: book.authors,
    publisher: book.publisher,
    publishedDate: book.publishedDate,
    coverImageUrl: book.coverImageUrl,
    format: book.format as Format,
    storageLocation: book.storageLocation,
    purchaseDate: book.purchaseDate ? book.purchaseDate.toISOString() : null,
    readingStatus: book.readingStatus as ReadingStatus,
    reviewMemo: book.reviewMemo,
    managementMemo: book.managementMemo,
    isFavorite: book.isFavorite,
    tags: book.bookTags.map((bt) => bt.tag.name).sort((a, b) => a.localeCompare(b, "ja")),
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  };
}

const includeTags = { bookTags: { include: { tag: true } } } as const;

// ------------------------------------------------------------------
// 検索・一覧
// ------------------------------------------------------------------

export type ListQuery = {
  q?: string;
  readingStatus?: ReadingStatus;
  format?: Format;
  favorite?: boolean;
  sort?: SortOption;
  page?: number;
};

export type ListResult = {
  books: BookDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function buildWhere(query: ListQuery): Prisma.BookWhereInput {
  const and: Prisma.BookWhereInput[] = [{ deletedAt: null }];

  if (query.readingStatus) and.push({ readingStatus: query.readingStatus });
  if (query.format) and.push({ format: query.format });
  if (query.favorite) and.push({ isFavorite: true });

  // キーワード検索（仕様6.7）：空白区切りの各語をAND、各語は対象フィールドのOR。
  if (query.q) {
    const terms = query.q.trim().split(/\s+/).filter(Boolean);
    for (const term of terms) {
      and.push({
        OR: [
          { title: { contains: term } },
          { subtitle: { contains: term } },
          { authors: { contains: term } },
          { isbn: { contains: term } },
          { publisher: { contains: term } },
          { reviewMemo: { contains: term } },
          { managementMemo: { contains: term } },
          { bookTags: { some: { tag: { name: { contains: term } } } } },
        ],
      });
    }
  }

  return { AND: and };
}

function buildOrderBy(sort: SortOption): Prisma.BookOrderByWithRelationInput[] {
  switch (sort) {
    case "created-asc":
      return [{ createdAt: "asc" }];
    case "updated-desc":
      return [{ updatedAt: "desc" }];
    case "title-asc":
      return [{ title: "asc" }];
    case "authors-asc":
      return [{ authors: "asc" }];
    case "published-desc":
      return [{ publishedDate: "desc" }];
    case "created-desc":
    default:
      return [{ createdAt: "desc" }];
  }
}

export async function listBooks(query: ListQuery): Promise<ListResult> {
  const where = buildWhere(query);
  const sort = query.sort ?? DEFAULT_SORT;
  const page = Math.max(1, query.page ?? 1);

  const [total, rows] = await Promise.all([
    prisma.book.count({ where }),
    prisma.book.findMany({
      where,
      orderBy: buildOrderBy(sort),
      include: includeTags,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return {
    books: rows.map(toDTO),
    total,
    page: Math.min(page, totalPages),
    pageSize: PAGE_SIZE,
    totalPages,
  };
}

// ------------------------------------------------------------------
// 取得
// ------------------------------------------------------------------

export async function getBookById(id: string): Promise<BookDTO | null> {
  const book = await prisma.book.findFirst({
    where: { id, deletedAt: null },
    include: includeTags,
  });
  return book ? toDTO(book) : null;
}

// ------------------------------------------------------------------
// ISBN一意性チェック（仕様5.3 / 8.4）
// ------------------------------------------------------------------

export type IsbnCheck =
  | { state: "available" }
  | { state: "duplicate"; book: { id: string; title: string } }
  | { state: "deleted" };

/**
 * 正規化済みISBNの登録可否を判定する。
 * - 有効書籍に同一ISBNあり → duplicate（既存への導線用にid/titleを返す）
 * - 論理削除済みのみ存在 → deleted
 * - excludeId は編集時に自分自身を除外するため
 */
export async function checkIsbnAvailability(
  normalizedIsbn: string,
  excludeId?: string,
): Promise<IsbnCheck> {
  const active = await prisma.book.findFirst({
    where: {
      isbn: normalizedIsbn,
      deletedAt: null,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true, title: true },
  });
  if (active) return { state: "duplicate", book: active };

  const deleted = await prisma.book.findFirst({
    where: { isbn: normalizedIsbn, deletedAt: { not: null } },
    select: { id: true },
  });
  if (deleted) return { state: "deleted" };

  return { state: "available" };
}

// ------------------------------------------------------------------
// 作成・更新・削除
// ------------------------------------------------------------------

// タグ名の配列から connectOrCreate 用の入力を作る。
function tagConnectOrCreate(tags: string[]) {
  return tags.map((name) => ({
    tag: {
      connectOrCreate: { where: { name }, create: { name } },
    },
  }));
}

function toScalarData(input: BookInput) {
  return {
    isbn: input.isbn ?? null,
    title: input.title,
    subtitle: input.subtitle ?? null,
    authors: input.authors ?? null,
    publisher: input.publisher ?? null,
    publishedDate: input.publishedDate ?? null,
    coverImageUrl: input.coverImageUrl ?? null,
    format: input.format,
    storageLocation: input.storageLocation ?? null,
    purchaseDate: input.purchaseDate ? new Date(input.purchaseDate) : null,
    readingStatus: input.readingStatus,
    reviewMemo: input.reviewMemo ?? null,
    managementMemo: input.managementMemo ?? null,
    isFavorite: input.isFavorite,
  };
}

export async function createBook(input: BookInput): Promise<BookDTO> {
  const created = await prisma.book.create({
    data: {
      ...toScalarData(input),
      bookTags: { create: tagConnectOrCreate(input.tags) },
    },
    include: includeTags,
  });
  return toDTO(created);
}

export async function updateBook(id: string, input: BookInput): Promise<BookDTO> {
  // タグは一旦全削除して付け直す（MVPの単純化）。
  const updated = await prisma.$transaction(async (tx) => {
    await tx.bookTag.deleteMany({ where: { bookId: id } });
    return tx.book.update({
      where: { id },
      data: {
        ...toScalarData(input),
        bookTags: { create: tagConnectOrCreate(input.tags) },
      },
      include: includeTags,
    });
  });
  return toDTO(updated);
}

/** 論理削除（仕様6.6）。deletedAt を設定するだけで物理削除しない。 */
export async function softDeleteBook(id: string): Promise<void> {
  await prisma.book.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

// ------------------------------------------------------------------
// ダッシュボード集計（仕様6.1）
// ------------------------------------------------------------------

export type DashboardStats = {
  total: number;
  physical: number;
  ebook: number;
  unread: number;
  reading: number;
  completed: number;
  paused: number;
  recent: BookDTO[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const base: Prisma.BookWhereInput = { deletedAt: null };
  const [total, physical, ebook, unread, reading, completed, paused, recentRows] =
    await Promise.all([
      prisma.book.count({ where: base }),
      prisma.book.count({ where: { ...base, format: "PHYSICAL" } }),
      prisma.book.count({ where: { ...base, format: "EBOOK" } }),
      prisma.book.count({ where: { ...base, readingStatus: "UNREAD" } }),
      prisma.book.count({ where: { ...base, readingStatus: "READING" } }),
      prisma.book.count({ where: { ...base, readingStatus: "COMPLETED" } }),
      prisma.book.count({ where: { ...base, readingStatus: "PAUSED" } }),
      prisma.book.findMany({
        where: base,
        orderBy: { createdAt: "desc" },
        take: 6,
        include: includeTags,
      }),
    ]);

  return {
    total,
    physical,
    ebook,
    unread,
    reading,
    completed,
    paused,
    recent: recentRows.map(toDTO),
  };
}

/** タグ候補（タグ入力UIの補助・仕様21.3）。利用頻度順。 */
export async function listTagNames(): Promise<string[]> {
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { bookTags: true } } },
    orderBy: { bookTags: { _count: "desc" } },
  });
  return tags.map((t) => t.name);
}
