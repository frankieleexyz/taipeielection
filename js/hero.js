/* 首頁：看板照片逐層疊上 */
const DEPTH = { layers: [12, 10, 6, 4], fill: [.8, .62, .55, .5], front: [], seed: 7, start: 500, gap: 1500, stagger: 0, hold: 2000 };   // 時間為毫秒
let photos = [], byName = {}, depthData = null, depthW = 0;

function autoDepth(W, H, seed) {
  const rand = seeded(seed);
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const front = photos.filter(p => DEPTH.front.includes(p.name));
  const pool = [...shuf(photos.filter(p => !DEPTH.front.includes(p.name))), ...front];
  const L = DEPTH.layers.length, items = [];
  let k = 0;
  DEPTH.layers.forEach((cnt, li) => {
    const list = pool.slice(k, li === L - 1 ? pool.length : k + cnt); k += cnt;
    const n = list.length; if (!n) return;
    const cols = Math.max(1, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols);
    const cw = W / cols, ch = H / rows;
    const cells = shuf([...Array(cols * rows).keys()]).slice(0, n);
    list.forEach((p, j) => {
      const asp = p.w / p.h, A = cw * ch * DEPTH.fill[li];
      let w = Math.sqrt(A * asp), h = Math.sqrt(A / asp);
      const s = Math.min(1, cw * 1.4 / w, ch * 1.4 / h); w *= s; h *= s;
      const c = cells[j], cx = (c % cols + .5 + (rand() - .5) * .5) * cw, cy = (Math.floor(c / cols) + .5 + (rand() - .5) * .5) * ch;
      const x = Math.min(Math.max(cx - w / 2, -w * .15), W - w * .85), y = Math.min(Math.max(cy - h / 2, -h * .15), H - h * .85);
      items.push({ name: p.name, layer: li + 1 + (4 - L), x: +(x / W * 100).toFixed(2), y: +(y / W * 100).toFixed(2), w: +(w / W * 100).toFixed(2) });
    });
  });
  return { ratio: +(H / W).toFixed(4), items };
}

const itemAsp = it => it.a || byName[it.name].w / byName[it.name].h;
function facePos(p, b) {
  const a = p.w / p.h, fx = p.fx ?? .5, fy = p.fy ?? .4;
  const px = a > b ? Math.min(1, Math.max(0, (fx * a - b / 2) / (a - b))) : .5;
  const py = a < b ? Math.min(1, Math.max(0, (fy / a - 1 / (2 * b)) / (1 / a - 1 / b))) : .5;
  return `${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%`;
}

function renderDepth(animate) {
  const wall = $('#depthWall'), W = wall.clientWidth, H = wall.clientHeight;
  const portrait = H > W * 1.05;
  const data = (depthData && !portrait) ? depthData : autoDepth(W, H, DEPTH.seed);
  const sw = Math.max(W, H / data.ratio), sh = sw * data.ratio;
  wall.innerHTML = `<div class="dstage" style="width:${sw}px;height:${sh}px;left:${(W - sw) / 2}px;top:${(H - sh) / 2}px"></div>`;
  const stage = wall.firstChild;
  wall.classList.toggle('static', !animate);
  const tiles = [];
  data.items.forEach((it, idx) => {
    const p = byName[it.name]; if (!p) return;
    const h = it.w / itemAsp(it);
    const d = document.createElement('div');
    d.className = 'dp l' + it.layer;
    d.dataset.i = idx;
    d.style.cssText = `left:${it.x}%;top:${it.y / data.ratio}%;width:${it.w}%;height:${h / data.ratio}%;z-index:${it.layer * 100 + idx}`;
    d.innerHTML = `<img src="${it.layer === 4 ? p.large : p.small}" alt="" draggable="false"${it.a ? ` style="object-position:${facePos(p, it.a)}"` : ''}>`;
    stage.appendChild(d);
    tiles.push({ d, layer: it.layer });
  });
  depthTiles = tiles; resetDepth();
  if (!animate) { tiles.forEach(t => t.d.classList.add('on')); wall.classList.add('done'); depthPlayed = true; return; }
  playDepth();
}

// 照片逐層出現，離開後重播
let depthTiles = [], depthTimers = [], depthRun = 0, depthPlayed = false;
function resetDepth() {
  depthRun++; depthTimers.forEach(clearTimeout); depthTimers = []; depthPlayed = false;
  depthTiles.forEach(t => t.d.classList.remove('on')); $('#depthWall').classList.remove('done');
}
function playDepth() {
  if (depthPlayed || !depthTiles.length) return;
  depthPlayed = true;
  const wall = $('#depthWall'), run = depthRun; wall.classList.remove('static');
  const imgs = [...wall.querySelectorAll('img')];
  const loaded = Promise.all(imgs.map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; })));
  Promise.race([loaded, new Promise(r => setTimeout(r, 3000))]).then(() => {
    if (run !== depthRun) return;
    let end = 0;
    [1, 2, 3, 4].forEach((L, li) => depthTiles.filter(t => t.layer === L).forEach((t, j) => {
      const at = DEPTH.start + li * DEPTH.gap + j * DEPTH.stagger; end = Math.max(end, at);
      depthTimers.push(setTimeout(() => t.d.classList.add('on'), at));
    }));
    depthTimers.push(setTimeout(() => wall.classList.add('done'), end + DEPTH.hold));
  });
}
new IntersectionObserver(es => {
  const e = es[es.length - 1];
  if (!e.isIntersecting) resetDepth(); else if (e.intersectionRatio >= .4) playDepth();
}, { threshold: [0, .4] }).observe($('#hero'));

addEventListener('resize', () => {
  if (!photos.length || innerWidth === depthW) return;
  clearTimeout(window._dt); window._dt = setTimeout(() => { depthW = innerWidth; renderDepth(false); }, 250);
});

(async function initHero() {
  const depthP = loadJSON('photos/depth.json').catch(() => null);
  try { photos = await loadJSON('photos/photos.json'); } catch (e) { return; }
  photos.forEach(p => byName[p.name] = p);
  depthData = await depthP;
  depthW = innerWidth;
  renderDepth(true);
})();
