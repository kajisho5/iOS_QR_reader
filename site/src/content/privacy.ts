import { externalLinks } from "./site";
import type { Lang, LegalDoc } from "./types";

const ja: LegalDoc = {
  title: "プライバシーポリシー",
  description: "誠実QRリーダーは利用者の情報を収集しません。端末の中だけで扱う情報とアクセス権限について説明します。",
  enactedOn: "2026-10-24",
  updatedOn: "2026-12-22",
  lead: "本アプリは利用者の情報を収集しません。開発者のサーバーへ情報を送る仕組みもありません。",
  sections: [
    {
      id: "policy",
      heading: "基本方針",
      blocks: [{ kind: "p", text: "読み取り・作成・履歴の保存は、すべて端末の中だけで行います。アプリ自身はネットワーク通信を行いません。" }],
    },
    {
      id: "on-device",
      heading: "端末の中だけで扱う情報",
      blocks: [
        {
          kind: "list",
          items: [
            "カメラの映像：コードを読み取るためだけに使い、保存も送信もしません。",
            "写真から読み取るときや、共有・貼り付けで渡された画像：端末内で解析するだけで、保存も送信もしません。写真ライブラリ全体へのアクセス権限は求めません。",
            "読み取り・作成の履歴（メモとタグを含む）と設定：端末内に保存します。アプリから個別または全件を削除でき、アプリを削除するとすべて消えます。",
            "ウィジェットと Apple Watch に表示するお気に入り：選んだものだけを、同じ端末のウィジェット、またはペアリングした Apple Watch に渡します。インターネットのサーバーには送りません。",
          ],
        },
        { kind: "note", text: "端末のバックアップ（iCloud バックアップなど）を有効にしている場合、OS の機能によって履歴がバックアップに含まれることがあります。" },
      ],
    },
    {
      id: "permissions",
      heading: "アクセス権限",
      blocks: [
        { kind: "p", text: "いずれも、その機能を使うときにだけ OS の確認画面が出ます。許可しなくても、ほかの機能は使えます。" },
        {
          kind: "list",
          items: [
            "カメラ：コードの読み取り",
            "写真ライブラリへの追加：作成した QR コードの画像の保存",
            "連絡先：読み取った連絡先を「連絡先」アプリに追加するとき",
            "Wi-Fi の設定：読み取った Wi-Fi に接続するとき。ネットワーク名とパスワードを OS に渡します",
            "位置情報（このAppの使用中のみ）：「地図の位置」の QR コードを作るときに「現在地を入れる」を押したときだけ使い、保存も送信もしません",
            "Face ID / Touch ID：履歴のロックを解除するとき。確認は端末の中で行われ、顔や指紋のデータはアプリに渡りません",
          ],
        },
      ],
    },
    {
      id: "tracking",
      heading: "アクセス解析・広告・トラッキング",
      blocks: [{ kind: "p", text: "アクセス解析、広告、トラッキングの仕組みは使っていません。トラッキングの許可も求めません。" }],
    },
    {
      id: "apple",
      heading: "Apple が提供する機能",
      blocks: [
        { kind: "p", text: "App 内課金とレビューの依頼は Apple の仕組みで処理されます。開発者は支払い情報を受け取りません。Apple による情報の扱いは、Apple のプライバシーポリシーに従います。" },
        { kind: "link", text: "Apple のプライバシーポリシー", href: externalLinks.applePrivacy.ja },
      ],
    },
    {
      id: "external",
      heading: "外部のサイトやアプリ",
      blocks: [{ kind: "p", text: "読み取った URL や電話番号、商品コードの検索は、利用者が「開く」「検索」などを押したときだけ、ブラウザや電話アプリに渡します。渡した先での情報の扱いは、そのサイトやアプリの方針に従います。" }],
    },
    {
      id: "third-party",
      heading: "第三者への提供",
      blocks: [{ kind: "p", text: "利用者の情報を収集していないため、第三者に提供することもありません。" }],
    },
    {
      id: "contact",
      heading: "お問い合わせで受け取る情報",
      blocks: [{ kind: "p", text: "お問い合わせのメールで受け取った内容とメールアドレスは、回答のためだけに使います。" }],
    },
    {
      id: "changes",
      heading: "改定",
      blocks: [{ kind: "p", text: "内容を変えるときは、このページで改定日とともにお知らせします。" }],
    },
  ],
};

