// 1.4 English localization mockups (docs/DESIGN_1.4.md):
//   node docs/design/src/v14.js docs/design
// Draws the existing screens (screens.js) with every string swapped for its English version, so the English UI
// is reviewed on exactly the same layout as the Japanese one. A string missing from EN stops the build.
// Writes 29_english_ui.svg and appstore/screenshots-iphone-en.svg.
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const EN = {
  // Scan
  '読み取り内容は端末内だけで処理します': 'Everything is processed on this device',
  'コードを枠内に合わせてください': 'Fit the code inside the frame',
  'QRコード・バーコード 11種類に対応': 'QR codes and 11 kinds of barcodes',
  '写真から': 'Photos', '連続スキャン': 'Continuous', 'ライト': 'Light',
  // Result: URL
  'QRコード · 2026/10/24 08:12': 'QR Code · Oct 24, 2026, 8:12 AM',
  'リンク先（全文・省略なし）': 'Link (full address, nothing cut off)',
  'ドメイン': 'Domain', '方式': 'Connection', 'https（暗号化）': 'https (encrypted)',
  '「ブラウザで開く」を押すまで通信は発生しません。': 'Nothing is sent until you tap Open in Browser.',
  '履歴に保存しました': 'Saved to History', 'ブラウザで開く': 'Open in Browser',
  'コピー': 'Copy', '共有': 'Share', 'お気に入り': 'Favorite',
  // Result: Wi-Fi
  'QRコード · 2026/10/24 08:05': 'QR Code · Oct 24, 2026, 8:05 AM',
  'ネットワーク名': 'Network', 'セキュリティ': 'Security', 'パスワード': 'Password',
  'ステルス（非公開）': 'Hidden network', 'いいえ': 'No',
  '接続時にiOSの確認ダイアログが表示されます。': 'iOS asks you to confirm before joining.',
  'このWi-Fiに接続': 'Join This Wi-Fi', 'パスワードをコピー': 'Copy Password',
  // History
  '履歴': 'History', '日時・種類・内容で検索': 'Search by date, type or content', 'すべて': 'All',
  '連絡先': 'Contact', 'テキスト': 'Text',
  '無料版は直近30件まで保存します': 'The free version keeps the latest 30',
  '現在 28 / 30件 ・ Pro（買い切り）で無制限に': '28 of 30 · Unlimited with Pro (one-time)',
  '今日': 'Today', '昨日': 'Yesterday',
  'URL · QRコード · 08:12': 'URL · QR Code · 8:12 AM', 'Wi-Fi · QRコード · 08:05': 'Wi-Fi · QR Code · 8:05 AM',
  'テキスト · EAN-13 · 07:58': 'Text · EAN-13 · 7:58 AM',
  '山田 太郎（誠実商事）': 'Alex Morgan (Example Co.)', '連絡先 · 作成 · 18:21': 'Contact · Created · 6:21 PM',
  '削除': 'Delete', '電話 · QRコード · 12:40': 'Phone · QR Code · 12:40 PM',
  '地図座標 · QRコード · 09:03': 'Location · QR Code · 9:03 AM',
  // Create
  '作成': 'Create', '作成したQRコードは履歴にも保存されます': 'Codes you create are saved to History too',
  '無料': 'Free', '自由な文字列': 'Any text', 'Webページへのリンク': 'A link to a web page',
  'SSID・パスワード': 'Network and password', '名前・電話・メール': 'Name, phone, email',
  'イベント': 'Event', '予定の日時・場所': 'Date, time and place',
  'Wi-Fi・連絡先・イベントは Pro で作成できます': 'Wi-Fi, contacts and events need Pro',
  '買い切り ¥800 ・ 毎月/毎週の支払いはありません': 'One-time $4.99 · No monthly or weekly payments',
  // Paywall
  '誠実QRリーダー Pro': 'Honest QR Pro', '一回払いで、ずっと使えます': 'Pay once. Keep it forever.',
  'これは買い切りです。': 'This is a one-time purchase.',
  '毎月・毎週の支払いは発生しません': 'No monthly or weekly payments',
  '広告は今後も入れません': 'No ads, now or ever',
  'Proで使えるようになる機能': 'WHAT PRO ADDS',
  '履歴を無制限に保存': 'Unlimited history', '無料版は直近30件まで': 'The free version keeps the latest 30',
  'すべての種類のQRコードを作成': 'Create every kind of QR code', 'Wi-Fi・連絡先・イベントにも対応': 'Wi-Fi, contacts, events and more',
  '履歴のCSVエクスポート': 'Export history as CSV', '表計算アプリで開ける形式で書き出し': 'Opens in any spreadsheet app',
  'スキャンは無料版でも回数無制限です。': 'Scanning is free and unlimited.',
  'お支払いはAppleアカウントに1回だけ請求されます。': 'Your Apple Account is charged once.',
  '同じAppleアカウントのiPhone・iPadで復元できます。': 'Restore it on any iPhone or iPad with the same account.',
  '利用規約 ・ プライバシーポリシー': 'Terms of Use · Privacy Policy',
  '¥800 で購入（買い切り）': 'Buy for $4.99 (one-time)', '購入を復元': 'Restore Purchase',
};
const JP = /[぀-ヿ一-鿿¥]/;
const missing = new Set();
const tr = (s) => {
  if (!JP.test(String(s))) return s;
  if (!(s in EN)) { missing.add(String(s)); return s; }
  return EN[s];
};
const trAll = (s) => (Array.isArray(s) ? s.map((p) => ({ ...p, s: tr(p.s) })) : tr(s));

