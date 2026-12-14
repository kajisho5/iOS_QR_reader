# 1.4 設計書：英語対応と海外配信（案 P）

状態：**実装中**（2026-12-14 に決定：英語名はおまかせ → Honest QR Reader、配信は EU と中国本土を除く全ての国と地域）

デザイン（SVG）
- `docs/design/29_english_ui.svg`：英語の画面（スキャン・結果 URL・結果 Wi-Fi・履歴・作成・Pro）
- `docs/design/appstore/screenshots-iphone-en.svg`：App Store の英語スクリーンショット（iPhone 6 枚）
- 生成：`node docs/design/src/v14.js docs/design`（日本語の画面と同じ描画コードで、文字だけ英語に置き換える。訳が抜けると生成が止まる）

## 1. 目的と範囲

| 項目 | 内容 |
|---|---|
| 目的 | 日本以外の App Store でも配信し、ダウンロードを増やす |
| 追加する言語 | 英語だけ（1.4） |
| 英語以外の言語の端末 | 英語で表示する（日本語の端末は今までどおり日本語） |
| 変えないもの | 画面の構成・機能・値段の仕組み・「通信しない」約束 |
| 版 | 1.4.0 |

ほかの言語（中国語・韓国語など）は、英語版の数字を見てから決める。

## 2. 決まったこと

| # | 内容 | 決定 |
|---|---|---|
| 1 | 英語でのアプリ名 | **Honest QR Reader**（ホーム画面の表示名は「Honest QR」）。名前が登録できなければ「Honest QR – Private Scanner」 |
| 2 | 配信する国 | **EU の 27 か国と中国本土を除く、全ての国と地域**（§6） |
| 3 | EU の trader の届け出 | EU で配信しないので、今回は扱わない（§6.2） |

## 3. アプリの中の英語化

### 3.1 文字の置き場所

| 場所 | 今 | 1.4 |
|---|---|---|
| アプリ本体の画面 | `Localizable.xcstrings`（427 個・日本語のみ） | 同じファイルに英語を足す |
| 権限の説明（カメラなど） | `InfoPlist.xcstrings`（7 個） | 英語を足す |
| ウィジェット・コントロール | コードに日本語を直書き（19 個） | 拡張機能ごとの String Catalog に移して英語を足す |
| ショートカットのアクション | コードに日本語を直書き（21 個） | 同上。Siri で呼ぶ言い方（AppShortcuts）も英語を用意 |
| Apple Watch | コードに日本語を直書き（2 個） | 同上 |
| 共有シート | `L10n` を使用 | そのまま（本体と同じ表に英語を足す） |

- `tools/gen_l10n.py --check` に「全てのキーに英語がある」ことの確認を足す。訳の抜けは CI で落とす。
- 日本語の文字数は合計で約 5,500 字。英語は日本語より長くなりやすいので、ボタンなど幅の決まった所は、英語の画面のスナップショットで切れていないかを確かめる。

### 3.2 英語以外の端末で英語を出す

- 事実：iOS は、端末の言語の一覧とアプリが持つ言語を突き合わせて表示する言語を決め、合うものが無いときは `CFBundleDevelopmentRegion`（今は `ja`）を使う。
- このままだと、フランス語やドイツ語だけの端末では日本語で表示される。
- 1.4 では `CFBundleDevelopmentRegion` を `en` にする（全ターゲット）。String Catalog の元の言語（日本語）は変えない。
- 確認：日本語の端末で日本語、英語の端末で英語、フランス語の端末で英語になることを、シミュレーターのスナップショットで確かめる。

### 3.3 書き方の決まり

| 項目 | 決まり |
|---|---|
| ボタン・見出し | Apple の英語の書き方に合わせる（ボタンは各単語の頭を大文字：Open in Browser、Restore Purchase） |
| 日付・時刻 | 端末の地域の書き方（`Date.FormatStyle`）。今の作りのまま |
| 値段 | StoreKit の `displayPrice` をそのまま表示（国ごとの通貨になる）。画面に金額を書き込まない |
| 商品コード | 日本語の「JAN」は、英語では「UPC/EAN」 |
| 「買い切り」 | one-time purchase。「サブスクではない」ことを必ず添える |
| 検索サイトの初期値 | 英語の端末では Google。Yahoo! JAPAN は選択肢に残す |
| CSV | 見出しの行を英語に。文字コード（UTF-8・BOM 付き）は変えない |

## 4. App Store の英語ページ

`appstore/listing.json` に `en-US` を足す。文面は実装前に別に見てもらう（承認なしに App Store Connect は変えない）。

