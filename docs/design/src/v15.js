// Mockups for 1.5 (docs/DESIGN_1.5.md): R, history tags.
//   node docs/design/src/v15.js docs/design
// Writes 30_history_tags.svg (iPhone) and 31_ipad_history_tags.svg (iPad).
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const S = require('./screens');
const D = require('./devices');
const { C, t, measure, iconLabel, rect, icon, tile, statusBar, tabBar, phone, doc, glass, glassCircle } = L;

L.ICON.tag = c => `<g fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M3.5 5.5v6.2a2 2 0 0 0 .6 1.4l7.3 7.3a2 2 0 0 0 2.8 0l6.2-6.2a2 2 0 0 0 0-2.8l-7.3-7.3a2 2 0 0 0-1.4-.6H5.500a2 2 0 0 0-2 2z"/></g><circle cx="8.200" cy="8.200" r="1.500" fill="${c}"/>`;
L.ICON.plus = c => `<path d="M12 5v14M5 12h14" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
L.ICON.pencil = c => `<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 2.800 0l.7.7a2 2 0 0 1 0 2.800L8.500 19z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
L.ICON.minusCircle = c => `<circle cx="12" cy="12" r="10" fill="${c}"/><path d="M7.500 12h9" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`;
L.ICON.lines = c => `<path d="M4 8h16M4 12h16M4 16h16" stroke="${c}" stroke-width="1.800" stroke-linecap="round"/>`;

