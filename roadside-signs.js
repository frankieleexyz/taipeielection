/* 路邊競選看板、直幅、布條、旗幟（墨線風格，向量繪製）
   版型參考實拍照片：鷹架大看板＋投射燈、格紋與圓點底、紅白對半直幅、綁繩布條、圈起來的號次。
   標語、號次、主視覺色依「女性候選人彙整表」逐一對應；人物為示意，不畫特定候選人的長相。 */
window.ROADSIGNS = (() => {
  const INK = '#0b0b10', W = '#fff', PK = '#ee7fae', HOT = '#d63a7c', RED = '#d5343f', BL = '#4b82d4', SKY = '#a9d3f2', PU = '#a27acb', GR = '#58ad63', TE = '#35b8b4', YE = '#f5cf4a';
  let seed = 5; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, j = a => (rnd() - .5) * 2 * a;
  let uid = 0;

  /* 手繪感折線：把直線切小段加上抖動，不用 SVG 濾鏡，捲動時較省效能 */
  const rough = (pts, close = true, a = 1.1) => {
    const out = [], n = pts.length; let wx = 0, wy = 0;
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n], k = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7));
      for (let q = 0; q < k; q++) { wx = wx * .7 + j(a * .6); wy = wy * .7 + j(a * .6); out.push(`${(x1 + (x2 - x1) * q / k + wx).toFixed(1)} ${(y1 + (y2 - y1) * q / k + wy).toFixed(1)}`); }
    }
    if (!close) out.push(pts[n - 1].join(' '));
    return 'M' + out.join('L') + (close ? 'Z' : '');
  };
  const ln = (w, f = W) => `fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const box = (x, y, w, h, f = W, sw = 5) => `<path d="${rough([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])}" ${ln(sw, f)}/>`;
  const line = (pts, sw = 4) => `<path d="${rough(pts, false)}" ${ln(sw, 'none')}/>`;

  /* 文字：粗體＋選用描邊；v 為直排 */
  const FONT = 'font-family="Iansui, Noto Sans TC, sans-serif"';
  const T = (x, y, t, fs, f = INK, o = {}) => {
    const st = o.out ? `stroke="${o.out}" stroke-width="${fs * .19}" paint-order="stroke" stroke-linejoin="round"` : `stroke="${f}" stroke-width="${fs * .055}"`;
    const base = `font-size="${fs}" fill="${f}" ${FONT} ${st}`;
    const bold = o.out ? `<g font-size="${fs}" fill="${f}" ${FONT} stroke="${f}" stroke-width="${fs * .055}">@</g>` : '';
    const one = o.v ? [...t].map((c, i) => `<text x="${x}" y="${(y + i * fs * 1.1).toFixed(1)}" text-anchor="middle">${c}</text>`).join('') : `<text x="${x}" y="${y}" text-anchor="${o.a || 'start'}">${t}</text>`;
    return `<g ${base}>${one}</g>${bold.replace('@', one)}`;
  };
  const NUM = (x, y, n, r, c = RED, bg = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}" stroke="${c}" stroke-width="${r * .17}"/>` + T(x, y + r * .42, n, r * (String(n).length > 1 ? 1.08 : 1.3), c, { a: 'middle' });
  const CHECK = (x, y, s, c = RED) => `<path d="M${x} ${y}h${s}v${s}h${-s}Z" fill="${W}" stroke="${INK}" stroke-width="2"/><path d="M${x + s * .18} ${y + s * .45}L${x + s * .45} ${y + s * .78}L${x + s * 1.1} ${y - s * .15}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* 示意人物半身像，(x, y) 為下緣中心。hair：0 長髮 1 短髮 2 馬尾；act：palm 伸掌、fist 握拳、mic 拿麥克風、fold 交握 */
  const BUST = (x, y, k, { hair = 0, coat = W, act = '' } = {}) => {
    const back = [`M-30 -72Q-36 -138 0 -140Q36 -138 30 -72L34 -38H-34Z`, `M-29 -84Q-34 -139 0 -140Q34 -139 29 -84Q20 -74 0 -74Q-20 -74 -29 -84Z`, `M-27 -92Q-32 -139 0 -140Q32 -139 27 -92Q40 -84 37 -46Q27 -54 22 -80H-22Z`][hair];
    const arm = { palm: `<path d="M40 -8Q66 -36 60 -76" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M40 -8Q66 -36 60 -76" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/><path d="M47 -82L40 -106M54 -86L52 -114M62 -86L65 -113M69 -82L77 -104M47 -76L34 -86" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><circle cx="58" cy="-77" r="15" ${ln(4)}/><path d="M47 -82L40 -106M54 -86L52 -114M62 -86L65 -113M69 -82L77 -104M47 -76L34 -86" fill="none" stroke="${W}" stroke-width="6.5" stroke-linecap="round"/>`,
      fist: `<path d="M40 -6Q68 -26 58 -60" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M40 -6Q68 -26 58 -60" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/><rect x="43" y="-90" width="28" height="27" rx="9" ${ln(4)}/><path d="M50 -89V-77M57 -90V-77M64 -89V-77" ${ln(2.4, 'none')}/>`,
      mic: `<path d="M42 -4Q56 -24 32 -48" fill="none" stroke="${INK}" stroke-width="23" stroke-linecap="round"/><path d="M42 -4Q56 -24 32 -48" fill="none" stroke="${coat}" stroke-width="15" stroke-linecap="round"/><path d="M34 -46L20 -70" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="17" cy="-75" r="9" fill="${INK}"/><circle cx="33" cy="-52" r="11" ${ln(4)}/>`,
      fold: `<path d="M-40 -4Q-20 -28 0 -22Q20 -28 40 -4" fill="none" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-20" rx="15" ry="10" ${ln(3.6)}/>` }[act] || '';
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${back}" fill="${INK}"/><path d="M-52 0Q-52 -46 -20 -52L0 -42L20 -52Q52 -46 52 0Z" ${ln(4.5, coat)}/><path d="M-10 -70V-52L0 -38L10 -52V-70Z" ${ln(3.6)}/><path d="M-20 -52L-12 -18L0 -38L12 -18L20 -52" ${ln(3.6, coat === W ? '#e9e9ee' : W)}/>
      <path d="M-22 -104Q-21 -70 0 -68Q21 -70 22 -104Q8 -108 3 -122Q-6 -106 -22 -104Z" ${ln(3.6)}/><circle cx="-8" cy="-95" r="2.6" fill="${INK}"/><circle cx="10" cy="-95" r="2.6" fill="${INK}"/><path d="M-7 -84Q1 -75 10 -84" ${ln(3, 'none')}/><circle cx="-14" cy="-87" r="3.6" fill="${PK}" opacity=".7"/><circle cx="16" cy="-87" r="3.6" fill="${PK}" opacity=".7"/>${arm}</g>`;
  };

  /* 底紋 */
  const clipTo = (x, y, w, h, inner) => { const id = 'rs' + uid++; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const checker = (x, y, w, h, c, q = 26) => { let o = ''; for (let r = 0; r * q < h; r++) for (let i = r % 2; i * q < w; i += 2) o += `M${x + i * q} ${y + r * q}h${q}v${q}h${-q}Z`; return `<path d="${o}" fill="${c}"/>`; };
  const spots = (x, y, w, h, c, n = 26) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${(x + rnd() * w).toFixed(0)}" cy="${(y + rnd() * h).toFixed(0)}" r="${(1.5 + rnd() * 5).toFixed(1)}" fill="${c}"/>`; return o; };
  const rays = (x, y, w, h, c) => { let o = ''; for (let i = 0; i < 12; i += 2) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283, R = w + h; o += `M${x + w / 2} ${y + h / 2}L${(x + w / 2 + Math.cos(a) * R).toFixed(0)} ${(y + h / 2 + Math.sin(a) * R).toFixed(0)}L${(x + w / 2 + Math.cos(b) * R).toFixed(0)} ${(y + h / 2 + Math.sin(b) * R).toFixed(0)}Z`; } return `<path d="${o}" fill="${c}"/>`; };

  /* 支架：H 為整體高度（地面在 y = H） */
  const legs = (xs, y, H) => xs.map(x => box(x - 5, y, 10, H - y, W, 4)).join('');
  const lamp = x => `<path d="M${x} 24V8Q${x} 3 ${x + 8} 4L${x + 14} 6" ${ln(3.6, 'none')}/><path d="M${x + 10} 0L${x + 28} 8L${x + 20} 19L${x + 6} 11Z" ${ln(3.2, INK)}/>`;
  const svg = (w, H, inner) => `<svg viewBox="0 0 ${w} ${H}" aria-hidden="true">${inner}</svg>`;

  /* 大看板：鷹架腳＋投射燈 */
  const board = (w, h, bg, draw, o = {}) => { const top = 24, H = o.H || 400 + h, x = 6, iw = w - 12;
    return { w, h: H, svg: svg(w, H, legs([w * .2, w * .8], top + h, H) + line([[w * .2, top + h + 60], [w * .8, top + h + 130]], 3.4) + line([[w * .8, top + h + 60], [w * .2, top + h + 130]], 3.4)
      + [.2, .5, .8].map(p => lamp(w * p - 12)).join('') + `<rect x="${x}" y="${top}" width="${iw}" height="${h}" fill="${bg}"/>` + clipTo(x, top, iw, h, draw(x, top, iw, h)) + `<path d="${rough([[x, top], [x + iw, top], [x + iw, top + h], [x, top + h]])}" ${ln(6, 'none')}/>`) }; };
  /* 直幅：掛在單柱上 */
  const tall = (w, h, bg, draw, H = 590) => { const top = 18, x = 22, iw = w - 28;
    return { w, h: H, svg: svg(w, H, box(6, 4, 10, H - 4, W, 4) + line([[12, top - 4], [w - 2, top - 4]], 6) + line([[12, top + h + 4], [w - 2, top + h + 4]], 5) + `<rect x="${x}" y="${top}" width="${iw}" height="${h}" fill="${bg}"/>` + clipTo(x, top, iw, h, draw(x, top, iw, h)) + `<path d="${rough([[x, top], [x + iw, top], [x + iw, top + h], [x, top + h]])}" ${ln(5.5, 'none')}/>`) }; };
  /* 布條：四角綁繩，掛在兩根竿子間，布面微垂 */
  const cloth = (w, h, bg, draw, H = 520) => { const x = 34, iw = w - 68, top = 22, sag = 9, id = 'rs' + uid++;
    const d = `M${x} ${top}Q${x + iw / 2} ${top + sag * 2} ${x + iw} ${top}L${x + iw - 4} ${top + h}Q${x + iw / 2} ${top + h + sag * 2} ${x + 4} ${top + h}Z`;
    const pin = (px, py) => `<circle cx="${px}" cy="${py}" r="4" ${ln(2.6)}/>`;
    return { w, h: H, svg: svg(w, H, legs([10, w - 10], 2, H) + line([[10, 14], [x + 8, top + 10]], 3.4) + line([[10, top + h + 12], [x + 10, top + h - 8]], 3.4) + line([[w - 10, 14], [x + iw - 8, top + 10]], 3.4) + line([[w - 10, top + h + 12], [x + iw - 10, top + h - 8]], 3.4)
      + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${bg}"/><g clip-path="url(#${id})">${draw(x, top + sag, iw, h)}</g><path d="${d}" ${ln(5.5, 'none')}/>` + pin(x + 9, top + 11) + pin(x + iw - 9, top + 11) + pin(x + 12, top + h - 7) + pin(x + iw - 12, top + h - 7)) }; };
  /* 一排關東旗：[標語, 號次, 旗色, 字色] */
  const flags = list => { const gap = 74, w = list.length * gap + 8, H = 300;
    return { w, h: H, low: true, svg: svg(w, H, list.map(([t, n, bg, f = W], i) => { const x = 10 + i * gap, fs = Math.min(27, 152 / (t.length * 1.1)), y0 = 70 + (152 - t.length * fs * 1.1) / 2 + fs * .82;
      return `${line([[x, H], [x, 6]], 5)}<g class="rs-fl" style="animation-delay:${-i * .7}s"><path d="M${x} 14Q${x + 28} 8 ${x + 55} 15Q${x + 60} 120 ${x + 54} 232Q${x + 28} 225 ${x} 232Z" ${ln(4.5, bg)}/>${NUM(x + 28, 42, n, 17, f === W ? RED : f)}${T(x + 28, y0, t, fs, f, { v: 1 })}</g>`; }).join('')) }; };
  /* ---- 各款文宣（標語／號次／主色皆依彙整表）---- */
  const S = {
    jie: () => board(430, 178, PK, (x, y, w, h) => checker(x, y, w, h, '#e66a9d') + BUST(x + w - 70, y + h, 1.08, { hair: 1 }) + `<rect x="${x + 16}" y="${y + 18}" width="222" height="40" fill="${W}"/>` + T(x + 26, y + 48, '台北有姐 服務有解', 24.5, HOT) + T(x + 16, y + 100, '瑩向新未來', 34, W, { out: INK }) + T(x + 80, y + 152, '下一代更有解', 34, W, { out: INK }) + NUM(x + 42, y + 142, 16, 25, HOT)),
    stand: () => tall(176, 356, W, (x, y, w, h) => `<rect x="${x + w * .54}" y="${y}" width="${w}" height="${h}" fill="${RED}"/>` + T(x + w - 28, y + 46, '為你挺身而出', 39, W, { v: 1 }) + BUST(x + 50, y + h, 1.06, { hair: 1, coat: '#8d2230', act: '' }) + T(x + 34, y + 44, '議會新女力', 27, INK, { v: 1 }) + ''),
    guard: () => board(440, 178, W, (x, y, w, h) => `<rect x="${x}" y="${y + 100}" width="${w}" height="80" fill="${SKY}"/>` + BUST(x + 68, y + h, 1.06, { hair: 2, act: 'fist' }) + T(x + 162, y + 52, '你看我長大', 33, '#2f66bd') + T(x + 162, y + 90, '換我守護你', 33, '#2f66bd') + NUM(x + w - 46, y + 52, 7, 33) + CHECK(x + 152, y + 125, 20) + T(x + 181, y + 145, '八年服務資歷 社福即戰力', 20, INK)),
    keep: () => cloth(470, 118, PK, (x, y, w, h) => BUST(x + 62, y + h + 6, .84, { hair: 2 }) + NUM(x + 158, y + 56, 12, 32, INK, PK) + T(x + 206, y + 52, '拚連任', 45, RED, { out: W }) + T(x + 206, y + 98, '繼續服務', 35, INK)),
    care: () => board(400, 178, PU, (x, y, w, h) => `<path d="M${x + w * .62} ${y}L${x + w} ${y}V${y + h}H${x + w * .4}Z" fill="#e6df7d"/>` + NUM(x + 40, y + 42, 4, 25) + T(x + 78, y + 58, '慈續服務', 42, W, { out: INK }) + T(x + 22, y + 128, '最貼心', 48, W, { out: INK }) + BUST(x + w - 78, y + h, 1.08, { hair: 2, act: '' })),
    four: () => cloth(480, 112, TE, (x, y, w, h) => BUST(x + 60, y + h + 6, .82, { hair: 0 }) + NUM(x + 156, y + 54, 4, 34) + T(x + 204, y + 48, '堅持四年', 41, W, { out: INK }) + T(x + 224, y + 96, '怡直都在', 41, W, { out: INK })),
    horse: () => tall(164, 350, '#cfd3f3', (x, y, w, h) => `<rect x="${x}" y="${y + h - 46}" width="${w}" height="46" fill="${PU}"/>` + T(x + 34, y + 38, '馬上有改變', 29, '#5c3f95', { v: 1 }) + NUM(x + w - 36, y + 38, 6, 24) + BUST(x + w - 52, y + h - 46, .9, { hair: 0, coat: BL }) + T(x + w / 2, y + h - 13, '年輕有戰力', 25, W, { a: 'middle' })),
    market: () => tall(164, 350, W, (x, y, w, h) => `<rect x="${x}" y="${y + h - 120}" width="${w}" height="120" fill="${PK}"/>` + T(x + 34, y + 38, '菜市場的女兒', 29, HOT, { v: 1 }) + NUM(x + w - 38, y + 40, 12, 26, HOT) + BUST(x + w - 52, y + h, 1, { hair: 2, act: '' })),
    voice: () => board(420, 178, RED, (x, y, w, h) => spots(x + w * .35, y, w * .65, h, INK, 34) + `<path d="M${x} ${y}H${x + w * .3}L${x + w * .42} ${y + h}H${x}Z" fill="${PK}"/>` + BUST(x + 84, y + h, 1.12, { hair: 0, coat: '#c9ccd6', act: 'mic' }) + NUM(x + 200, y + 40, 1, 25) + T(x + 166, y + 130, '葳您發聲', 57, W, { out: INK })),
    fang: () => tall(170, 350, W, (x, y, w, h) => rays(x, y, w, h, '#b9dfb0') + T(x + w - 34, y + 44, '問政有芳', 33, '#2f7d3c', { v: 1, out: W }) + T(x + 34, y + 82, '邁向前方', 33, '#2f7d3c', { v: 1, out: W }) + `<rect x="${x}" y="${y + h - 118}" width="${w}" height="118" fill="${GR}"/>` + BUST(x + w / 2 - 14, y + h, .86, { hair: 0, coat: '#5b4a4e' }) + NUM(x + w - 28, y + h - 90, 10, 20)),
    mom: () => board(430, 178, W, (x, y, w, h) => `<path d="M${x} ${y + 60}Q${x + w * .3} ${y + 30} ${x + w * .5} ${y + 84}T${x + w} ${y + 70}V${y}H${x}Z" fill="${PK}"/>` + BUST(x + 74, y + h, 1.1, { hair: 1, coat: BL }) + T(x + 146, y + 52, '三個孩子的媽媽', 35, W, { out: INK }) + T(x + 158, y + 112, '為了孩子挺身衝', 31, INK) + T(x + 158, y + 156, '一路為你拼到底', 31, HOT) + ''),
    law: () => cloth(480, 116, '#f9c4d8', (x, y, w, h) => BUST(x + 60, y + h + 6, .84, { hair: 1, coat: '#33333d' }) + T(x + 128, y + 52, '婦幼律師', 42, HOT) + NUM(x + w - 48, y + 54, 9, 32) + T(x + 128, y + 98, '為您發聲', 42, INK)),
    doctor: () => board(410, 178, PK, (x, y, w, h) => rays(x, y, w, h, '#f5a8c6') + BUST(x + w - 72, y + h, 1.1, { hair: 1, coat: W, act: '' }) + NUM(x + 42, y + 44, 13, 26) + T(x + 84, y + 62, '送醫師', 48, W, { out: INK }) + T(x + 84, y + 116, '進議會', 48, W, { out: INK }) + `<rect x="${x + 14}" y="${y + 132}" width="236" height="34" fill="${W}"/>` + T(x + 24, y + 158, '用欣守護下一岱', 27, HOT)),
    kids: () => board(420, 178, '#f9c4d8', (x, y, w, h) => `<path d="M${x} ${y + 120}Q${x + w * .3} ${y + 96} ${x + w * .6} ${y + 124}T${x + w} ${y + 112}V${y + h}H${x}Z" fill="${HOT}"/>` + BUST(x + w - 72, y + h, 1.1, { hair: 0, coat: W }) + NUM(x + 40, y + 48, 6, 26) + T(x + 78, y + 66, '守護婦幼', 47, HOT, { out: W }) + T(x + 22, y + 158, '教育優先', 43, W)),
    flower: () => tall(164, 350, PK, (x, y, w, h) => spots(x, y, w, h, '#f9c4d8', 40) + T(x + 36, y + 48, '民主之花', 38, W, { v: 1, out: INK }) + T(x + w - 36, y + 108, '新女力', 34, W, { v: 1, out: INK }) + NUM(x + w - 36, y + 42, 6, 26) + BUST(x + w / 2, y + h, .98, { hair: 0 })),
    power: () => cloth(470, 112, '#f9c4d8', (x, y, w, h) => BUST(x + w - 66, y + h + 6, .82, { hair: 2, coat: GR }) + NUM(x + 48, y + 54, 2, 32) + T(x + 92, y + 68, '台灣新女力', 37, HOT, { out: W })),
    girl: () => board(420, 168, HOT, (x, y, w, h) => checker(x, y, w, h, '#e45c94', 30) + BUST(x + 74, y + h, 1.04, { hair: 2, act: '' }) + T(x + 146, y + 66, '咱新莊a', 43, W, { out: INK }) + T(x + 146, y + 120, '查某囝', 49, W, { out: INK }) + NUM(x + w - 44, y + 122, 10, 27)),
    mommy: () => tall(160, 340, '#f9c4d8', (x, y, w, h) => `<circle cx="${x + w / 2}" cy="${y + h - 70}" r="84" fill="${W}"/>` + T(x + 34, y + 42, '美人瑜媽媽', 31, HOT, { v: 1 }) + NUM(x + w - 36, y + 40, 7, 25) + BUST(x + w - 56, y + h, 1, { hair: 0, coat: PK })),
    // 關東旗依選區分組
    fSongshan: () => flags([['唯一璇擇', 12, HOT], ['挺認真的', 10, W, HOT]]),
    fDaan: () => flags([['真速配', 10, W, HOT]]),
    fShilin: () => flags([['事事有潔', 3, HOT]]),
    fNeihu: () => flags([['和你站同邊', 8, PK, INK]]),
    fSanchong: () => flags([['執得選擇', 2, HOT]]),
    fBanqiao: () => flags([['板橋及時宇', 6, TE, INK]]),
    fSanying: () => flags([['做就對了', 8, BL]]),
    fYonghe: () => flags([['用興就對了', 1, GR]]),
    fXizhi: () => flags([['挺美的', 6, HOT], ['做事的人', 5, BL], ['竹音在', 8, RED]]),
    fTamsui: () => flags([['最實在', 3, GR]]),
  };
  /* 各段配置：依內文主題挑選，由左至右 */
  /* 選區路牌：PLAN 裡以「@選區」表示，立在該區文宣前面 */
  const plate = t => { const fs = 27, w = [...t].length * fs + 34, H = 236;
    return { w, h: H, low: true, plate: true, svg: svg(w, H, legs([w / 2], 54, H) + `<path d="${rough([[4, 6], [w - 4, 6], [w - 4, 56], [4, 56]])}" ${ln(5, '#2f7d5b')}/>` + T(w / 2, 41, t, fs, W, { a: 'middle' })) }; };
  const make = id => id[0] === '@' ? plate(id.slice(1)) : S[id]();

  /* 每段路的文宣與背景地標（roadtrip-journey.js 的 MARKS）同選區；沒有地標的選區接在鄰近路段。
     low 只用在開場（標題畫面放矮旗），before 為行駛路段，after 為停站後右側 */
  const PLAN = {
    heads: { low: ['@松山・信義', 'fSongshan'], before: ['@大安・文山', 'fDaan'], after: [] },                          // 台北 101
    names: { before: ['@中山・大同', 'fang', 'voice', 'keep'] },                                                      // 圓山大飯店
    extra: { before: ['@士林・北投', 'fShilin', 'jie', 'stand', 'guard'], after: ['care'] },                          // 兒童新樂園
    voters: { before: ['@中正・萬華', 'horse', 'market', '@內湖・南港', 'fNeihu', 'doctor'], after: [] },             // 饒河彩虹橋
    career: { before: ['@三重・蘆洲', 'fSanchong', 'mom'], after: ['@新莊', 'girl'] },                                // 新北大橋
    style: { before: ['@中正・萬華', 'four', '@土城・樹林・三鶯', 'flower', 'fSanying', '@板橋', 'fBanqiao'], after: [] },   // 新北市政府
    topics: { before: ['@中和', 'law', '@新店', 'mommy', 'kids'], after: ['@永和', 'fYonghe'] },                              // 碧潭吊橋
    gender: { before: ['@汐止・金山・萬里', 'fXizhi'], after: [] },                                           // 野柳女王頭
    ending: { before: ['@淡水・三芝', 'fTamsui', '@林口・五股・泰山', 'power'] }                                      // 淡水情人橋
  };
  const css = `.jr-signs { position: absolute; left: 0; top: 0; } .jr-sign { position: absolute; } .jr-sign svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .rs-fl { transform-box: fill-box; transform-origin: 0 50%; animation: rsFl 2.8s ease-in-out infinite alternate; } @keyframes rsFl { from { transform: skewY(-2deg) scaleX(.95); } to { transform: skewY(2.4deg) scaleX(1.02); } }
  @media (prefers-reduced-motion: reduce) { .rs-fl { animation: none; } }`;
  return { S, make, PLAN, css };
})();
