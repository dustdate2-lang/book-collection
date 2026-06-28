import { expect, test } from "@playwright/test";

// 主要画面が表示でき、登録→詳細→削除の基本フローが動くことを確認する。
// 事前に `npm run db:seed` 等でDBを用意しておくこと。

test("ダッシュボードが表示される", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "ダッシュボード" })).toBeVisible();
  await expect(page.getByText("開発用プロトタイプ")).toBeVisible();
});

test("蔵書一覧で検索できる", async ({ page }) => {
  await page.goto("/books");
  await expect(page.getByRole("heading", { name: "蔵書一覧" })).toBeVisible();
  await page.getByPlaceholder("書名・著者・ISBN・メモ・タグで検索").fill("ノルウェイ");
  await page.getByRole("button", { name: "検索" }).click();
  await expect(page).toHaveURL(/q=/);
});

test("手入力で登録し、詳細を表示して削除できる", async ({ page }) => {
  const title = `E2Eテスト書籍_${Date.now()}`;

  await page.goto("/books/new/manual");
  await page.getByLabel("書名", { exact: false }).fill(title);
  await page.getByRole("button", { name: "登録する" }).click();

  await expect(page.getByRole("heading", { name: new RegExp(title) })).toBeVisible();

  await page.getByRole("button", { name: "削除" }).click();
  await page.getByRole("button", { name: "削除する" }).click();

  await expect(page).toHaveURL(/\/books/);
});