const OUT = process.argv[2];
const GAP = 90, PAD = 70, OY = 120, W1 = 393;
const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.separator}"/>`;
const small = (x, y, s) => t(x, y, s, { size: 13, weight: 600, fill: C.secondary });
let seq = 0;
const clip = (x, y, w, h, r, inner) => { const id = `t15c${seq++}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

// Small tag labels under a history row.
function tagLabels(x, y, tags) {
  return tags.map(n => {
    const o = { size: 12, weight: 600, fill: C.accentDark };
    const w = measure(n, o) + 32;
    const s = rect(x, y, w, 20, { rx: 10, fill: C.accentSoft }) + icon('tag', x + 8, y + 4, 12, C.accentDark) + t(x + 23, y + 14.5, n, o);
    x += w + 6;
    return s;
  }).join('');
}
// The second filter row: tags scroll, the edit button stays at the right end. `on` = index of the selected tag.
function tagChips(x, y, tags, on, maxX) {
  let s = '';
  const x0 = x;
  tags.forEach((n, i) => {
    const sel = i === on, o = { size: 14, weight: 600, fill: sel ? '#fff' : C.label };
    const w = measure(n, o) + 50;
    s += rect(x, y, w, 32, { rx: 16, fill: sel ? C.accentFill : C.card, stroke: sel ? null : C.separator }) +
      iconLabel(x + w / 2, y + 21, 'tag', 16, n, { ...o, iconColor: sel ? '#fff' : C.accent, gap: 6 });
    x += w + 8;
  });
  return clip(x0 - 1, y - 1, maxX - 62 - x0, 34, 0, s) +
    rect(maxX - 52, y, 36, 32, { rx: 16, fill: C.accentSoft }) + icon('pencil', maxX - 43, y + 7, 18, C.accent);
}
function row(x, y, w, r, sel) {
  const h = r.tags ? 90 : 64;
  return rect(x, y, w, h, { fill: sel ? C.fill : C.card }) + tile(x + 14, y + 14, 36, C.kind[r.kind], r.ic, 9) +
    t(x + 62, y + 29, D.truncate(r.title, w - 62 - (r.fav ? 44 : 16), { size: 16, weight: 600 }), { size: 16, weight: 600 }) +
    t(x + 62, y + 49, r.meta, { size: 13, fill: C.secondary }) + (r.tags ? tagLabels(x + 62, y + 59, r.tags) : '') +
    (r.fav ? icon('star', x + w - 34, y + 21, 20, C.yellow, true) : '');
}
function group(x, y, w, rows, sel = -1) {
  let cy = y, s = '';
  rows.forEach((r, i) => { s += row(x, cy, w, r, i === sel); cy += r.tags ? 90 : 64; if (i < rows.length - 1) s += line(x + 62, cy, x + w, cy); });
  return clip(x, y, w, cy - y, 14, s);
}
const TAGS = ['店', '仕事', '家', '旅行'];
const R = {
  shop: { kind: 'url', ic: 'link', title: 'https://www.example.co.jp/campaign/2026', meta: 'URL · QRコード · 08:12', tags: ['店'], fav: true },
  wifi: { kind: 'wifi', ic: 'wifi', title: 'Seijitsu-Guest', meta: 'Wi-Fi · QRコード · 08:05', tags: ['仕事', '店'] },
  jan: { kind: 'text', ic: 'barcode', title: '4901234567894', meta: 'テキスト · EAN-13 · 07:58' },
  card: { kind: 'contact', ic: 'person', title: '山田 太郎（誠実商事）', meta: '連絡先 · 作成 · 18:21', tags: ['仕事'], fav: true },
  tel: { kind: 'phone', ic: 'phone', title: '03-1234-5678', meta: '電話 · QRコード · 12:40' },
};
const KINDS = [['すべて', true], ['お気に入り', false, 'star'], ['URL', false], ['Wi-Fi', false], ['連絡先', false]];
function top(tagOn) {
  const right = glass(281, 58, 96, 44, false) + icon('share', 293, 69, 22, C.label) + icon('trash', 339, 69, 22, C.label);
  return S.navLarge('履歴', right) + rect(16, 148, 361, 38, { rx: 10, fill: C.fill }) + icon('search', 26, 157, 20, C.secondary) +
    t(52, 173, '日時・種類・内容・メモ・タグで検索', { size: 16, fill: C.placeholder }) +
    S.chips(16, 198, KINDS.map(([n, , ic]) => [n, n === 'すべて' && tagOn < 0, ic])) + tagChips(16, 240, TAGS, tagOn, 393);
}
function r1() {
  return top(-1) + small(32, 302, '今日') + group(16, 310, 361, [R.shop, R.wifi, R.jan]) +
    small(32, 584, '昨日') + group(16, 592, 361, [R.card, R.tel]) + tabBar(1, false);
}
function r2() {
  return top(1) + small(32, 302, '今日') + group(16, 310, 361, [R.wifi]) + small(32, 430, '昨日') + group(16, 438, 361, [R.card]) + tabBar(1, false);
}
// Detail: tag section above the note.
function tagSection(x, y, w, tags) {
  let s = small(x, y, 'タグ'), cx = x;
  tags.forEach(n => {
    const o = { size: 15, weight: 600, fill: C.accentDark }, bw = measure(n, o) + 50;
    s += rect(cx, y + 10, bw, 36, { rx: 18, fill: C.accentSoft }) + iconLabel(cx + bw / 2, y + 33, 'tag', 16, n, { ...o, gap: 6 });
    cx += bw + 8;
  });
  const o = { size: 15, weight: 600, fill: C.accent }, bw = measure('タグを選ぶ', o) + 50;
  return s + rect(cx, y + 10, bw, 36, { rx: 18, fill: C.card, stroke: C.separator }) + iconLabel(cx + bw / 2, y + 33, 'plus', 14, 'タグを選ぶ', { ...o, gap: 8 });
}
function r3() {
  let s = rect(0, 0, 393, 852, { fill: C.bg }) + statusBar(false) + glassCircle(38, 82, 22, 'chevronLeft', false) + glassCircle(355, 82, 22, 'trash', false);
  s += tile(16, 124, 48, C.kind.wifi, 'wifi', 12) + t(76, 145, 'Wi-Fi', { size: 22, weight: 800 }) + t(76, 166, 'QRコード · 2026/12/22 08:05', { size: 13, fill: C.secondary });
  s += rect(16, 188, 361, 134, { rx: 14, fill: C.card });
  [['ネットワーク名', 'Seijitsu-Guest'], ['セキュリティ', 'WPA/WPA2/WPA3'], ['パスワード', '••••••••••']].forEach(([a, b], i) => {
    const y = 220 + i * 44;
    s += t(32, y, a, { size: 15, fill: C.secondary }) + t(i === 2 ? 331 : 361, y, b, { size: 15, weight: 700, anchor: 'end' }) + (i < 2 ? line(32, y + 16, 377, y + 16) : icon('eye', 339, y - 16, 22, C.accent));
  });
  s += tagSection(16, 352, 361, ['仕事', '店']);
  s += small(16, 430, 'メモ') + rect(16, 440, 361, 72, { rx: 14, fill: C.card }) + t(32, 470, '3階 大会議室の来客用。', { size: 16 }) +
    t(16, 532, 'メモはこの端末の履歴にだけ保存されます。', { size: 12, fill: C.secondary }) + t(377, 532, '12 / 200', { size: 12, fill: C.secondary, anchor: 'end' });
  s += line(0, 640, 393, 640) + rect(16, 654, 361, 52, { rx: 14, fill: C.accentFill }) + iconLabel(196.5, 687, 'wifi', 22, 'このWi-Fiに接続', { size: 17, weight: 700, fill: '#fff' });
  [['qr', 'QRを表示'], ['copy', 'コピー'], ['share', '共有'], ['star', 'お気に入り', C.yellow]].forEach(([ic, lb, col], i) => {
    const x = 16 + i * 92.3;
    s += rect(x, 718, 84, 66, { rx: 14, fill: C.card }) + icon(ic, x + 30, 728, 24, col || C.accent) + t(x + 42, 772, lb, { size: 12, weight: 600, fill: col ? C.label : C.accent, anchor: 'middle' });
  });
  return s + L.homeIndicator(false);
}
const sheet = (y, bg) => rect(0, 0, 393, 852, { fill: 'rgba(0,0,0,0.35)' }) + rect(0, y, 393, 900, { rx: 34, fill: C.bg }) + rect(178.5, y + 8, 36, 5, { rx: 2.5, fill: C.grabber }) + (bg || '');
function sheetBar(y, title, left, right) {
  return (left ? glassCircle(38, y + 42, 22, left, false) : '') + t(196.5, y + 48, title, { size: 17, weight: 700, anchor: 'middle' }) +
    (right ? glassCircle(355, y + 42, 22, right, false, true) : '');
}
function r4() {
  const Y = 250;
  let s = r3() + sheet(Y) + sheetBar(Y, 'タグを選ぶ', null, 'check');
  s += clip(16, Y + 84, 361, 208, 14, TAGS.map((n, i) => {
    const y = Y + 84 + i * 52, on = i < 2;
    return rect(16, y, 361, 52, { fill: C.card }) + icon('tag', 32, y + 15, 22, C.accent) + t(68, y + 32, n, { size: 17 }) +
      (on ? icon('check', 335, y + 15, 22, C.accent) : '') + (i < 3 ? line(68, y + 52, 377, y + 52) : '');
  }).join(''));
  s += small(32, Y + 326, '新しいタグ') + rect(16, Y + 336, 361, 52, { rx: 14, fill: C.card }) + t(32, Y + 368, '例：出張', { size: 17, fill: C.placeholder }) +
    t(361, Y + 368, '追加', { size: 17, weight: 700, fill: C.tertiary, anchor: 'end' }) +
    t(32, Y + 412, 'タグは 20 文字まで、30 個まで作れます。', { size: 12, fill: C.secondary });
  return s + L.homeIndicator(false);
}
function r5() {
  const Y = 60, n = [12, 9, 4, 0];
  let s = r1() + sheet(Y) + sheetBar(Y, 'タグを編集', null, 'check');
  s += clip(16, Y + 84, 361, 240, 14, TAGS.map((name, i) => {
    const y = Y + 84 + i * 60;
    return rect(16, y, 361, 60, { fill: C.card }) + icon('minusCircle', 30, y + 18, 24, C.red) + t(68, y + 28, name, { size: 17 }) +
      t(68, y + 47, `${n[i]} 件`, { size: 12, fill: C.secondary }) + icon('pencil', 295, y + 19, 22, C.accent) + icon('lines', 337, y + 18, 24, C.tertiary) +
      (i < 3 ? line(68, y + 60, 377, y + 60) : '');
  }).join(''));
  s += small(32, Y + 358, '新しいタグ') + rect(16, Y + 368, 361, 52, { rx: 14, fill: C.card }) + t(32, Y + 400, '例：出張', { size: 17, fill: C.placeholder }) +
    t(361, Y + 400, '追加', { size: 17, weight: 700, fill: C.tertiary, anchor: 'end' });
  s += rect(0, 0, 393, 852, { fill: 'rgba(0,0,0,0.25)' }) + `<g filter="url(#shadowLg)">${rect(46, 560, 301, 186, { rx: 28, fill: C.sheet })}</g>` +
    t(70, 598, '「旅行」を削除しますか？', { size: 17, weight: 700 }) + t(70, 626, 'タグだけが消えます。', { size: 14, fill: C.secondary }) +
    t(70, 646, '履歴は消えません。', { size: 14, fill: C.secondary }) +
    rect(62, 678, 130, 48, { rx: 24, fill: C.fill }) + t(127, 708, 'キャンセル', { size: 16, weight: 600, anchor: 'middle' }) +
    rect(201, 678, 130, 48, { rx: 24, fill: C.fill }) + t(266, 708, '削除', { size: 16, weight: 700, fill: C.red, anchor: 'middle' });
  return s + L.homeIndicator(false);
}
function header(title, subs) {
  return t(PAD - 13, 48, title, { size: 26, weight: 800 }) + subs.map((s, i) => t(PAD - 13, 74 + i * 20, s, { size: 14, fill: C.secondary })).join('');
}
const phones = [[r1(), 'R1 一覧にタグの行'], [r2(), 'R2 「仕事」で絞り込み'], [r3(), 'R3 詳細にタグ'], [r4(), 'R4 タグを選ぶ・作る'], [r5(), 'R5 タグを編集・削除']];
const W = PAD * 2 + phones.length * W1 + (phones.length - 1) * GAP;
fs.writeFileSync(path.join(OUT, '30_history_tags.svg'), doc(W, 1092, header('30 履歴にタグ（案 R・無料）', [
  '1 件に複数のタグを付けられる。タグが 1 つもないうちは、一覧の 2 段目（タグの行）は出さない。種類・お気に入りとは「かつ」で絞り込む。']) +
  phones.map(([s, c], i) => phone(PAD + i * (W1 + GAP), OY, s, c)).join('\n'), '30 履歴にタグ'));

// ---------- iPad 11-inch landscape ----------
const PW = 1180, PH = 820;
function ipad() {
  const lw = 340, lx = 20, dx = 428, dw = 640;
  let s = rect(0, 0, PW, PH, { fill: C.bg }) + rect(0, 0, 380, PH, { fill: C.listColumn }) + line(380, 0, 380, PH);
  s += glass(lx + lw - 142, 96, 142, 44, false) + icon('share', 230, 107, 22, C.label) + icon('trash', 276, 107, 22, C.label) + icon('sidebar', 322, 107, 22, C.label);
  s += t(lx, 128, '履歴', { size: 26, weight: 800 }) + rect(lx, 156, lw, 38, { rx: 19, fill: C.fill }) + icon('search', 32, 165, 20, C.secondary) +
    t(60, 181, D.truncate('日時・種類・内容・メモ・タグで検索', 285, { size: 15 }), { size: 15, fill: C.placeholder });
  s += D.chips(lx, 206, D.CHIP_ITEMS.map(([n, , ic]) => [n, false, ic]), 374) + tagChips(lx, 248, TAGS, 0, 376);
  s += small(36, 308, '今日') + group(lx, 316, lw, [R.shop, R.wifi], 0);
  s += glassCircle(PW - 46, 118, 22, 'trash', false) + clip(dx, 222, dw, 196, 0, D.urlDetail(dx, 160, dw)) +
    tile(dx, 160, 48, C.kind.url, 'link', 12) + t(dx + 60, 181, 'URL', { size: 22, weight: 800 }) + t(dx + 60, 202, 'QRコード ・ 2026/12/22 08:12', { size: 13, fill: C.secondary });
  s += tagSection(dx, 446, dw, ['店']) + small(dx, 524, 'メモ') + rect(dx, 534, dw, 72, { rx: 14, fill: C.card }) + t(dx + 16, 564, '例：3階 会議室の来客用', { size: 16, fill: C.placeholder }) +
    icon('info', dx, 624, 16, C.secondary) + t(dx + 22, 637, '「ブラウザで開く」を押すまで通信は発生しません。', { size: 13, fill: C.secondary }) +
    rect(dx, 654, dw, 52, { rx: 14, fill: C.accentFill }) + iconLabel(dx + dw / 2, 687, 'external', 22, 'ブラウザで開く', { size: 17, weight: 700, fill: '#fff' });
  [['qr', 'QRを表示'], ['copy', 'コピー'], ['share', '共有'], ['star', 'お気に入り', C.yellow]].forEach(([ic, lb, col], i) => {
    const bw = (dw - 24) / 4, bx = dx + i * (bw + 8);
    s += rect(bx, 718, bw, 66, { rx: 14, fill: C.card }) + icon(ic, bx + bw / 2 - 12, 728, 24, col || C.accent, ic === 'star') + t(bx + bw / 2, 772, lb, { size: 13, weight: 600, fill: col ? C.label : C.accent, anchor: 'middle' });
  });
  s += t(24, 22, '9:41  12月22日(火)', { size: 13, weight: 600 }) + icon('wifi', PW - 76, 9, 17, C.label) + rect(PW - 52, 10, 25, 12, { rx: 3.5, stroke: C.label }) + rect(PW - 50, 12, 19, 8, { rx: 2, fill: C.label });
  const labels = ['スキャン', '履歴', '作成', '設定'], o = { size: 15, weight: 600 }, ws = labels.map(l => measure(l, o) + 36);
  let x = PW / 2 - ws.reduce((a, b) => a + b, 8) / 2;
  s += glass(x, 34, ws.reduce((a, b) => a + b, 8), 44, false); x += 4;
  labels.forEach((l, i) => { if (i === 1) s += rect(x, 38, ws[i], 36, { rx: 18, fill: C.tabSel }); s += t(x + ws[i] / 2, 61, l, { ...o, anchor: 'middle', fill: i === 1 ? C.accent : C.label }); x += ws[i]; });
  return s;
}
fs.writeFileSync(path.join(OUT, '31_ipad_history_tags.svg'), doc(PW + 184, PH + 230, header('31 iPad の履歴にタグ（案 R・無料）', ['左の一覧にタグの行、右の詳細にタグの欄。「タグを選ぶ」「タグを編集」は中央のシートで開く。']) +
  `<g transform="translate(92 130)">${rect(-22, -22, PW + 44, PH + 44, { rx: 40, fill: '#1C1C1E' })}${clip(0, 0, PW, PH, 20, ipad())}</g>` +
  t(92 + PW / 2, PH + 200, '「店」で絞り込み、1 件を開いたところ', { size: 18, weight: 700, anchor: 'middle', fill: C.caption }), '31 iPad の履歴にタグ'));
console.log('ok');
