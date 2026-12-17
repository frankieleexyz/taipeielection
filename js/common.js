/* 共用工具 */
// 讀 JSON，失敗時用 data/site-data.js 備份
let backupP;
const loadBackup = () => window.SITE_DATA ? null : backupP ||= new Promise(r => { const s = document.createElement('script'); s.src = 'data/site-data.js'; s.onload = s.onerror = r; document.head.appendChild(s); });
const loadJSON = async path => {
  const backup = () => (window.SITE_DATA || {})[path];
  if (location.protocol === 'file:' && backup()) return backup();
  try { const r = await fetch(path); if (!r.ok) throw new Error(`${path} ${r.status}`); return await r.json(); }
  catch (e) { await loadBackup(); if (backup()) return backup(); throw e; }
};
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const revealIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
$$('.rv').forEach(el => revealIO.observe(el));

const progressBar = $('#progress');
addEventListener('scroll', () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
}, { passive: true });

let candidatesP;
const candidates = () => candidatesP ||= loadJSON('photos/female_candidates_party/candidates.json').then(l => l.filter(c => c.office === '議員'));
const partyName = c => c.party === '無' ? '無黨籍' : c.party;
const cityName = c => c.city.replace('臺', '台');

function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
