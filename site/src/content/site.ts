import type { Lang } from "./types";

export const site = {
  provider: "seventhwell",
  // Set the public support address here. The support page shows the contact card only when this is set.
  contactEmail: "info@seventh-well.com" as string,
  appStoreURL: "https://apps.apple.com/app/id6826481822" as string,
  url: "https://seijitsuqr.seventh-well.com",
  year: 2026,
} as const;

export type NavKey = "top" | "privacy" | "terms" | "support";

/** Path of a page in a language: Japanese at the root, English under /en/ (docs/DESIGN_1.4.md §5). */
export const pathFor = (lang: Lang, page: NavKey) => {
  const prefix = lang === "en" ? "/en" : "";
  return page === "top" ? `${prefix}/` : `${prefix}/${page}/`;
};

const ja = {
  appName: "誠実QRリーダー",
  minimumOS: "iOS 17 / iPadOS 17 以降",
  tagline: ["広告なし。サブスクなし。", "読み取った内容は端末の外に出ません。"],
  heroNote: "iPhone と iPad の QR コード・バーコードリーダー",
  download: "App Store でダウンロード",
  skip: "本文へ移動",
  navLabel: "サイト内",
  footerLabel: "フッター",
  nav: { top: "トップ", privacy: "プライバシーポリシー", terms: "利用規約", support: "サポート" } as Record<NavKey, string>,
  otherLanguage: { label: "English", lang: "en" as Lang },
  promisesTitle: "3つの約束",
  promises: [
    { icon: "ad", title: "広告なし", body: "広告もアクセス解析も入っていません。" },
    { icon: "sub", title: "サブスクなし", body: "Pro は ¥800 の買い切り。定期的な課金はありません。" },
    { icon: "lock", title: "端末の中で完結", body: "読み取り・作成・履歴はすべて端末内。アプリは通信しません。" },
  ],
  featuresTitle: "できること",
  features: [
    "QRコードとバーコードの読み取り",
    "写真から読み取り",
    "連続スキャン",
    "履歴の検索とお気に入り、メモとタグ",
    "QRコードの作成",
    "Wi-Fi への接続・連絡先への追加",
  ],
  priceTitle: "価格",
  plans: {
    free: { name: "無料", price: "¥0", body: "読み取り・テキストと URL の作成・履歴 30 件" },
    pro: {
      name: "Pro（買い切り）",
      price: "¥800",
      body: "履歴の無制限保存・全種類の作成・CSV 書き出し",
      note: "一度の購入で、同じ Apple ID の端末で使えます。",
    },
  },
  supportTitle: "サポート",
  supportDescription: "誠実QRリーダーのよくある質問とお問い合わせ先です。",
  contactTitle: "お問い合わせ",
  contactNote: "不具合のご報告・ご意見はメールでお送りください。",
  faqTitle: "よくある質問",
  toc: "目次",
  enacted: "制定日",
  updated: "最終改定日",
  newTab: "（新しいタブで開きます）",
  formatDate: (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return `${y}年${m}月${d}日`;
  },
  notFound: { title: "ページが見つかりません", body: "URL が変わったか、ページが削除された可能性があります。", back: "トップへ戻る" },
};

export type Copy = typeof ja;

const en: Copy = {
  appName: "Honest QR Reader",
  minimumOS: "iOS 17 / iPadOS 17 or later",
  tagline: ["No ads. No subscription.", "What you scan never leaves your device."],
  heroNote: "A QR code and barcode reader for iPhone and iPad",
  download: "Download on the App Store",
  skip: "Skip to content",
  navLabel: "Site",
  footerLabel: "Footer",
  nav: { top: "Home", privacy: "Privacy Policy", terms: "Terms of Use", support: "Support" },
  otherLanguage: { label: "日本語", lang: "ja" },
  promisesTitle: "Three promises",
  promises: [
    { icon: "ad", title: "No ads", body: "No ads and no analytics, of any kind." },
    { icon: "sub", title: "No subscription", body: "Pro is a one-time purchase. Nothing renews." },
    { icon: "lock", title: "Stays on your device", body: "Scanning, creating and history all happen on the device. The app never goes online." },
  ],
  featuresTitle: "What it does",
  features: [
    "Scans QR codes and barcodes",
    "Scans from photos, pasted images and the Share sheet",
    "Shows the full URL and warns about look-alike links",
    "Joins Wi-Fi and adds contacts",
    "History with search, favorites, notes, tags and Face ID lock",
    "Creates QR codes, and prints them",
  ],
  priceTitle: "Price",
  plans: {
    free: { name: "Free", price: "Free", body: "Scanning, text and URL QR codes, the latest 30 in history" },
    pro: {
      name: "Pro (one-time)",
      price: "One-time",
      body: "Unlimited history, every kind of QR code, CSV export, colors, counting, widget and Apple Watch",
      note: "Buy once and use it on every device signed in with the same Apple Account. The price for your country is shown in the App Store.",
    },
  },
  supportTitle: "Support",
  supportDescription: "Frequently asked questions and how to contact us about Honest QR Reader.",
  contactTitle: "Contact",
  contactNote: "Send bug reports and feedback by email.",
  faqTitle: "Frequently asked questions",
  toc: "Contents",
  enacted: "Effective",
  updated: "Last updated",
  newTab: " (opens in a new tab)",
  formatDate: (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
  notFound: { title: "Page not found", body: "The address may have changed, or the page was removed.", back: "Back to Home" },
};

export const copy: Record<Lang, Copy> = { ja, en };

export const externalLinks = {
  applePrivacy: { ja: "https://www.apple.com/jp/legal/privacy/", en: "https://www.apple.com/legal/privacy/" } as Record<Lang, string>,
  appleEula: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
  reportProblem: "https://reportaproblem.apple.com/",
} as const;
