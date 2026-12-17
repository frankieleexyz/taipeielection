/* 人名：飄浮與分類、點擊看標語 */
(function floatingNames() {
  const sec = $('#names'), field = $('#namesField'), box = $('#nmBox'), tabs = $('#nmTabs'), hint = $('#nmHint'); if (!sec || !field) return;
  const SLOGANS = window.SLOGANS;
  const VIS = ['粉', '藍', '紫', '綠', '藍綠', '紅', '黃', '黃綠', ''];   // 主視覺色
  const TXT = { 粉: '#e0568f', 藍: '#2f66bd', 紫: '#7d4fb0', 綠: '#2f8a3d', 藍綠: '#118a86', 紅: '#d0202c', 黃: '#b07d00', 黃綠: '#748c12' };   // 文字用較深色
  const SORT_SIZE = 20;
  const PAD = innerWidth < 760 ? 4 : 12;
  const BIG_PARTIES = ['民主進步黨', '中國國民黨', '台灣民眾黨'];
  const GROUPS = {
    color: it => [VIS.indexOf(it.c.visual), it.c.visual || '未蒐集到'],
    city: it => it.c.city === '臺北市' ? [0, '台北市'] : [1, '新北市'],
    party: it => { const i = BIG_PARTIES.indexOf(it.c.party); return i >= 0 ? [i, it.c.party] : it.c.party === '無' ? [3, '無黨籍'] : [4, '其他政黨']; }
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hit = (a, b) => a.x < b.x + b.w + PAD && b.x < a.x + a.w + PAD && a.y < b.y + b.h + PAD && b.y < a.y + a.h + PAD;
  const frozen = it => it.hover || it === boxFor;
  let items = [], labs = [], mode = 'float', on = false, raf = 0, last = 0, block = null, boxFor = null, mix = 0, seen = false;

  candidates().then(list => {
    items = list.map(c => {
      const el = document.createElement('div'); el.className = 'nm'; el.textContent = c.name;
      const depth = Math.random(), SM = innerWidth < 760;
      const col = c.visual ? c.visual_color : '#ffffff';
      el.style.fontSize = (SM ? 12 + depth * 6 : 14 + depth * 26).toFixed(1) + 'px';
      const o = (.7 + depth * .3).toFixed(2); el.style.opacity = o;
      el.style.setProperty('--vis', col); el.style.setProperty('--txt', TXT[c.visual] || '#6b6b73');
      field.appendChild(el);
      const sp = 8 + depth * 22, ang = rnd(0, Math.PI * 2);
      return { el, c, col, o, fs: SM ? 12 + depth * 6 : 14 + depth * 26, x: 0, y: 0, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ph: rnd(0, 6.28), tt: 0, w: 0, h: 0, s: 1, tx: 0, ty: 0, ts: 1 };
    });
    measure(); scatter(); place();
    document.fonts.ready.then(() => { measure(); if (mode === 'float') { scatter(); place(); } else arrange(); });   // 字型載入後重排
    new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (on && seen && mode === 'float') { closeBox(); mix = 0; scatter(); place(); } if (on) seen = true; if (on && !raf) { last = 0; raf = requestAnimationFrame(step); } }).observe(sec);
    let fw = field.clientWidth; addEventListener('resize', () => { measure(); if (mode !== 'float') arrange(); else if (field.clientWidth !== fw) { scatter(); place(); } fw = field.clientWidth; });
    tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { closeBox(); setMode(b.dataset.mode); }));
    items.forEach(it => {
      it.el.addEventListener('click', e => { e.stopPropagation(); openBox(it); });
      it.el.addEventListener('mouseenter', () => it.hover = true);
      it.el.addEventListener('mouseleave', () => it.hover = false);
    });
    box.querySelector('.nm-box-x').addEventListener('click', closeBox);
    box.addEventListener('click', e => e.stopPropagation());
    sec.addEventListener('click', closeBox);
    addEventListener('keydown', e => { if (e.key === 'Escape') closeBox(); });
  }).catch(() => {});

  function openBox(it) {
    const c = it.c;
    box.style.setProperty('--acc', it.col || '#fff');
    box.querySelector('.nm-box-name').textContent = c.name;
    box.querySelector('.nm-box-meta').innerHTML = `${partyName(c)}<br>${cityName(c)}${c.office === '市長' ? '市長參選人' : '議員・第 ' + c.district + ' 選區'}`;
    box.querySelector('.nm-box-slogan').innerHTML = (SLOGANS[c.file.replace('.jpg', '')] || []).map(s => `<p>「${s}」</p>`).join('') || '<p class="none">未蒐集到標語</p>';
    const f = field.getBoundingClientRect(), r = it.el.getBoundingClientRect();
    const bw = box.offsetWidth, bh = box.offsetHeight, W = f.width, H = f.height;
    let x = r.right - f.left + 14, y = r.top - f.top - 10;
    if (x + bw > W - 16) x = r.left - f.left - bw - 14;
    x = Math.max(16, Math.min(W - bw - 16, x)); y = Math.max(16, Math.min(H - bh - 16, y));
    box.style.left = x + 'px'; box.style.top = y + 'px';
    box.classList.remove('open'); void box.offsetWidth; box.classList.add('open'); box.setAttribute('aria-hidden', 'false'); boxFor = it;
    sec.classList.add('hint-done');   // 點過就收起提示
  }
  function closeBox() { box.classList.remove('open'); box.setAttribute('aria-hidden', 'true'); boxFor = null; }

  function setMode(m) {
    mode = m;
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    field.classList.toggle('sorted', m !== 'float'); field.classList.add('moving');
    if (m === 'float') { remix(); labs.forEach(l => l.classList.remove('show')); }
    else arrange();
    if (on && !raf) { last = 0; raf = requestAnimationFrame(step); }
  }

  function arrange() {
    const W = field.clientWidth, H = field.clientHeight;
    const groups = [];
    items.forEach(it => { const [k, label] = GROUPS[mode](it); (groups[k] ||= { label, list: [] }).list.push(it); });
    const gs = groups.filter(Boolean);
    gs.forEach(g => g.list.sort((a, b) => a.c.city.localeCompare(b.c.city) || (a.c.district || 0) - (b.c.district || 0) || a.c.number - b.c.number));
    const SM = W < 760, M = SM ? 14 : Math.max(40, W * .06), GAP = SM ? 8 : gs.length > 6 ? 20 : 36, top = 120;
    const room = W - 2 * M - GAP * (gs.length - 1), base = room / gs.length;
    const mins = gs.map(g => SM ? Math.min(base, 46) : Math.min(base, g.label.length * 17 + 70));   // 最小欄寬
    const wt = gs.map(g => Math.max(0, g.list.length - 4) + .01), sum = wt.reduce((a, b) => a + b, 0), rest = room - mins.reduce((a, b) => a + b, 0);
    const cols = gs.map((g, i) => mins[i] + rest * wt[i] / sum), xs = cols.map((_, i) => M + cols.slice(0, i).reduce((a, b) => a + b + GAP, 0));
    const flow = (g, size, cb) => {
      const colW = cols[gs.indexOf(g)]; let x = 0, y = 0;
      g.list.forEach(it => {
        const w = it.w * size / it.fs;
        if (x && x + w > colW) { x = 0; y += size * (SM ? 1.5 : 1.8); }
        if (cb) cb(it, x, y);
        x += w + size * .95;
      });
      return y;
    };
    let size = SORT_SIZE;
    while (size > 11 && !gs.every(g => top + 40 + flow(g, size) + size * 1.8 < H - 30)) size--;
    while (labs.length < gs.length) { const l = document.createElement('div'); l.className = 'nm-lab'; field.appendChild(l); labs.push(l); }
    labs.forEach((l, i) => l.classList.toggle('show', i < gs.length));
    gs.forEach((g, gi) => {
      const colW = cols[gi], x0 = xs[gi], l = labs[gi];
      l.innerHTML = `${mode === 'color' ? `<i style="background:${g.list[0].c.visual_color}"></i>` : ''}${g.label}<small>${g.list.length} 人</small>`;
      l.style.width = colW + 'px'; l.style.transform = `translate(${x0}px, ${top}px)`;
      flow(g, size, (it, x, y) => { it.ts = SM ? Math.min(size / it.fs, (colW + 4) / it.w) : size / it.fs; it.tx = x0 + x; it.ty = top + 40 + y; });
    });
  }

  function measure() {
    const t = tabs.getBoundingClientRect(), f = field.getBoundingClientRect();
    block = { x: t.left - f.left, y: t.top - f.top, w: t.width, h: t.height };
    items.forEach(it => { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; });
  }

  // 回到飄浮
  function remix() {
    const from = items.map(it => [it.x, it.y]);
    scatter();
    items.forEach((it, i) => { it.tx = it.x; it.ty = it.y; it.ts = 1; it.tt = 0; [it.x, it.y] = from[i]; });
    mix = 1.6;
  }

  // 隨機散開，同色盡量分開
  function scatter() {
    const W = field.clientWidth, H = field.clientHeight, placed = [];
    [...items].sort((a, b) => b.w * b.h - a.w * a.h).forEach(it => {
      let best = null, bestN = Infinity, bestD = -1, free = 0;
      for (let k = 0; k < 300 && free < 16; k++) {
        const c = { x: Math.random() * (W - it.w), y: Math.random() * (H - it.h), w: it.w, h: it.h };
        const n = placed.reduce((s, p) => s + hit(c, p), 0) + (hit(c, block) ? 99 : 0);
        if (!n) free++;
        if (n > bestN) continue;
        const d = placed.reduce((m, p) => p.c.visual === it.c.visual ? Math.min(m, Math.hypot(p.x + p.w / 2 - c.x - c.w / 2, p.y + p.h / 2 - c.y - c.h / 2)) : m, 1e6);
        if (n < bestN || d > bestD) { bestN = n; bestD = d; best = c; }
      }
      it.x = best.x; it.y = best.y; placed.push(it);
    });
    for (let k = 0, moved = true; k < 400 && moved; k++) {   // 推開重疊
      moved = false;
      items.forEach(a => { if (hit(a, block)) { a.y = block.y + block.h + PAD + Math.random() * 4; moved = true; } });
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j]; if (!hit(a, b)) continue; moved = true;
        const ox = Math.min(a.x + a.w, b.x + b.w) + PAD - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) + PAD - Math.max(a.y, b.y);
        if (ox < oy) { const d = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1; a.x += d * ox / 2; b.x -= d * ox / 2; }
        else { const d = a.y + a.h / 2 < b.y + b.h / 2 ? -1 : 1; a.y += d * oy / 2; b.y -= d * oy / 2; }
      }
      items.forEach(a => { a.x = Math.max(0, Math.min(W - a.w, a.x)); a.y = Math.max(0, Math.min(H - a.h, a.y)); });
    }
  }

  let PADH = 60;
  const wrapH = () => { PADH = Math.max(...items.map(it => it.h)) + PAD; return field.clientHeight + PADH; };

  // 升空段名字淡入
  let faded = false;
  function setFade(el, y, base, fade) {
    if (!fade) { el.style.opacity = base; return; }
    el.style.setProperty('opacity', (base * Math.max(0, Math.min(1, (fade.b - y) / (fade.b - fade.a)))).toFixed(3), 'important');
  }

  function place() {
    const fade = window.__nmFade, upd = fade || faded; faded = !!fade;
    if (upd) {
      field.classList.toggle('fading', faded);
      labs.forEach(l => { if (fade && l.classList.contains('show')) setFade(l, 120, 1, fade); else l.style.opacity = ''; });
    }
    const off = window.__nmOff || 0, P = wrapH();
    items.forEach(it => {
      const wob = mode === 'float' ? Math.sin(it.tt / 1.6 + it.ph) * PAD / 3 : 0;
      let yy = it.y + wob;
      if (off) yy = ((yy + off + PADH) % P + P) % P - PADH;
      if (upd) setFade(it.el, yy + it.h * it.s / 2, fade && mode !== 'float' ? 1 : it.o, fade);
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${yy.toFixed(1)}px) scale(${it.s.toFixed(3)})`;
    });
  }

  function step(t) {
    raf = 0; if (!on) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    const W = field.clientWidth, H = field.clientHeight;
    const f = 1 - Math.pow(.02, dt);
    if (mode !== 'float' || mix > 0) {
      mix = mode === 'float' ? mix - dt : 0;
      items.forEach(it => { it.x += (it.tx - it.x) * f; it.y += (it.ty - it.y) * f; it.s += (it.ts - it.s) * f; });
      if (mode !== 'float') field.classList.toggle('moving', items.some(it => Math.abs(it.tx - it.x) + Math.abs(it.ty - it.y) > .5));
      place(); raf = requestAnimationFrame(step); return;
    }
    items.forEach(it => {
      it.s += (1 - it.s) * f;
      if (frozen(it)) return;
      it.tt += dt;
      it.x += it.vx * dt; it.y += it.vy * dt;
      if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); } else if (it.x > W - it.w) { it.x = W - it.w; it.vx = -Math.abs(it.vx); }
      if (it.y < 0) { it.y = 0; it.vy = Math.abs(it.vy); } else if (it.y > H - it.h) { it.y = H - it.h; it.vy = -Math.abs(it.vy); }
    });
    const bal = window.__balRect;   // 讓開氣球
    if (bal) { const f0 = field.getBoundingClientRect(), P = wrapH(), bx = bal.x - f0.left, by = ((bal.y - f0.top - (window.__nmOff || 0) + bal.h) % P + P) % P - bal.h; items.forEach(a => {
      const b = { x: bx, y: by, w: bal.w, h: bal.h }; if (frozen(a) || !hit(a, b)) return;
      const l = a.x + a.w / 2 < b.x + b.w / 2; a.x += (l ? -1 : 1) * 3; a.vx = (l ? -1 : 1) * Math.abs(a.vx);
    }); }
    items.forEach(a => {
      const b = block; if (!hit(a, b)) return;
      const l = a.x + a.w + PAD - b.x, r = b.x + b.w + PAD - a.x, u = a.y + a.h + PAD - b.y, d = b.y + b.h + PAD - a.y;
      const m = Math.min(l, r, u, d);
      if (m === l) { a.x -= l; a.vx = -Math.abs(a.vx); } else if (m === r) { a.x += r; a.vx = Math.abs(a.vx); }
      else if (m === u) { a.y -= u; a.vy = -Math.abs(a.vy); } else { a.y += d; a.vy = Math.abs(a.vy); }
    });
    if (sec.classList.contains('hint-on') && !sec.classList.contains('hint-done')) {   // 讓開提示
      const b = { x: hint.offsetLeft - hint.offsetWidth / 2, y: hint.offsetTop - hint.offsetHeight / 2, w: hint.offsetWidth, h: hint.offsetHeight };
      items.forEach(a => {
        if (frozen(a) || !hit(a, b)) return;
        const up = a.y + a.h / 2 < b.y + b.h / 2;
        a.y += up ? -Math.min(3, a.y + a.h + PAD - b.y) : Math.min(3, b.y + b.h + PAD - a.y); a.vy = (up ? -1 : 1) * Math.abs(a.vy);
      });
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (!hit(a, b)) continue;
      const fa = frozen(a), fb = frozen(b); if (fa && fb) continue;
      const ka = fa ? 0 : fb ? 2 : 1, kb = fb ? 0 : fa ? 2 : 1;
      const ox = Math.min(a.x + a.w + PAD - b.x, b.x + b.w + PAD - a.x);
      const oy = Math.min(a.y + a.h + PAD - b.y, b.y + b.h + PAD - a.y);
      if (ox < oy) {
        const d = (a.x + a.w / 2 < b.x + b.w / 2) ? -1 : 1, push = Math.min(ox, 4) / 2;
        a.x += d * push * ka; b.x -= d * push * kb;
        a.vx = d * Math.abs(a.vx); b.vx = -d * Math.abs(b.vx);
      } else {
        const d = (a.y + a.h / 2 < b.y + b.h / 2) ? -1 : 1, push = Math.min(oy, 4) / 2;
        a.y += d * push * ka; b.y -= d * push * kb;
        a.vy = d * Math.abs(a.vy); b.vy = -d * Math.abs(b.vy);
      }
    }
    place(); raf = requestAnimationFrame(step);
  }
})();
