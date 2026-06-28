import { ZodError } from "zod";

// Zodのエラーを { フィールド名: 最初のメッセージ } の形へ整形する。
export function formatZodErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
