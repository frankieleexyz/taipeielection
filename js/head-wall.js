/* 人頭牆：粉色保留、其他轉黑白，文字卡退場後還原原色 */
(function headWall() {
  const wall = $('#hwWall'), world = $('#hwWorld'); if (!wall || !world) return;
  const R = 296 / 240, PINK = '粉', START = .8, LEN = 1.4;   // 開始、歷時（畫面數）
  const rnd = seeded(11), clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  let list = [], imgs = [], order = [];

  function layout() {
    const W = world.clientWidth, LH = 28, H = world.clientHeight - 2 * LH;
    const n = list.length, g = W < 760 ? 5 : 12, SIDE = W < 760 ? 12 : 28; let best = null;
    for (let cols = 5; cols <= 30; cols++) {
      const rows = Math.ceil(n / cols), w = Math.min((W - 2 * SIDE - g * (cols - 1)) / cols, ((H - g * (rows - 1)) / rows) / R);
      if (!best || w > best.w) best = { cols, rows, w };
    }
    const { cols, rows, w } = best, x0 = (W - cols * w - (cols - 1) * g) / 2, y0 = LH + (H - rows * w * R - (rows - 1) * g) / 2;
    order.forEach((ci, k) => {
      const im = imgs[ci]; im.style.width = w + 'px';
      im.style.setProperty('--x', x0 + (k % cols) * (w + g) + 'px'); im.style.setProperty('--y', y0 + Math.floor(k / cols) * (w * R + g) + 'px');
    });
    onScroll();
  }

  function onScroll() {
    const r = wall.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return;
    const gray = ease(clamp01((-r.top / H - START) / LEN));
    // 文字卡離開後，利用相牆原有的停留時間逐步恢復顏色。
    const hold = $('#heads + .sec-hold-sp')?.getBoundingClientRect();
    const restore = hold?.height ? ease(clamp01((H - hold.top) / hold.height)) : 0;
    const t = (gray * (1 - restore)).toFixed(3);
    imgs.forEach((im, i) => { if (list[i].visual !== PINK) im.style.setProperty('--off', t); });
  }

  candidates().then(d => {
    list = d; order = list.map((_, i) => i).sort(() => rnd() - .5);
    imgs = list.map(c => {
      const im = document.createElement('img');
      im.fetchPriority = 'low'; im.src = `photos/heads/${c.file.replace('.jpg', '.webp')}`; im.alt = ''; im.title = `${c.name}｜${c.city}${c.office}`;
      world.appendChild(im); return im;
    });
    layout(); document.fonts.ready.then(layout);
    addEventListener('scroll', onScroll, { passive: true });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 200); });
  }).catch(() => {});
})();