const en: LegalDoc = {
  title: "Privacy Policy",
  description: "Honest QR Reader collects no information about you. This page explains what stays on your device and which permissions the app uses.",
  enactedOn: "2026-10-24",
  updatedOn: "2026-12-22",
  lead: "This app collects no information about you. It has no way to send information to the developer's servers.",
  sections: [
    {
      id: "policy",
      heading: "Our approach",
      blocks: [{ kind: "p", text: "Scanning, creating codes and saving history all happen only on your device. The app itself never connects to the network." }],
    },
    {
      id: "on-device",
      heading: "Information that stays on your device",
      blocks: [
        {
          kind: "list",
          items: [
            "Camera images: used only to read codes. They are never saved or sent.",
            "Images you choose from Photos, share or paste: analyzed on the device only. They are never saved or sent. The app does not ask for access to your whole photo library.",
            "History of scanned and created codes (including notes and tags) and settings: saved on your device. You can delete items one by one or all at once, and deleting the app removes everything.",
            "Favorites shown in the widget and on Apple Watch: only the ones you choose are passed to the widget on the same device or to your paired Apple Watch. They are never sent to an internet server.",
          ],
        },
        { kind: "note", text: "If device backup (such as iCloud Backup) is on, the operating system may include your history in the backup." },
      ],
    },
    {
      id: "permissions",
      heading: "Permissions",
      blocks: [
        { kind: "p", text: "The system asks for each one only when you use the feature that needs it. Everything else works even if you say no." },
        {
          kind: "list",
          items: [
            "Camera: to scan codes",
            "Add to Photos: to save images of QR codes you create",
            "Contacts: to add a scanned contact to the Contacts app",
            "Wi-Fi configuration: to join a scanned Wi-Fi network. The network name and password are passed to the system",
            "Location (while using the app): only when you tap Use Current Location while creating a Location QR code. It is never saved or sent",
            "Face ID / Touch ID: to unlock your history. The check happens on the device, and your face or fingerprint data never reaches the app",
          ],
        },
      ],
    },
    {
      id: "tracking",
      heading: "Analytics, ads and tracking",
      blocks: [{ kind: "p", text: "The app uses no analytics, ads or tracking, and does not ask for permission to track." }],
    },
    {
      id: "apple",
      heading: "Features provided by Apple",
      blocks: [
        { kind: "p", text: "In-app purchases and review requests are handled by Apple. The developer never receives payment information. Apple's handling of information follows Apple's Privacy Policy." },
        { kind: "link", text: "Apple Privacy Policy", href: externalLinks.applePrivacy.en },
      ],
    },
    {
      id: "external",
      heading: "Other websites and apps",
      blocks: [{ kind: "p", text: "Scanned URLs and phone numbers, and product code searches, are passed to the browser or Phone app only when you tap Open, Search or a similar button. What happens there follows that website's or app's own policy." }],
    },
    {
      id: "third-party",
      heading: "Sharing with third parties",
      blocks: [{ kind: "p", text: "Because no information about you is collected, none is shared with third parties." }],
    },
    {
      id: "contact",
      heading: "Information you send us",
      blocks: [{ kind: "p", text: "The content and email address of messages you send us are used only to reply to you." }],
    },
    {
      id: "changes",
      heading: "Changes",
      blocks: [{ kind: "p", text: "If this policy changes, we will post the new version on this page with its update date." }],
    },
  ],
};

export const privacy: Record<Lang, LegalDoc> = { ja, en };
