/* 每段結尾停留一段捲動距離；須在 roadtrip-journey.js 之前執行 */
(function sectionHold() {
  const secs = [$('#heroPin'), ...$$('main > section')].filter(Boolean);
  secs.slice(0, -1).forEach(el => {
    const wrap = document.createElement('div'); wrap.className = 'sec-hold';
    el.parentNode.insertBefore(wrap, el); wrap.appendChild(el);
    const sp = document.createElement('div'); sp.className = 'sec-hold-sp'; wrap.appendChild(sp);
    el.style.position = 'sticky';
    const fit = () => { el.style.top = Math.min(0, innerHeight - el.offsetHeight) + 'px'; };
    fit(); new ResizeObserver(fit).observe(el); addEventListener('resize', fit);
  });
})();
