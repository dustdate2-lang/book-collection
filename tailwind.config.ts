import type { Config } from "tailwindcss";

// デザイン要件(14章)：個人の書斎・静かな図書館・落ち着いた配色。
// 長時間見ても疲れにくい、装飾より情報の見やすさを優先した配色を定義する。
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f7f4ee", // 紙のような背景
        ink: "#2b2722", // 文字色（黒に近い茶）
        shelf: "#5b4636", // 木製書棚を思わせる主要色
        accent: "#7a6a53",
        muted: "#8a8378",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Hiragino Kaku Gothic ProN",
          "Hiragino Sans",
          "Meiryo",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