// Swap the text helpers before screens.js destructures them.
const { t: tJP, iconLabel: iconLabelJP, measure: measureJP, glass, icon, rect, homeIndicator, C } = L;
L.measure = (s, o) => measureJP(trAll(s), o);
L.t = (x, y, s, o) => tJP(x, y, trAll(s), o);
L.iconLabel = (cx, b, n, sz, s, o) => iconLabelJP(cx, b, n, sz, tr(s), o);
const TABS_EN = [['Scan', 'viewfinder'], ['History', 'clock'], ['Create', 'plusSquare'], ['Settings', 'gear']];
L.tabBar = (active, dark) => {
  const x = 21, y = 756, w = 351, h = 62;
  let s = glass(x, y, w, h, dark);
  const iw = (w - 8) / TABS_EN.length;
  TABS_EN.forEach(([label, ic], i) => {
    const ix = x + 4 + i * iw, on = i === active;
    if (on) s += rect(ix, y + 4, iw, h - 8, { rx: (h - 8) / 2, fill: C.tabSel });
    const col = on ? C.accent : C.label;
    s += icon(ic, ix + iw / 2 - 12, y + 9, 24, col);
    s += tJP(ix + iw / 2, y + 49, label, { size: 10, weight: 600, fill: col, anchor: 'middle' });
  });
  return s + homeIndicator(dark);
};
const S = require('./screens');
const t = tJP; // captions below are Japanese on purpose (they are for the reviewer)

const OUT = process.argv[2];
const W1 = 393, GAP = 90, PAD = 70;

// ---------- 29: English UI on the existing layouts ----------
const screens = [
  [S.scanA(), 'スキャン'], [S.resultURL(), '結果（URL）'], [S.resultWiFi(), '結果（Wi-Fi）'],
  [S.historyA(), '履歴'], [S.createA(), '作成'], [S.paywall(false), 'Pro（購入画面）'],
];
{
  const w = PAD * 2 + screens.length * W1 + (screens.length - 1) * GAP, h = 852 + 250;
  const head = t(PAD, 56, '29 英語の画面（1.4）', { size: 28, weight: 800 }) +
    t(PAD, 88, 'レイアウトは日本語版と同じ。文字だけを英語に置き換える。日付・時刻・金額は端末の地域の書き方で表示（下は米国の例）。', { size: 15, fill: C.secondary }) +
    t(PAD, 110, '金額「$4.99」は例。実際は ¥800 を元に Apple が国ごとに決めた値段を、App Store から受け取って表示する。', { size: 15, fill: C.secondary });
  const body = screens.map(([inner, cap], i) => L.phone(PAD + i * (W1 + GAP), 160, inner, cap)).join('\n');
  fs.writeFileSync(path.join(OUT, '29_english_ui.svg'), L.doc(w, h, head + body, '29 英語の画面（1.4）'));
}