| 項目 | 案 |
|---|---|
| 名前（30 字まで） | Honest QR Reader |
| サブタイトル（30 字まで） | No ads. Pay once. Private. |
| キーワード | 実装時に案を出す（名前・サブタイトルと重ならない語） |
| 説明文・新機能 | 日本語版の内容を英語に。「通信しない」「買い切り」を最初に書く |
| App 内課金（Pro） | 英語の名前「Pro (One-Time)」と説明を新しく作る（承認済みの日本語は変えられないが、新しい言語は作れるかを実装時に確かめる。作れなければ手での作業をお願いする） |
| スクリーンショット | 英語の画面で撮り直す（iPhone 6 枚・iPad 3 枚・Watch 2 枚）。見出しは `screenshots-iphone-en.svg` のとおり |

## 5. Web サイト（プライバシーポリシー・利用規約・サポート）

- 英語のページを `/en/`・`/en/privacy/`・`/en/terms/`・`/en/support/` に足す（今の Next.js のサイトに追加）。
- アプリの「プライバシーポリシー」「利用規約」は、英語の端末では英語のページを開く。
- App Store の英語ページのプライバシーポリシーの URL も英語のページにする。

## 6. 配信する国

### 6.1 国の選び方

- 今は日本だけ（`territories: ["JPN"]`）。
- 1.4 では、EU の 27 か国と中国本土を除く全ての国と地域にする（EU を除くのは §6.2 の届け出をしないため）。
- 中国本土を除く理由：中国では一部のアプリに ICP 届出番号が必要で、番号が無いアプリは中国本土で配信できない（Apple の案内）。届出には中国の手続きが要るので、今回は対象外にする。
- `tools/asc_listing.py` は、配信する国が一度決まっていると変えない作りなので、`listing.json` の一覧に合わせて変える処理を足す。App 内課金の配信の国も同じ一覧にそろえる。
- 「新しい国が増えたら自動で配信」はオフのままにする。

### 6.2 EU の届け出（DSA の trader）

- 事実：EU で配信するアプリは、App Store Connect で「事業者（trader）かどうか」の届け出が必要。届け出が無いアプリは EU の App Store から外される（2025 年 2 月 17 日から）。
- 事実：trader と届け出ると、住所・電話番号・メールアドレスが EU の App Store のページに表示される。
- 事実：App 内課金があることは、trader と判断する理由の一つとして Apple が挙げている。最終的な判断は開発者がする。
- このアプリには App 内課金（Pro）があるので、trader に当たる見込みが高い（推測）。
- 今の届け出がどうなっているかは、こちらからは確かめられない（不明）。App Store Connect の「ビジネス」→「コンプライアンス」で見てもらう必要がある。
- 決定：EU では配信しない。届け出をして EU に出すかは、英語版の数字を見てから決める。

### 6.3 値段

- Pro は日本（基準の国）の ¥800 を元に、Apple が他の国の値段を自動で決める。為替と税金を考えて決まり、為替が大きく動くと Apple が見直す（基準の国の値段は変えない）。
- 画面の金額は App Store から受け取るので、アプリの直しは要らない。

## 7. テスト

| 内容 | 方法 |
|---|---|
| 訳の抜け | `gen_l10n.py --check`（CI） |
| 英語の画面の崩れ | スナップショットテストを英語でも撮る（`SNAPSHOT_LANG=en`） |
| 言語の切り替わり | 日本語・英語・フランス語の端末でそれぞれ表示の言語を確かめる |
| 日付・値段の書き方 | `Locale(identifier: "en_US")` でのテスト |
| ショートカット・ウィジェット | 英語の端末のシミュレーターで、名前と説明が英語になっていることを確かめる |

## 8. 進め方

1. 英語の文字（アプリ・拡張機能・Watch）を入れ、`CFBundleDevelopmentRegion` を変える。
2. 英語のスナップショットで崩れを直す。
3. Web サイトの英語ページ。
4. App Store の英語の文面を作って見てもらう。
5. 配信する国を変える処理を作る。
6. TestFlight → 英語の端末で試してもらう → 審査へ。

## 出典

- [Manage European Union Digital Services Act trader requirements（Apple）](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/)
- [Apps without trader status will be removed from the App Store in the EU（Apple）](https://developer.apple.com/news/?id=einwn76m)
- [View China mainland compliance information（Apple）](https://developer.apple.com/help/app-store-connect/manage-compliance-information/view-china-mainland-compliance-information/)
- [Manage availability for your app on the App Store（Apple）](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/)
- [Set a price for an In-App Purchase（Apple）](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-a-price-for-an-in-app-purchase/)
