import type { Lang } from "./types";

// App screens on the top page. Captions are split where a line may break.
export const screensTitle: Record<Lang, string> = { ja: "実際の画面", en: "In the app" };

export const screens: Record<Lang, { file: string; caption: string[]; alt: string }[]> = {
  ja: [
    { file: "url", caption: ["リンク先を、", "開く前に全文で見る"], alt: "URLを読み取った画面。リンク先の全文とドメインが出ている" },
    { file: "wifi", caption: ["Wi-Fi は、", "ボタンひとつで接続"], alt: "Wi-Fiのコードを読み取った画面。「このWi-Fiに接続」のボタンがある" },
    { file: "history", caption: ["読み取った履歴は、", "あとから探せる"], alt: "日付ごとに並んだ履歴の画面" },
    { file: "create", caption: ["QRコードも作れる"], alt: "作るQRコードの種類を選ぶ画面" },
  ],
  en: [
    { file: "url", caption: ["See the full link", " before you open it"], alt: "A scanned URL, with its full address and domain" },
    { file: "history", caption: ["Find past scans", " in History"], alt: "History, grouped by day" },
    { file: "create", caption: ["Create QR codes, too"], alt: "Choosing the kind of QR code to create" },
  ],
};

export const screenURL = (lang: Lang, file: string) => `/screens/${lang}/${file}.webp`;