// ---------- App Store screenshots (English) ----------
const BG_TOP = '#16A386', BG_BOTTOM = '#0A5F4E';
let uid = 0;
const id = (p) => `${p}${++uid}`;
function productScreen() {
  const H = 96;
  const line = (y) => `<line x1="32" y1="${y}" x2="361" y2="${y}" stroke="${C.separator}"/>`;
  const quad = (y, items) => {
    const w = (361 - 24) / 4;
    return items.map(([ic, label, col], i) => {
      const x = 16 + i * (w + 8);
      return rect(x, y, w, 66, { rx: 14, fill: C.card }) + icon(ic, x + w / 2 - 12, y + 11, 24, col || C.accent, ic === 'star') +
        t(x + w / 2, y + 54, label, { size: S.fitSize(label, 12, w - 10, 600), weight: 600, fill: col ? C.label : C.accent, anchor: 'middle' });
    }).join('');
  };
  return rect(0, 0, 393, 852, { fill: C.bg }) +
    t(196.5, 78, 'Product Code', { size: 17, weight: 600, anchor: 'middle' }) +
    L.tile(16, H + 10, 48, C.kind.text, 'barcode', 12) + t(76, H + 31, 'Product Code', { size: 22, weight: 800 }) +
    t(76, H + 52, 'EAN-13 · Nov 11, 2026, 11:46 PM', { size: 13, fill: C.secondary }) +
    rect(16, H + 74, 361, 112, { rx: 14, fill: C.card }) +
    t(32, H + 100, 'Product code (EAN)', { size: 13, weight: 600, fill: C.secondary }) +
    t(32, H + 132, '0012345678905', { size: 22, weight: 700, mono: true }) + line(H + 150) +
    t(32, H + 174, 'Type', { size: 15, fill: C.secondary }) + t(361, H + 174, 'UPC / EAN-13', { size: 15, weight: 600, anchor: 'end' }) +
    icon('info', 18, H + 206, 16, C.secondary) +
    t(40, H + 219, 'Search Web sends this number to the search', { size: 13, fill: C.secondary }) +
    t(40, H + 239, 'site (Google) and opens the results in Safari.', { size: 13, fill: C.secondary }) +
    t(40, H + 259, 'Nothing is sent until you tap.', { size: 13, fill: C.secondary }) +
    S.pinnedBar(676, 176) +
    rect(16, 688, 361, 54, { rx: 14, fill: C.accentFill }) + L.iconLabel(196.5, 722, 'search', 22, 'Search Web', { size: 17, weight: 700, fill: '#fff' }) +
    quad(752, [['qr', 'Show Code'], ['copy', 'Copy'], ['share', 'Share'], ['star', 'Favorite', C.yellow]]);
}
const D = { W: 440, H: 956, w: 318, ratio: 2868 / 1320, top: 240, r: 45, bezel: 8, island: [91, 27, 8],
  headY: 92, headLead: 42, headSize: 33, subGap: 44, subSize: 15.5, subLead: 22 };
