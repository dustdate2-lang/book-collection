import { PrismaClient } from "@prisma/client";

// 動作確認用のサンプルデータ（仕様13.3 / 4.4）。
// 実在書籍の公開書誌情報のみを使用し、個人情報・非公開メモは含めない。
const prisma = new PrismaClient();

type SeedBook = {
  isbn?: string;
  title: string;
  subtitle?: string;
  authors?: string;
  publisher?: string;
  publishedDate?: string;
  format: "PHYSICAL" | "EBOOK";
  storageLocation?: string;
  readingStatus: "UNREAD" | "READING" | "COMPLETED" | "PAUSED";
  isFavorite?: boolean;
  reviewMemo?: string;
  tags?: string[];
};

const books: SeedBook[] = [
  {
    isbn: "9784101001548",
    title: "ノルウェイの森（上）",
    authors: "村上春樹",
    publisher: "新潮社",
    publishedDate: "2004-09",
    format: "PHYSICAL",
    storageLocation: "本棚",
    readingStatus: "COMPLETED",
    isFavorite: true,
    reviewMemo: "サンプルの感想メモ。落ち着いた雰囲気が好み。",
    tags: ["小説", "文学", "村上春樹"],
  },
  {
    isbn: "9784101001555",
    title: "ノルウェイの森（下）",
    authors: "村上春樹",
    publisher: "新潮社",
    publishedDate: "2004-09",
    format: "PHYSICAL",
    storageLocation: "本棚",
    readingStatus: "READING",
    tags: ["小説", "文学", "村上春樹"],
  },
  {
    isbn: "9784774142235",
    title: "リーダブルコード",
    subtitle: "より良いコードを書くためのシンプルで実践的なテクニック",
    authors: "Dustin Boswell, Trevor Foucher",
    publisher: "オライリージャパン",
    publishedDate: "2012-06",
    format: "PHYSICAL",
    storageLocation: "仕事机",
    readingStatus: "COMPLETED",
    isFavorite: true,
    tags: ["技術書", "プログラミング"],
  },
  {
    isbn: "9784873119045",
    title: "プログラミングTypeScript",
    authors: "Boris Cherny",
    publisher: "オライリージャパン",
    publishedDate: "2020-03",
    format: "EBOOK",
    storageLocation: "Kindle",
    readingStatus: "READING",
    tags: ["技術書", "TypeScript"],
  },
  {
    isbn: "9784798157207",
    title: "達人プログラマー",
    subtitle: "熟達に向けたあなたの旅",
    publisher: "オーム社",
    publishedDate: "2020-11",
    format: "PHYSICAL",
    readingStatus: "UNREAD",
    tags: ["技術書", "プログラミング"],
  },
  {
    isbn: "9784087474039",
    title: "こころ",
    authors: "夏目漱石",
    publisher: "集英社",
    publishedDate: "1991-02",
    format: "PHYSICAL",
    storageLocation: "実家",
    readingStatus: "COMPLETED",
    tags: ["小説", "文学", "古典"],
  },
  {
    isbn: "9784167158057",
    title: "人間失格",
    authors: "太宰治",
    publisher: "新潮社",
    publishedDate: "2006-01",
    format: "EBOOK",
    storageLocation: "Kindle",
    readingStatus: "PAUSED",
    tags: ["小説", "文学", "古典"],
  },
  {
    isbn: "9784150111014",
    title: "夏への扉",
    authors: "ロバート・A・ハインライン",
    publisher: "早川書房",
    publishedDate: "2010-01",
    format: "PHYSICAL",
    readingStatus: "UNREAD",
    isFavorite: true,
    tags: ["小説", "SF"],
  },
  {
    // ISBNなしの書籍（同人誌・自費出版など・仕様5.2）
    title: "私家版 読書ノート 2024",
    authors: "著者不明",
    format: "PHYSICAL",
    storageLocation: "書斎",
    readingStatus: "READING",
    tags: ["同人誌", "ノート"],
  },
  {
    isbn: "9784040728124",
    title: "三体",
    authors: "劉慈欣",
    publisher: "早川書房",
    publishedDate: "2019-07",
    format: "EBOOK",
    storageLocation: "Kindle",
    readingStatus: "COMPLETED",
    tags: ["小説", "SF", "中国文学"],
  },
  {
    isbn: "9784822285777",
    title: "Clean Architecture",
    subtitle: "達人に学ぶソフトウェアの構造と設計",
    authors: "Robert C. Martin",
    publisher: "KADOKAWA",
    publishedDate: "2018-07",
    format: "PHYSICAL",
    readingStatus: "UNREAD",
    tags: ["技術書", "設計"],
  },
  {
    isbn: "9784297127473",
    title: "良いコード/悪いコードで学ぶ設計入門",
    publisher: "技術評論社",
    publishedDate: "2022-04",
    format: "EBOOK",
    storageLocation: "Kindle",
    readingStatus: "READING",
    isFavorite: true,
    tags: ["技術書", "設計"],
  },
];

async function main() {
  console.log("既存のサンプルデータを削除します...");
  await prisma.bookTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.book.deleteMany();

  console.log(`${books.length} 冊のサンプル書籍を登録します...`);
  for (const b of books) {
    await prisma.book.create({
      data: {
        isbn: b.isbn ?? null,
        title: b.title,
        subtitle: b.subtitle ?? null,
        authors: b.authors ?? null,
        publisher: b.publisher ?? null,
        publishedDate: b.publishedDate ?? null,
        format: b.format,
        storageLocation: b.storageLocation ?? null,
        readingStatus: b.readingStatus,
        isFavorite: b.isFavorite ?? false,
        reviewMemo: b.reviewMemo ?? null,
        bookTags: {
          create: (b.tags ?? []).map((name) => ({
            tag: { connectOrCreate: { where: { name }, create: { name } } },
          })),
        },
      },
    });
  }
  console.log("サンプルデータの登録が完了しました。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
