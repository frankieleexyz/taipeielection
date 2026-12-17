/* 性別比例：選區地圖與長條圖 */
(function infoCharts() {
  const sec = $('#info'); if (!sec) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const svg = (box, w, h) => el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img' }, box);
  const tip = $('#infoTip');
  function showTip(html, ev) {
    tip.innerHTML = html; tip.classList.add('on');
    const r = sec.getBoundingClientRect(); let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
    if (x + tip.offsetWidth > r.width - 10) x -= tip.offsetWidth + 28;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }
  const hideTip = () => tip.classList.remove('on');
  const hover = (node, html) => { node.addEventListener('mousemove', ev => showTip(html, ev)); node.addEventListener('mouseleave', hideTip); };

  const F = '#d63a7c', M = '#0b0b10', FM = ['女', '男'];
  const fmLegend = id => { $(id).innerHTML = [F, M].map((c, i) => `<span><i style="background:${c}"></i>${FM[i]}</span>`).join(''); };
  const pct = (f, n) => (Math.round(f / n * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%';
  const fmTip = (n, area, f, m) => `<b>${n}</b><br>${area}<br><i style="background:${F}"></i>女　${f} 人<br><i style="background:#9a9aa2"></i>男　${m} 人`;
  function sbar(s, segs, { BW, top, h }) {
    const tot = segs.reduce((a, x) => a + x.v, 0), gg = el('g', { class: 'grow' }, s), rects = []; let x = 0;
    segs.forEach((g, i) => {
      const w = BW * g.v / tot;
      const r = el('rect', { class: 'seg', x: x + (i ? 1 : 0), y: top, width: Math.max(0, w - (i ? 1 : 0) - (i < segs.length - 1 ? 1 : 0)), height: h, rx: 3, fill: g.c }, gg);
      hover(r, g.tip); rects.push(r);
      const t = el('text', { x: g.end ? x + w - 12 : x + 12, y: top + h / 2 + 5, 'text-anchor': g.end ? 'end' : 'start', class: 'pop', style: `fill:${g.ink || '#fff'};font-size:14px;pointer-events:none` }, s);
      t.innerHTML = `${g.n}<tspan dx="6" style="font-weight:700">${g.v}</tspan>${g.sub ? `<tspan dx="2">${g.sub}</tspan>` : ''}`;
      x += w;
    });
    return rects;
  }

  (function city() {
    fmLegend('#cityLegend');
    const f = 81, m = 126, W = 1000, BW = W, h = 60, T1 = 66, T2 = 146, h2 = 30;
    const tipF = '<b>女</b><br>臺北　38 人<br>新北　43 人', tipM = '<b>男</b><br>臺北　59 人<br>新北　67 人';
    const P = [['民進黨', 31, 31], ['國民黨', 23, 47], ['無黨籍', 11, 27], ['其他小黨', 9, 16], ['民眾黨', 7, 6]];
    const TINT = ['#2e9e4f', '#3c64c8', '#7a7a7a', '#c08a3e', '#29b6b6'];
    const s = svg($('#chCity'), W, T2 + h2 + 52), wf = BW * f / (f + m);
    sbar(s, [{ n: '女', v: f, c: F, tip: tipF, sub: `人（佔 ${pct(f, f + m)}）` }, { n: '男', v: m, c: M, tip: tipM, ink: '#ddd', end: true, sub: `人（佔 ${pct(m, f + m)}）` }], { BW, top: T1, h });
    el('path', { class: 'pop', d: `M0.5 26V20H${W / 2 - 56}M${W / 2 + 56} 20H${W - .5}V26`, stroke: '#888', fill: 'none', 'stroke-width': 1.2 }, s);
    const tt = el('text', { x: W / 2, y: 25, 'text-anchor': 'middle', class: 'lbl pop', style: 'font-size:15px' }, s); tt.innerHTML = `共 <tspan style="font-weight:700;fill:#fff">${f + m}</tspan> 人`;
    el('line', { x1: BW / 2, x2: BW / 2, y1: T1 - 6, y2: T1 + h + 4, stroke: '#fff', 'stroke-dasharray': '3 3', class: 'pop', 'pointer-events': 'none' }, s);
    el('text', { x: BW / 2, y: T1 + h + 20, 'text-anchor': 'middle', class: 'pop' }, s).textContent = '50%';
    const by = T1 + h + 9;
    el('path', { class: 'pop', d: `M0.5 ${by - 4}V${by}H${wf - .5}V${by - 4}`, stroke: F, fill: 'none', 'stroke-width': 1.2 }, s);
    const gg = el('g', { class: 'grow' }, s); let x = 0;
    P.forEach(([n, ff, mm], i) => {
      const w = wf * ff / f, cx = x + w / 2, ink = '#fff';
      const r = el('rect', { class: 'seg', x: x + (i ? 1 : 0), y: T2, width: w - (i ? 1 : 0) - (i < P.length - 1 ? 1 : 0), height: h2, rx: 2, fill: TINT[i] }, gg);
      hover(r, `<b>${n}</b><br>${n === '無黨籍' ? '' : '該黨'}女性比例　${pct(ff, ff + mm)}`);
      el('text', { x: cx, y: T2 + h2 / 2 + 5, 'text-anchor': 'middle', class: 'pop', style: `fill:${ink};font-size:13px;font-weight:700;pointer-events:none` }, s).textContent = ff;
      const ly = T2 + h2 + (i % 2 ? 36 : 18);
      el('line', { x1: cx, x2: cx, y1: T2 + h2 + 2, y2: ly - 12, stroke: '#666', class: 'pop' }, s);
      el('text', { x: cx, y: ly, 'text-anchor': 'middle', class: 'lbl pop', style: 'font-size:12px' }, s).textContent = n;
      x += w;
    });
    // 水彩效果
    s.insertAdjacentHTML('afterbegin', `<defs><filter id="barWc" x="-2%" y="-20%" width="104%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`);
    s.querySelectorAll('g.grow').forEach(g => g.setAttribute('filter', 'url(#barWc)'));
  })();

  const DIST = [['北1', '北投、士林', 9, 11], ['北2', '內湖、南港', 5, 8], ['北3', '松山、信義', 4, 9], ['北4', '中山、大同', 7, 7], ['北5', '中正、萬華', 5, 9], ['北6', '大安、文山', 6, 12], ['北7', '臺北市平地原住民', 1, 1], ['北8', '臺北市山地原住民', 1, 2],
      ['新1', '石門、三芝、淡水、八里', 2, 3], ['新2', '林口、五股、泰山', 3, 4], ['新3', '新莊', 5, 7], ['新4', '蘆洲、三重', 7, 10], ['新5', '板橋', 6, 6], ['新6', '中和', 4, 5], ['新7', '永和', 1, 4], ['新8', '樹林、鶯歌、土城、三峽', 4, 8], ['新9', '新店、深坑、石碇、坪林、烏來', 2, 7], ['新10', '平溪、瑞芳、雙溪、貢寮', 1, 0], ['新11', '金山、萬里、汐止', 4, 5], ['新12', '新北市平地原住民', 2, 5], ['新13', '新北市山地原住民', 2, 4]];
  const cityOf = c => c[0] === '北' ? '台北' : '新北', noOf = c => c.slice(1) + '區', distName = c => cityOf(c) + noOf(c);   // 北1 → 台北1區
  let mapHL = () => {};
  const IND = ['北7', '北8', '新12', '新13'];
  const hl = c => { mapHL(c); sec.classList.toggle('hl-on', !!c); sec.querySelectorAll('[data-d]').forEach(e => e.classList.toggle('hl', e.dataset.d === c)); };
  const link = (node, c) => { node.dataset.d = c; node.addEventListener('mouseenter', () => hl(c)); node.addEventListener('mouseleave', () => hl(null)); };

  (function map() {
    const AVG = 81 / 207 * 100;
    const BINS = [[-1, 30, '#86c6cc', '≤ 30%'], [30, 35, '#a3c98b', '≤ 35%'], [35, 40, '#f0d37e', '≤ 40%'], [40, 50, '#eda76d', '≤ 50%'], [50, 101, '#de7f7c', '> 50%']];
    const col = v => { v = Math.round(v * 10) / 10; return BINS.find(b => v > b[0] && v <= b[1])[2]; };
    $('#mapScale').innerHTML = '<p style="margin:0 0 8px;color:#ddd;font-size:13px">女性候選人比例<br><small style="color:#888">雙北平均 ' + AVG.toFixed(1) + '%</small></p>' + BINS.slice().reverse().map(b => `<div><i style="background:${b[2]}"></i>${b[3]}</div>`).join('');
    const by = Object.fromEntries(DIST.map(r => [r[0], r]));
    const val = c => { const [, , f, m] = by[c]; return f / (f + m) * 100; };
    $('#mapInd').innerHTML = IND.map(c => `<div class="map-tile${val(c) <= 100.05 ? ' lt' : ''}" data-k="${c}" style="background:${col(val(c))}"><b>${Math.round(val(c))}%</b><span>${distName(c)}<br>${by[c][1].replace(/^..市/, '')}</span></div>`).join('');
    $$('#mapInd .map-tile').forEach(t => { const c = t.dataset.k, [, n, f, m] = by[c]; link(t, c); hover(t, fmTip(distName(c), n, f, m)); });
    loadJSON('data/shuangbei-map.json').then(M => {
      const s = svg($('#chMap'), M.w, M.h);
      const WC = (id, region) => `<filter id="${id}" ${region} color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>`;
      s.insertAdjacentHTML('beforeend', `<defs>${WC('mapWc', 'x="-3%" y="-3%" width="106%" height="106%"')}</defs>`);
      const layer = () => { const l = svg($('#chMap'), M.w, M.h); l.removeAttribute('role'); l.classList.add('mp-layer'); return l; };
      const keys = Object.keys(M.d);
      keys.forEach((c, i) => {
        const [, n, f, m] = by[c];
        const xy = M.d[c].fill.match(/-?[\d.]+/g).map(Number), xs = xy.filter((_, k) => k % 2 === 0), ys = xy.filter((_, k) => k % 2);
        const PADM = 8, bx = Math.floor(Math.min(...xs)) - PADM, by0 = Math.floor(Math.min(...ys)) - PADM, bw = Math.ceil(Math.max(...xs)) + PADM - bx, bh = Math.ceil(Math.max(...ys)) + PADM - by0;
        const box = layer(); box.classList.add('mp-box'); box.setAttribute('viewBox', `${bx} ${by0} ${bw} ${bh}`);
        Object.assign(box.style, { left: bx / M.w * 100 + '%', top: by0 / M.h * 100 + '%', width: bw / M.w * 100 + '%', height: bh / M.h * 100 + '%' });
        box.innerHTML = `<defs>${WC(`mapWc${i}`, `filterUnits="userSpaceOnUse" x="${bx}" y="${by0}" width="${bw}" height="${bh}"`)}</defs>`;
        const g = el('g', { filter: `url(#mapWc${i})` }, box);
        const p = el('path', { class: 'mp', d: M.d[c].fill, fill: col(val(c)), stroke: col(val(c)), 'stroke-width': .6 }, g);
        box.style.transitionDelay = (i * .05) + 's';
        link(p, c); hover(p, fmTip(distName(c), n, f, m));
      });
      const edgeG = el('g', { filter: 'url(#mapWc)' }, layer());
      keys.forEach(c => el('path', { class: 'mp-edge', d: M.d[c].edge }, edgeG));
      const lift = el('g', { class: 'mp-lift', filter: 'url(#mapWc)' }, layer()), top = layer();
      mapHL = c => {
        lift.replaceChildren();
        if (!c || !M.d[c]) return;
        const [x, y] = M.d[c].c, g = el('g', { class: 'mp-pop', style: `transform-origin:${x}px ${y}px` }, lift);
        el('path', { d: M.d[c].fill, fill: col(val(c)) }, g);
        el('path', { class: 'mp-ring-bg', d: M.d[c].edge }, g);
        el('path', { class: 'mp-ring', d: M.d[c].edge }, g);
        requestAnimationFrame(() => g.classList.add('on'));
      };
      const K = .9;   // 標示大小
      // 標示位置 [x, y, 拆兩行]
      const LABEL = { '新1': [176, 80], '新2': [120, 198], '新3': [54, 242], '新4': [168.5, 222], '新5': [151.8, 259.5], '新6': [174.6, 283.5], '新7': [206, 319], '新11': [289, 114],
        '北1': [208, 156], '北2': [260, 202], '北3': [239, 245.5, 1], '北4': [201.2, 218], '北5': [185.5, 246], '北6': [242, 286] };
      const LEAD = { '新3': [120, 251, 73, 242], '新7': [193.8, 266.9, 204, 305] };   // 窄選區拉線標示
      keys.forEach(c => {
        const [x, y, two] = LABEL[c] || M.d[c].c, ld = LEAD[c];
        if (ld) { el('line', { x1: ld[0], y1: ld[1], x2: ld[2], y2: ld[3], stroke: '#3d0c2f', 'stroke-width': .8, 'pointer-events': 'none' }, top); el('circle', { cx: ld[0], cy: ld[1], r: 1.8, fill: '#3d0c2f', 'pointer-events': 'none' }, top); }
        const lt = val(c) <= 100.05 ? ' lt' : '';
        const text = (cls, size, dy, str) => { el('text', { class: cls + lt, x, y: y + dy * K, style: `font-size:${size * K}px;stroke-width:${3 * K}px`, 'data-d': c }, top).textContent = str; };
        if (two) { text('mp-lbl code', 9, -11.6, cityOf(c)); text('mp-lbl code', 9, -2.4, noOf(c)); }
        else text('mp-lbl code', 9, -6, distName(c));
        text('mp-lbl', 11, two ? 10.4 : 7, Math.round(val(c)) + '%');
      });
    });
  })();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .25 });
  sec.querySelectorAll('.info-fig').forEach(f => io.observe(f));
})();