function frame(f) {
  const d = D, sx = (d.W - d.w) / 2, sy = d.top, sh = d.w * d.ratio, b = d.bezel;
  const clip = id('clip'), grad = id('bg'), shadow = id('sh');
  const lines = f.head.split('\n');
  const heads = lines.map((s, i) => t(d.W / 2, d.headY + i * d.headLead, s, { size: S.fitSize(s, d.headSize, d.W - 40, 800), weight: 800, fill: '#fff', anchor: 'middle' })).join('');
  const subY = d.headY + (lines.length - 1) * d.headLead + d.subGap;
  const subs = f.sub.split('\n').map((s, i) => t(d.W / 2, subY + i * d.subLead, s, { size: d.subSize, weight: 500, fill: '#fff', anchor: 'middle', opacity: 0.88 })).join('');
  return `<defs>
    <linearGradient id="${grad}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG_TOP}"/><stop offset="1" stop-color="${BG_BOTTOM}"/></linearGradient>
    <clipPath id="${clip}"><rect x="${sx}" y="${sy}" width="${d.w}" height="${sh}" rx="${d.r}"/></clipPath>
    <filter id="${shadow}" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="9" stdDeviation="13" flood-color="#002A20" flood-opacity=".45"/></filter>
  </defs>
  <rect width="${d.W}" height="${d.H}" fill="url(#${grad})"/>${heads}${subs}
  <rect x="${sx - b}" y="${sy - b}" width="${d.w + 2 * b}" height="${sh + 2 * b}" rx="${d.r + b}" fill="#101312" filter="url(#${shadow})"/>
  <g clip-path="url(#${clip})"><g transform="translate(${sx} ${sy}) scale(${d.w / 393} ${sh / 852})">${f.svg}</g></g>
  <rect x="${d.W / 2 - d.island[0] / 2}" y="${sy + d.island[2]}" width="${d.island[0]}" height="${d.island[1]}" rx="${d.island[1] / 2}" fill="#000"/>`;
}
const FRAMES = [
  { svg: S.resultURL(), head: 'See the whole URL\nbefore you open it', sub: 'Nothing is cut off. Look-alike links\nget a warning before you open them' },
  { svg: S.historyA(), head: 'What you scan\ngoes nowhere', sub: 'The app never goes online. No sign-up.\nLock your history with Face ID' },
  { svg: S.paywall(false), head: 'No ads.\nPay once, keep it forever', sub: 'No subscription.\nScanning is free and unlimited' },
  { svg: productScreen(), head: 'Look up a product\nfrom its barcode', sub: 'Search UPC/EAN and ISBN in one tap.\nNothing is sent until you tap' },
  { svg: S.resultWiFi(), head: 'Join Wi-Fi\nstraight from the QR', sub: 'Check the password while it stays hidden' },
  { svg: S.createA(), head: 'Make your own\nQR codes', sub: 'Text and URLs are free.\nWi-Fi, contacts, events and more with Pro' },
];
{
  const scale = 0.75, gap = 40, P = 60, TOP = 150, fw = D.W * scale, fh = D.H * scale;
  const W = P * 2 + FRAMES.length * fw + (FRAMES.length - 1) * gap, H = TOP + fh + 90;
  const body = FRAMES.map((f, i) => {
    const x = P + i * (fw + gap);
    return `<g transform="translate(${x} ${TOP}) scale(${scale})">${frame(f)}</g>` +
      t(x + fw / 2, TOP + fh + 44, `${i + 1}`, { size: 22, weight: 800, anchor: 'middle', fill: C.caption });
  }).join('\n');
  const title = 'App Store スクリーンショット・英語版（iPhone 6.9 インチ）';
  const head = t(P, 56, title, { size: 28, weight: 800 }) +
    t(P, 90, '日本語版と同じ 6 枚・同じ並び。見出しを英語に。実装では英語の画面を実機（シミュレーター）で撮る。iPad 3 枚・Watch 2 枚も同じ方針。', { size: 15, fill: C.secondary }) +
    t(P, 114, '金額「$4.99」は例（実際の値段は Apple の換算で決まる）。', { size: 15, fill: C.secondary });
  fs.writeFileSync(path.join(OUT, 'appstore/screenshots-iphone-en.svg'), `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>${L.esc(title)}</title>
<rect width="${W}" height="${H}" fill="${C.canvas}"/>
${head}
${body}
</svg>
`);
}

if (missing.size) {
  console.error('missing EN strings:\n' + [...missing].join('\n'));
  process.exit(1);
}
console.log('ok');
