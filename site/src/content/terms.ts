import { externalLinks } from "./site";
import type { Lang, LegalDoc } from "./types";

const ja: LegalDoc = {
  title: "利用規約",
  description: "誠実QRリーダーの利用規約です。Pro（買い切り）の扱いや免責事項について定めます。",
  enactedOn: "2026-10-24",
  updatedOn: "2026-10-24",
  lead: "本アプリを使う前にお読みください。本アプリを使うことで、この規約に同意したものとみなします。",
  sections: [
    {
      id: "scope",
      heading: "適用",
      blocks: [
        { kind: "p", text: "この規約は、誠実QRリーダー（以下「本アプリ」）の利用に適用します。Apple の標準使用許諾契約（EULA）とあわせて適用されます。" },
        { kind: "link", text: "Apple の標準使用許諾契約（EULA）", href: externalLinks.appleEula },
      ],
    },
    {
      id: "pro",
      heading: "Pro（買い切り）",
      blocks: [
        {
          kind: "list",
          items: [
            "一度の購入で、同じ Apple ID でサインインしている端末で使えます。定期的な課金はありません。",
            "機種変更や再インストールのあとは、設定画面の「購入を復元」で再び使えるようになります。",
            "返金は Apple の手続きに従います。",
          ],
        },
      ],
    },
    {
      id: "content",
      heading: "読み取った内容について",
      blocks: [{ kind: "p", text: "コードに含まれる内容（URL など）が安全かどうかは保証しません。開く前に、表示された内容を確認してください。" }],
    },
    {
      id: "prohibited",
      heading: "禁止事項",
      blocks: [{ kind: "list", items: ["法令に違反する目的での利用", "本アプリの改変、解析、再配布"] }],
    },
    {
      id: "disclaimer",
      heading: "免責",
      blocks: [
        { kind: "p", text: "開発者は、故意または重大な過失がある場合を除き、本アプリの利用によって生じた損害について責任を負いません。" },
        { kind: "p", text: "本アプリは、予告なく内容の変更や提供の終了をすることがあります。" },
      ],
    },
    {
      id: "changes",
      heading: "規約の変更",
      blocks: [{ kind: "p", text: "規約を変えるときは、このページで改定日とともにお知らせします。" }],
    },
    {
      id: "law",
      heading: "準拠法",
      blocks: [{ kind: "p", text: "この規約は日本法に従って解釈します。" }],
    },
  ],
};

const en: LegalDoc = {
  title: "Terms of Use",
  description: "The terms of use for Honest QR Reader, including Pro (one-time purchase) and disclaimers.",
  enactedOn: "2026-10-24",
  updatedOn: "2026-12-14",
  lead: "Please read these terms before using the app. By using the app, you agree to them. This is a translation; if it differs from the Japanese version, the Japanese version prevails.",
  sections: [
    {
      id: "scope",
      heading: "Scope",
      blocks: [
        { kind: "p", text: "These terms apply to your use of Honest QR Reader (\"the app\"), together with Apple's Standard License Agreement (EULA)." },
        { kind: "link", text: "Apple Standard License Agreement (EULA)", href: externalLinks.appleEula },
      ],
    },
    {
      id: "pro",
      heading: "Pro (one-time purchase)",
      blocks: [
        {
          kind: "list",
          items: [
            "Buy once and use it on devices signed in with the same Apple Account. Nothing renews.",
            "After changing devices or reinstalling, tap Restore Purchase in Settings to use it again.",
            "Refunds follow Apple's procedures.",
          ],
        },
      ],
    },
    {
      id: "content",
      heading: "What you scan",
      blocks: [{ kind: "p", text: "We do not guarantee that the content of a code (such as a URL) is safe. Check what is shown before you open it." }],
    },
    {
      id: "prohibited",
      heading: "Prohibited uses",
      blocks: [{ kind: "list", items: ["Using the app for unlawful purposes", "Modifying, reverse engineering or redistributing the app"] }],
    },
    {
      id: "disclaimer",
      heading: "Disclaimer",
      blocks: [
        { kind: "p", text: "Except in cases of intent or gross negligence, the developer is not liable for damages arising from use of the app." },
        { kind: "p", text: "The app may change or be discontinued without notice." },
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      blocks: [{ kind: "p", text: "If these terms change, we will post the new version on this page with its update date." }],
    },
    {
      id: "law",
      heading: "Governing law",
      blocks: [{ kind: "p", text: "These terms are governed by the laws of Japan." }],
    },
  ],
};

export const terms: Record<Lang, LegalDoc> = { ja, en };
