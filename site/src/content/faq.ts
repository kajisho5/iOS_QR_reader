import { externalLinks } from "./site";
import type { FaqItem, Lang } from "./types";

const ja: FaqItem[] = [
  {
    id: "restore",
    question: "購入した Pro が反映されない",
    answer: [{ kind: "p", text: "設定画面の「購入を復元」を押してください。購入時と同じ Apple ID でサインインしている必要があります。" }],
  },
  {
    id: "refund",
    question: "返金したい",
    answer: [
      { kind: "p", text: "App Store での購入の返金は Apple が受け付けています。「問題を報告する」から申請してください。" },
      { kind: "link", text: "問題を報告する（Apple）", href: externalLinks.reportProblem },
    ],
  },
  {
    id: "camera",
    question: "カメラが真っ暗で使えない",
    answer: [{ kind: "p", text: "iPhone の「設定」→「誠実QRリーダー」で、カメラをオンにしてください。写真から読み取る機能は、カメラの許可がなくても使えます。" }],
  },
  {
    id: "wifi",
    question: "Wi-Fi に接続できない",
    answer: [{ kind: "p", text: "コードに含まれる暗号化方式やパスワードが、実際の設定と違う可能性があります。結果画面の「パスワードをコピー」で、手動で接続することもできます。" }],
  },
  {
    id: "history",
    question: "履歴が 30 件で消える",
    answer: [{ kind: "p", text: "無料版では最新の 30 件を保存します。Pro にすると件数の上限がなくなります。" }],
  },
  {
    id: "devices",
    question: "対応している端末は？",
    answer: [{ kind: "p", text: "iOS 17 / iPadOS 17 以降の iPhone と iPad です。" }],
  },
];

const en: FaqItem[] = [
  {
    id: "restore",
    question: "Pro doesn't show up after I bought it",
    answer: [{ kind: "p", text: "Tap Restore Purchase in Settings. You need to be signed in with the same Apple Account you used to buy it." }],
  },
  {
    id: "refund",
    question: "I'd like a refund",
    answer: [
      { kind: "p", text: "Apple handles refunds for App Store purchases. Request one from Report a Problem." },
      { kind: "link", text: "Report a Problem (Apple)", href: externalLinks.reportProblem },
    ],
  },
  {
    id: "camera",
    question: "The camera view is black",
    answer: [{ kind: "p", text: "Turn on Camera in iPhone Settings > Honest QR. Scanning from photos works even without camera access." }],
  },
  {
    id: "wifi",
    question: "I can't join the Wi-Fi network",
    answer: [{ kind: "p", text: "The security type or password in the code may not match the network's real settings. You can also tap Copy Password on the result screen and join manually." }],
  },
  {
    id: "history",
    question: "History stops at 30 items",
    answer: [{ kind: "p", text: "The free version keeps the latest 30. With Pro there is no limit." }],
  },
  {
    id: "devices",
    question: "Which devices are supported?",
    answer: [{ kind: "p", text: "iPhone and iPad with iOS 17 / iPadOS 17 or later. Apple Watch with watchOS 10 or later (Pro)." }],
  },
];

export const faq: Record<Lang, FaqItem[]> = { ja, en };
