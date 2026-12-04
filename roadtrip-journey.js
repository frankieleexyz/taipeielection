/* 宣傳車捲動動畫：開場標題 → 行駛、停站 → 鏡頭推近物件 → 進入各段內容 */
(function roadJourney() {
  const A = 'truck-demo/', IMG_W = 1672, IMG_H = 941, F = '#a3267f';
  const LAYERS = [
    { cls: 'jr-sky', src: A + 'sky.jpg', top: 0, h: IMG_H, speed: .1, drift: 6 },
    { cls: 'jr-scene', src: A + 'scene.png', top: 150, h: 672, speed: .45 },
    { cls: 'jr-road', src: A + 'road.png', top: 790, h: 151, speed: 1 }
  ];
  const TRUCK = { x: 162, y: 500, w: 653, h: 363, wheels: [[275, 761], [639, 761]], r: 47 };
  const BASE = 808;   // 物件底線（原圖座標）
  const TRAVEL = .36, PARK = .7;   // 每段進度：0–.36 行駛、.36–.7 停站、.7–1 推近物件
  const SKY = 1.6, QUOTE_Y = .95, Q = '引言'.repeat(42);
  const QUOTE = `<p>${Q}</p><p>${Q}</p><p>${'引言'.repeat(30)}</p><cite></cite>`;
  const OL = 'stroke="#5d5560" stroke-opacity=".55" stroke-width="2.5"';
  const SERIF = 'font-family="Noto Serif TC, Songti TC, serif" font-weight="800"';

  const css = `
  .jr { position: relative; height: 230vh; background: #f7efe4; }
  .jr.first { height: 480vh; }
  .jr-stage { position: sticky; top: 0; height: 100vh; overflow: hidden; }
  .jr-lay { position: absolute; left: 0; right: 0; background-repeat: repeat-x; }
  .jr-ground { position: absolute; left: 0; top: 0; height: 100%; width: 0; }
  .jr-truck { position: absolute; left: 0; }
  .jr-truck img { position: absolute; }
  .jr-truck .b { left: 0; top: 0; width: 100%; height: 100%; }
  .jr-puff { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.75), rgba(255,255,255,0) 70%); pointer-events: none; animation: jrPuff 1.1s ease-out forwards; }
  @keyframes jrPuff { to { transform: translate(-40px, -26px) scale(2.6); opacity: 0; } }
  .jr-world { position: absolute; left: 0; right: 0; top: 0; will-change: transform; }
  .jr-base { position: absolute; left: 0; right: 0; height: 100vh; overflow: hidden; will-change: transform; }
  .jr-skytop { position: absolute; left: 0; right: 0; top: 0; height: 160vh; }
  .jr-skytile { position: absolute; left: 0; right: 0; height: 160vh; background-repeat: repeat-x; }
  .jr-skytile.flip { transform: scaleY(-1); }
  .jr-quote { position: absolute; left: 50%; width: min(760px, 84vw); transform: translate(-50%, -50%); margin: 0; text-align: left;
    font-family: var(--serif, serif); font-weight: 700; font-size: clamp(17px, 1.7vw, 24px); line-height: 1.9; color: #3a2440; opacity: 0; transition: opacity .7s ease; }
  .jr-quote.in { opacity: 1; }
  .jr-quote p { margin: 0 0 1.1em; }
  .jr-quote p:last-child { margin-bottom: 0; }
  .jr-quote cite { display: block; margin-top: 16px; font-style: normal; font-size: .6em; letter-spacing: .12em; color: #a3267f; }
  .hero-steps .hq-step:not(:first-child) { display: none !important; }
  #hero { background-color: #f7efe4 !important; background-repeat: repeat-x; }
  #hero .depth-wall { transform: scale(.8); transform-origin: 50% 50%; }
  #hero .hero-shade { display: none !important; }
  .hq { text-shadow: 0 0 2px rgba(40,10,40,.9), 0 2px 10px rgba(40,10,40,.85), 0 0 28px rgba(40,10,40,.6); }

  /* 紙紋質感 */
  .jr-paper { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .45; z-index: 2; background-attachment: fixed;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); }
  .jr-fade { position: absolute; inset: 0; pointer-events: none; opacity: 0; z-index: 5; }

  /* 路邊物件 */
  .jr-obj { position: absolute; }
  .jr-obj svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .jr-obj .bump { transform-box: fill-box; transform-origin: 50% 100%; }
  .jr-obj.awake .bump { animation: jrBump .55s ease-out; }
  @keyframes jrBump { 30% { transform: scale(1.03, .97); } 60% { transform: scale(.99, 1.02); } }
  .sw { transform: rotate(calc(var(--a) * .08)); transition: transform .9s cubic-bezier(.3,1.4,.4,1); }
  .awake .sw { transform: rotate(var(--a)); }
  .wk-post { transform-box: fill-box; transform-origin: 50% 0; }
  .awake .wk-post { animation: jrFlut .9s ease-in-out; }
  .awake .wk-post:nth-child(3n) { animation-delay: .12s; }
  .awake .wk-post:nth-child(3n+1) { animation-delay: .25s; }
  @keyframes jrFlut { 35% { transform: rotate(-2.5deg) translateY(-3px); } 70% { transform: rotate(1.5deg); } }
  .wk-raise { transition: transform .7s cubic-bezier(.3,1.5,.5,1); }
  .awake .wk-raise { transform: translateY(-26px); }
  .awake .wk-raise:nth-child(2n) { transition-delay: .12s; }

  /* 擴音器聲波 */
  .jr-waves { position: absolute; pointer-events: none; overflow: visible; }
  .jr-waves path { opacity: 0; transform-box: fill-box; transform-origin: 0 50%; }
  .jr-truck.cast .jr-waves path { animation: jrWave 1.15s cubic-bezier(.25,.6,.3,1) 2; }
  .jr-truck.cast .jr-waves path:nth-child(2) { animation-delay: .22s; }
  .jr-truck.cast .jr-waves path:nth-child(3) { animation-delay: .44s; }
  @keyframes jrWave { 0% { opacity: 0; transform: translateX(0) scale(.5); } 15% { opacity: .9; } 100% { opacity: 0; transform: translateX(var(--dist)) scale(1.5); } }

  /* 氣球 */
  .jr-balloon { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 3; transform-origin: 50% 100%; }
  .jr-balloon svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .bl-sway { transform-box: view-box; transform-origin: 70px 250px; animation: blSway 3.2s ease-in-out infinite alternate; }
  @keyframes blSway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
  .jr.rise { height: 420vh; margin-top: -100vh; z-index: 1; }   /* 疊在人頭牆後方 */
  .jr.rainbow { height: 460vh; }
  #hero .hero-title h1 { display: none !important; }
  #hero .hero-title { align-items: flex-start !important; justify-content: flex-end !important; text-align: left !important; padding: 0 6vw 13vh !important; }
  .txt-pg, .hw-pg { display: none !important; }   /* 隱藏頁碼標籤 */
  .jr-title { position: absolute; transform: none; text-align: left; opacity: 0; pointer-events: none; white-space: nowrap; }
  .jr-title h1 { margin: 0; color: #fff; font-family: var(--serif, serif); font-weight: 800; letter-spacing: .04em; font-size: clamp(44px, 6.6vw, 108px); line-height: 1.18; text-shadow: 3px 3px 0 rgba(163,38,127,.85); }
  .jr-skystatic { position: absolute; inset: 0; background-repeat: repeat-x; background-attachment: fixed; background-color: #f7efe4; }
  .jr-base.nosky .jr-sky { display: none; }
  .sec-hold.jr-float #names { background-image: none !important; background-color: transparent !important; }   /* 透出背景天空 */
  .sec-hold.jr-float #names::after { display: none; }
  .jr-snap { position: absolute; left: 0; width: 1px; height: 1px; pointer-events: none; scroll-snap-align: start; scroll-snap-stop: normal; }
  .jr-gballoon { position: fixed; left: 0; top: 0; z-index: 30; pointer-events: none; display: none; will-change: transform; }
  .jr-gballoon .lean { width: 100%; height: 100%; transform-origin: 50% 100%; }
  .jr-gballoon svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .jr-wind { position: absolute; inset: 0; pointer-events: none; z-index: 3; opacity: 0; overflow: hidden; }
  .jr-wind svg { position: absolute; left: -32%; width: 30%; height: auto; opacity: 0; }
  .jr-wind.on svg { animation: jrGust 1.5s linear infinite; }
  .jr-wind svg:nth-child(1) { top: 46%; }
  .jr-wind svg:nth-child(2) { top: 60%; width: 24%; animation-delay: .3s; }
  .jr-wind svg:nth-child(3) { top: 34%; animation-delay: .7s; }
  .jr-wind svg:nth-child(4) { top: 68%; width: 26%; animation-delay: 1s; }
  .jr-wind svg:nth-child(5) { top: 24%; width: 22%; animation-delay: 1.2s; }
  @keyframes jrGust { 0% { transform: translateX(0); opacity: 0; } 15% { opacity: .9; } 80% { opacity: .9; } 100% { transform: translateX(480%); opacity: 0; } }
  .jr.descend { height: 440vh; }
  .jr-rain { position: absolute; inset: 0; pointer-events: none; z-index: 6; opacity: 0;
    background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cg%20stroke%3D%27%23606c96%27%20stroke-opacity%3D%270.55%27%20stroke-width%3D%271.6%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%2730%27%20y1%3D%27186%27%20x2%3D%2735%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%2730%27%20y1%3D%27-34%27%20x2%3D%2735%27%20y2%3D%27-4%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27109%27%20x2%3D%2760%27%20y2%3D%27133%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27-111%27%20x2%3D%2760%27%20y2%3D%27-87%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27174%27%20x2%3D%27147%27%20y2%3D%27191%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27-46%27%20x2%3D%27147%27%20y2%3D%27-29%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27184%27%20x2%3D%2711%27%20y2%3D%27208%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27-36%27%20x2%3D%2711%27%20y2%3D%27-12%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%270%27%20x2%3D%27172%27%20y2%3D%2724%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%27-220%27%20x2%3D%27172%27%20y2%3D%27-196%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%2750%27%20x2%3D%27165%27%20y2%3D%2783%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%27-170%27%20x2%3D%27165%27%20y2%3D%27-137%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%277%27%20x2%3D%27201%27%20y2%3D%2723%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%27-213%27%20x2%3D%27201%27%20y2%3D%27-197%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27207%27%20x2%3D%27123%27%20y2%3D%27229%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27-13%27%20x2%3D%27123%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%2793%27%20x2%3D%2751%27%20y2%3D%27109%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%27-127%27%20x2%3D%2751%27%20y2%3D%27-111%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%2796%27%20x2%3D%2753%27%20y2%3D%27121%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%27-124%27%20x2%3D%2753%27%20y2%3D%27-99%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%2751%27%20x2%3D%2755%27%20y2%3D%2771%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%27-169%27%20x2%3D%2755%27%20y2%3D%27-149%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%2764%27%20x2%3D%27104%27%20y2%3D%2780%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%27-156%27%20x2%3D%27104%27%20y2%3D%27-140%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27122%27%20x2%3D%27189%27%20y2%3D%27150%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27-98%27%20x2%3D%27189%27%20y2%3D%27-70%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27218%27%20x2%3D%2747%27%20y2%3D%27250%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27-2%27%20x2%3D%2747%27%20y2%3D%2730%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%2773%27%20x2%3D%2732%27%20y2%3D%27102%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%27-147%27%20x2%3D%2732%27%20y2%3D%27-118%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27206%27%20x2%3D%27161%27%20y2%3D%27230%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27-14%27%20x2%3D%27161%27%20y2%3D%2710%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27147%27%20x2%3D%27186%27%20y2%3D%27169%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27-73%27%20x2%3D%27186%27%20y2%3D%27-51%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27194%27%20x2%3D%27135%27%20y2%3D%27225%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-26%27%20x2%3D%27135%27%20y2%3D%275%27/%3E%3C/g%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27340%27%20height%3D%27340%27%3E%3Cg%20stroke%3D%27%2382648f%27%20stroke-opacity%3D%270.45%27%20stroke-width%3D%272.2%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%27325%27%20y1%3D%27322%27%20x2%3D%27328%27%20y2%3D%27339%27/%3E%3Cline%20x1%3D%27325%27%20y1%3D%27-18%27%20x2%3D%27328%27%20y2%3D%27-1%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27284%27%20x2%3D%2734%27%20y2%3D%27313%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27-56%27%20x2%3D%2734%27%20y2%3D%27-27%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27105%27%20x2%3D%27233%27%20y2%3D%27132%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27-235%27%20x2%3D%27233%27%20y2%3D%27-208%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27198%27%20x2%3D%27210%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27-142%27%20x2%3D%27210%27%20y2%3D%27-124%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27134%27%20x2%3D%27152%27%20y2%3D%27163%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27-206%27%20x2%3D%27152%27%20y2%3D%27-177%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27323%27%20x2%3D%27343%27%20y2%3D%27349%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27-17%27%20x2%3D%27343%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%2791%27%20x2%3D%27154%27%20y2%3D%27108%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%27-249%27%20x2%3D%27154%27%20y2%3D%27-232%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27158%27%20x2%3D%2713%27%20y2%3D%27180%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27-182%27%20x2%3D%2713%27%20y2%3D%27-160%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27303%27%20x2%3D%27134%27%20y2%3D%27329%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-37%27%20x2%3D%27134%27%20y2%3D%27-11%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%2780%27%20x2%3D%27194%27%20y2%3D%2797%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%27-260%27%20x2%3D%27194%27%20y2%3D%27-243%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%2746%27%20x2%3D%27115%27%20y2%3D%2772%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%27-294%27%20x2%3D%27115%27%20y2%3D%27-268%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27229%27%20x2%3D%27343%27%20y2%3D%27249%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27-111%27%20x2%3D%27343%27%20y2%3D%27-91%27/%3E%3C/g%3E%3C/svg%3E"); background-size: 220px 220px, 340px 340px; animation: jrRain .55s linear infinite; }
  /* 號外段背景雨絲 */
  #extra { overflow: hidden; }
  #extra > *:not(.jr-xrain) { position: relative; z-index: 1; }
  .jr-xrain { position: absolute; inset: -10px; pointer-events: none; z-index: 0; opacity: .5;
    background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cg%20stroke%3D%27%23606c96%27%20stroke-opacity%3D%270.55%27%20stroke-width%3D%271.6%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%2730%27%20y1%3D%27186%27%20x2%3D%2735%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%2730%27%20y1%3D%27-34%27%20x2%3D%2735%27%20y2%3D%27-4%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27109%27%20x2%3D%2760%27%20y2%3D%27133%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27-111%27%20x2%3D%2760%27%20y2%3D%27-87%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27174%27%20x2%3D%27147%27%20y2%3D%27191%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27-46%27%20x2%3D%27147%27%20y2%3D%27-29%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27184%27%20x2%3D%2711%27%20y2%3D%27208%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27-36%27%20x2%3D%2711%27%20y2%3D%27-12%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%270%27%20x2%3D%27172%27%20y2%3D%2724%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%27-220%27%20x2%3D%27172%27%20y2%3D%27-196%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%2750%27%20x2%3D%27165%27%20y2%3D%2783%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%27-170%27%20x2%3D%27165%27%20y2%3D%27-137%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%277%27%20x2%3D%27201%27%20y2%3D%2723%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%27-213%27%20x2%3D%27201%27%20y2%3D%27-197%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27207%27%20x2%3D%27123%27%20y2%3D%27229%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27-13%27%20x2%3D%27123%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%2793%27%20x2%3D%2751%27%20y2%3D%27109%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%27-127%27%20x2%3D%2751%27%20y2%3D%27-111%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%2796%27%20x2%3D%2753%27%20y2%3D%27121%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%27-124%27%20x2%3D%2753%27%20y2%3D%27-99%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%2751%27%20x2%3D%2755%27%20y2%3D%2771%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%27-169%27%20x2%3D%2755%27%20y2%3D%27-149%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%2764%27%20x2%3D%27104%27%20y2%3D%2780%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%27-156%27%20x2%3D%27104%27%20y2%3D%27-140%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27122%27%20x2%3D%27189%27%20y2%3D%27150%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27-98%27%20x2%3D%27189%27%20y2%3D%27-70%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27218%27%20x2%3D%2747%27%20y2%3D%27250%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27-2%27%20x2%3D%2747%27%20y2%3D%2730%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%2773%27%20x2%3D%2732%27%20y2%3D%27102%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%27-147%27%20x2%3D%2732%27%20y2%3D%27-118%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27206%27%20x2%3D%27161%27%20y2%3D%27230%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27-14%27%20x2%3D%27161%27%20y2%3D%2710%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27147%27%20x2%3D%27186%27%20y2%3D%27169%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27-73%27%20x2%3D%27186%27%20y2%3D%27-51%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27194%27%20x2%3D%27135%27%20y2%3D%27225%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-26%27%20x2%3D%27135%27%20y2%3D%275%27/%3E%3C/g%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27340%27%20height%3D%27340%27%3E%3Cg%20stroke%3D%27%2382648f%27%20stroke-opacity%3D%270.45%27%20stroke-width%3D%272.2%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%27325%27%20y1%3D%27322%27%20x2%3D%27328%27%20y2%3D%27339%27/%3E%3Cline%20x1%3D%27325%27%20y1%3D%27-18%27%20x2%3D%27328%27%20y2%3D%27-1%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27284%27%20x2%3D%2734%27%20y2%3D%27313%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27-56%27%20x2%3D%2734%27%20y2%3D%27-27%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27105%27%20x2%3D%27233%27%20y2%3D%27132%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27-235%27%20x2%3D%27233%27%20y2%3D%27-208%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27198%27%20x2%3D%27210%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27-142%27%20x2%3D%27210%27%20y2%3D%27-124%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27134%27%20x2%3D%27152%27%20y2%3D%27163%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27-206%27%20x2%3D%27152%27%20y2%3D%27-177%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27323%27%20x2%3D%27343%27%20y2%3D%27349%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27-17%27%20x2%3D%27343%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%2791%27%20x2%3D%27154%27%20y2%3D%27108%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%27-249%27%20x2%3D%27154%27%20y2%3D%27-232%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27158%27%20x2%3D%2713%27%20y2%3D%27180%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27-182%27%20x2%3D%2713%27%20y2%3D%27-160%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27303%27%20x2%3D%27134%27%20y2%3D%27329%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-37%27%20x2%3D%27134%27%20y2%3D%27-11%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%2780%27%20x2%3D%27194%27%20y2%3D%2797%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%27-260%27%20x2%3D%27194%27%20y2%3D%27-243%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%2746%27%20x2%3D%27115%27%20y2%3D%2772%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%27-294%27%20x2%3D%27115%27%20y2%3D%27-268%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27229%27%20x2%3D%27343%27%20y2%3D%27249%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27-111%27%20x2%3D%27343%27%20y2%3D%27-91%27/%3E%3C/g%3E%3C/svg%3E"); background-size: 220px 220px, 340px 340px; animation: jrRain .55s linear infinite; }
  /* 底色：米白水彩紙 */
  .txt-sec, #info { background-color: #f4ecdf !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); color: #3a2f3a !important; }
  .txt-sec .txt-h, #info .txt-h { color: #2a2030 !important; }
  .txt-sec .txt-pg, #info .txt-pg { color: #3a2f3a; opacity: .4; }
  #info .info-lede { color: #5a4e54; }
  #info .info-fig { background: rgba(255,252,247,.45) !important; border: 1px solid rgba(255,255,255,.55) !important; box-shadow: 0 10px 34px rgba(80,60,60,.16), 0 2px 6px rgba(80,60,60,.08) !important; }
  #info .info-fig.map-fig { border-top: 4px solid transparent; }
  #info .info-fig figcaption b { color: #2a2030; }
  #info .info-fig figcaption span, #info .info-legend, #info .map-scale, #info .map-ind small { color: #7a6d72; }
  #info .map-ind p { color: #3a2f3a; }
  #mapScale p { color: #3a2f3a !important; } #mapScale small { color: #8a7d80 !important; }
  #info .info-chart text { fill: #7a6d72; }
  #info .info-chart .lbl { fill: #4a3e44; }
  #chCity tspan[style*="fill:#fff"] { fill: #2a2030 !important; }
  #info .info-chart .mp-edge { stroke: rgba(70,50,60,.55); }
  #info.hl-on [data-d]:not(.hl) { filter: grayscale(.6) opacity(.35); }
  #info .info-chart .mp-pop.on { filter: drop-shadow(0 6px 10px rgba(80,60,60,.35)) brightness(1.05); }
  #info .info-tip { background: #fffaf2; border-color: #e3d8c8; color: #4a3e44; box-shadow: 0 8px 24px rgba(90,70,60,.18); }
  #info .info-tip b { color: #2a2030; }
  .hw { background: #f4ecdf !important; }
  .hw-stage { background-color: #f4ecdf !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E") !important; }
  .hw-pg { color: #3a2f3a !important; opacity: .4 !important; }
  .hw-dim { background: #f4ecdf !important; }
  /* 照片牆底色 */
  .wall-sec { background-color: #f4ecdf !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E") !important; }
  .wall-sec .txt-h { color: #2a2030 !important; } .wall-sec .txt-pg { color: #3a2f3a; opacity: .4; }
  .wall-f { box-shadow: 0 6px 18px rgba(80,60,60,.22) !important; }
  .wall.in .wall-f:hover { box-shadow: 0 14px 30px rgba(80,60,60,.3) !important; }
  /* 內文與圖表底色 */
  .hw-card { justify-content: flex-start !important; text-align: left !important; background: rgba(255,250,242,.62) !important; color: #2a2030 !important; text-shadow: 0 0 10px rgba(255,250,242,.95), 0 0 2px rgba(255,250,242,.9) !important; border: 1px solid rgba(255,255,255,.6);
    -webkit-backdrop-filter: blur(10px) saturate(.8) !important; backdrop-filter: blur(10px) saturate(.8) !important; box-shadow: 0 12px 36px rgba(60,40,50,.22); border-radius: 4px; }
  .hw-more-item { position: relative; z-index: 0; max-width: 900px !important; padding: 7vh 5vw 6vh; border-radius: 3px;
    background: rgba(255,252,247,.45); border: 1px solid rgba(255,255,255,.6); color: #3a2f3a !important; box-shadow: 0 12px 38px rgba(80,60,60,.16), 0 2px 6px rgba(80,60,60,.08); }
  .hw-more-item .cmp-h { color: #2a2030 !important; }
  .hw-more-item .cmp-p { color: #3a2f3a !important; text-shadow: none !important; }
  .hw-more-item .cmp-col figcaption { color: #7a6d72 !important; }
  .nm-box { background: rgba(255,250,242,.75) !important; -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important; color: #3a2f3a !important; border-color: rgba(255,255,255,.6) !important; box-shadow: 0 18px 50px rgba(60,40,50,.22) !important; }
  .nm-box-name { color: color-mix(in srgb, var(--acc, #3a2f3a) 55%, #2a2030) !important; }
  .nm-box-meta { color: #7a6d72 !important; } .nm-box-slogan { color: #2a2030 !important; } .nm-box-txt { color: #4a3e44 !important; }
  .nm-box-x { color: #9a8d90 !important; } .nm-box-x:hover { color: #2a2030 !important; }
  .jr-xrain::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(111,120,148,.2), rgba(111,120,148,.06)); }
  @keyframes jrRain { from { background-position: 0 0, 0 0; } to { background-position: 40px 220px, 61px 340px; } }
  .jr-raintint { position: absolute; inset: 0; pointer-events: none; z-index: 2; background: #6f7894; mix-blend-mode: multiply; opacity: 0; }
  .jr-rainbow { position: absolute; pointer-events: none; opacity: 0; mix-blend-mode: multiply; -webkit-mask-image: linear-gradient(to bottom, #000 45%, transparent 92%); mask-image: linear-gradient(to bottom, #000 45%, transparent 92%); }
  .jr-rainbow svg { display: block; width: 100%; height: 100%; overflow: visible; }

  /* 飄浮名字背景 */
  #names { position: relative; background-color: #f7efe4 !important; background-repeat: repeat-x; background-attachment: fixed; }
  #names::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .45; z-index: 1; background-attachment: fixed; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); }
  #names .txt-pg { color: #3a2440; }
  #names .nm { text-shadow: 0 0 8px rgba(255,250,242,.85); }
  #names .nm[style*="244, 166, 198"] { color: #c2437f !important; }
  #names .nm[style*="185, 138, 216"] { color: #7d3fa8 !important; }
  #names .nm[style*="143, 208, 240"] { color: #3f7fb0 !important; }
  #names .nm[style*="143, 217, 160"] { color: #3f8f57 !important; }
  #names .nm-tabs { gap: 26px; top: 46px; }
  #names .nm-tabs button { position: relative; z-index: 0; color: #5a4d58; background: #fffaf3; border: 0; border-radius: 40px; padding: 10px 26px 9px; font-weight: 700;
    box-shadow: 0 6px 14px rgba(90,60,100,.14); transition: transform .3s, background .3s, color .3s; }
  #names .nm-tabs button::before, #names .nm-tabs button::after { content: ""; position: absolute; z-index: -1; border-radius: 50%; background: inherit; }
  #names .nm-tabs button::before { width: 30px; height: 30px; top: -14px; left: 16%; }
  #names .nm-tabs button::after { width: 42px; height: 42px; top: -21px; right: 14%; }
  #names .nm-tabs button:hover { transform: translateY(-3px); color: #a3267f; }
  #names .nm-tabs button.on { background: #e3a1c6; color: #fff; }
  #names .nm-lab { color: #3a2440; border-bottom-color: rgba(58,36,64,.35); }
  #names .nm-lab small { color: #7a6a76; }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* 水彩濾鏡 */
  const defs = document.createElement('div');
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="wc" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="w"/>
      <feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="9" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 .3" result="ga"/>
      <feComposite in="d" in2="ga" operator="in" result="gr"/>
      <feMorphology in="d" operator="erode" radius="1.8" result="er"/>
      <feComposite in="d" in2="er" operator="out" result="rim"/>
      <feColorMatrix in="rim" type="matrix" values=".6 0 0 0 0  0 .56 0 0 0  0 0 .66 0 0  0 0 0 .55 0" result="rd"/>
      <feGaussianBlur in="rd" stdDeviation=".7" result="rb"/>
      <feMerge><feMergeNode in="gr"/><feMergeNode in="rb"/></feMerge>
    </filter>
    <filter id="wct" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="2" result="w"/>
      <feDisplacementMap in="SourceGraphic" in2="w" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs></svg>`;
  document.body.appendChild(defs.firstChild);

  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const bush = (cx, y, w) => `<g filter="url(#wc)"><ellipse cx="${cx}" cy="${y}" rx="${w}" ry="${w * .22}" fill="#a9b97a" opacity=".85"/><ellipse cx="${cx + w * .8}" cy="${y + 2}" rx="${w * .7}" ry="${w * .16}" fill="#8fa266" opacity=".75"/></g>`;

  /* 水彩路邊物件 */
  const OBJ = {
    /* 人頭牆：選舉公報欄 */
    bulletin: { w: 430, h: 340, svg: `<svg viewBox="0 0 430 340">
      <g filter="url(#wc)"><rect x="62" y="236" width="14" height="104" fill="#8a6a55"/><rect x="354" y="236" width="14" height="104" fill="#8a6a55"/></g>
      <g class="bump anc"><g filter="url(#wc)"><path d="M8 28 L215 4 L422 28Z" fill="#9b5fa8" ${OL}/><rect x="18" y="28" width="394" height="214" rx="4" fill="#8a6a55" ${OL}/>
          <rect x="30" y="62" width="370" height="170" fill="#dcc7a4"/><rect x="30" y="34" width="370" height="24" fill="${F}" opacity=".9"/></g>
        <g filter="url(#wct)"><text x="215" y="53" text-anchor="middle" font-size="18" fill="#fff" letter-spacing="10" ${SERIF}>選舉公報</text></g>
        <g filter="url(#wc)">${(() => { const r = rnd(3), BAND = ['#2e9e4f', '#3c64c8', '#9b5fa8', '#29b6b6', '#8a8290', '#d77fa6', '#c08a3e']; let o = '';
          for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) { const x = 37 + i * 52, y = 68 + row * 82, rr = (r() - .5) * 7;
            let t = ''; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const hx = x + 4 + a * 19, hy = y + 15 + b * 22;
              t += `<rect x="${hx}" y="${hy}" width="17" height="19" fill="#ecdde3"/><circle cx="${hx + 8.5}" cy="${hy + 7}" r="4" fill="#8a5a8e"/><path d="M${hx + 2} ${hy + 19} C${hx + 2} ${hy + 11} ${hx + 15} ${hy + 11} ${hx + 15} ${hy + 19}Z" fill="#a77aa9"/>`; }
            o += `<g class="wk-post"><g transform="rotate(${rr.toFixed(1)} ${x + 22} ${y})"><rect x="${x}" y="${y}" width="44" height="74" fill="#fbf6ee" stroke="#5d5560" stroke-opacity=".4" stroke-width="1.2"/><rect x="${x + 4}" y="${y + 5}" width="36" height="7" fill="${BAND[(i + row * 3) % 7]}" opacity=".85"/>${t}<rect x="${x + 5}" y="${y + 62}" width="34" height="3" fill="#b9aab4"/><rect x="${x + 5}" y="${y + 67}" width="24" height="3" fill="#b9aab4"/><circle cx="${x + 22}" cy="${y + 2}" r="2.8" fill="#d14b6a"/></g></g>`; }
          return o; })()}</g></g></svg>` },
    /* 報攤 */
    newsstand: { w: 380, h: 300, svg: `<svg viewBox="0 0 380 300">
      <g class="bump"><g filter="url(#wc)"><rect x="40" y="90" width="300" height="210" fill="#e9dccb" ${OL}/>
        ${Array.from({ length: 6 }, (_, i) => `<rect x="${30 + i * 54}" y="60" width="54" height="34" fill="${i % 2 ? '#fbf6ee' : '#7fa07a'}"/><circle cx="${57 + i * 54}" cy="94" r="27" fill="${i % 2 ? '#fbf6ee' : '#7fa07a'}"/>`).join('')}
        <rect x="56" y="140" width="268" height="12" fill="#a08fac"/></g></g>
      <g class="anc" filter="url(#wc)">${(() => { const r = rnd(5); let o = ''; for (let i = 0; i < 5; i++) { const x = 60 + i * 52; o += `<g class="wk-post"><rect x="${x}" y="${160 + r() * 8}" width="44" height="58" fill="#fbf6ee" ${OL}/><rect x="${x + 6}" y="${170 + r() * 8}" width="32" height="7" fill="${i % 2 ? F : '#6d6470'}" opacity=".8"/><rect x="${x + 6}" y="${184}" width="26" height="4" fill="#9d919c"/><rect x="${x + 6}" y="${193}" width="30" height="4" fill="#9d919c"/></g>`; } return o; })()}</g>
      <g filter="url(#wc)"><rect x="60" y="230" width="260" height="70" fill="#d7c6b3"/></g>
      </svg>` },
    /* 舉牌民眾 */
    crowd: { w: 460, h: 330, svg: `<svg viewBox="0 0 460 330">
      <g class="anc">${[[60, '#b98ccb', '#f0bccf'], [140, '#7fa07a', '#fbf6ee'], [220, '#d77fa6', '#fbe3a8'], [300, '#8e98bf', '#f0bccf'], [380, '#9b5fa8', '#fbf6ee']].map(([x, body, card], i) => `
        <g class="wk-raise"><g filter="url(#wc)"><rect x="${x - 3}" y="${86 + (i % 2) * 14}" width="6" height="${168 - (i % 2) * 6}" fill="#8f8a96"/><rect x="${x - 36}" y="${40 + (i % 2) * 14}" width="72" height="52" rx="3" fill="${card}" ${OL}/></g>
          <g filter="url(#wct)"><rect x="${x - 24}" y="${56 + (i % 2) * 14}" width="48" height="8" rx="3" fill="${F}" opacity=".85"/><rect x="${x - 18}" y="${72 + (i % 2) * 14}" width="36" height="6" rx="3" fill="#6d6470" opacity=".6"/></g></g>`).join('')}</g>
      <g class="bump" filter="url(#wc)">${[[60, '#b98ccb'], [140, '#7fa07a'], [220, '#d77fa6'], [300, '#8e98bf'], [380, '#9b5fa8']].map(([x, c], i) => `
        <path d="M${x - 30} 330 C${x - 30} 250 ${x + 30} 250 ${x + 30} 330Z" fill="${c}" opacity=".9"/>${i % 2 ? '' : `<path d="M${x - 25} 262 C${x - 30} 214 ${x - 20} 196 ${x} 196 C${x + 20} 196 ${x + 30} 214 ${x + 25} 262Z" fill="#5d4a5a"/>`}<circle cx="${x}" cy="${222 + (i % 2) * 8}" r="21" fill="#ecd2bf"/><path d="M${x - 22} ${222 + (i % 2) * 8} C${x - 22} ${198 + (i % 2) * 8} ${x + 22} ${198 + (i % 2) * 8} ${x + 22} ${222 + (i % 2) * 8} C${x + 10} ${210 + (i % 2) * 8} ${x - 10} ${210 + (i % 2) * 8} ${x - 22} ${222 + (i % 2) * 8}Z" fill="#5d4a5a"/><rect x="${x + 4}" y="250" width="7" height="34" rx="3" fill="#ecd2bf" transform="rotate(-20 ${x + 7} 284)"/>`).join('')}</g></svg>` },
    /* 海報牆 */
    wall: { w: 480, h: 270, svg: `<svg viewBox="0 0 480 270">
      <g class="bump anc"><g filter="url(#wc)"><rect x="0" y="62" width="480" height="208" fill="#ddd2dc" ${OL}/><rect x="-6" y="50" width="492" height="18" fill="#c3b6c4"/>${[110, 160, 210].map(y => `<rect x="0" y="${y}" width="480" height="2" fill="#c9bcc8"/>`).join('')}</g>
        <g filter="url(#wc)">${(() => { const r = rnd(7), C = ['#e8a6c0', '#b98ccb', '#9b5fa8', '#d77fa6', '#f0bccf', '#7d4290', '#c9a3d6']; let o = '';
          for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const rr = r(), x = 14 + i * 51 + rr * 6, y = 78 + row * 62 + rr * 4;
            o += `<g class="wk-post"><rect x="${x}" y="${y}" width="42" height="52" fill="${C[(i + row * 2) % C.length]}" transform="rotate(${(rr - .5) * 6} ${x + 21} ${y})"/><circle cx="${x + 21}" cy="${y + 20}" r="9" fill="#fbf6ee" opacity=".55"/></g>`; } return o; })()}</g></g></svg>` }
  };
  const PICK = { '02': 'bulletin', '03': 'crowd', '10': 'wall' };
  const BAL = { ax: 62, ay: 80, len: 250 };   // 氣球綁繩點（車圖座標）；len 為氣球含繩總高
  const BALLOON = `<svg viewBox="0 0 140 250"><g class="bl-sway">
    <path d="M70 142 C62 172 80 205 70 250" fill="none" stroke="#6d6470" stroke-width="2.2" stroke-opacity=".75"/>
    <g filter="url(#wc)"><ellipse cx="70" cy="70" rx="54" ry="64" fill="#de7fae"/><ellipse cx="62" cy="62" rx="40" ry="48" fill="#eba2c5" opacity=".8"/><path d="M62 132 L78 132 L74 143 L66 143Z" fill="#c25f93"/></g>
    <ellipse cx="46" cy="40" rx="9" ry="16" fill="#fff" opacity=".55" transform="rotate(-25 46 40)"/></g></svg>`;
  const RAINBOW = `<svg viewBox="0 0 1000 520"><defs><filter id="rbw" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="10"/><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g fill="none" stroke-width="24" opacity=".8" filter="url(#rbw)">${['#de7f7c', '#eda76d', '#f0d37e', '#a3c98b', '#86c6cc'].map((c, i) => `<path d="M${30 + i * 22} 520 A${470 - i * 22} ${470 - i * 22} 0 0 1 ${970 - i * 22} 520" stroke="${c}"/>`).join('')}</g></svg>`;
  const GUST = (leaf, c) => `<svg viewBox="0 0 440 90"><g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" filter="url(#wct)"><path d="M4 50 C90 20 170 76 250 46 S370 18 410 40 c22 12 6 40 -16 28"/><path d="M60 70 C130 56 200 84 280 66" stroke-width="2.5" opacity=".7"/></g>${leaf ? `<g filter="url(#wc)"><ellipse cx="300" cy="24" rx="12" ry="6" fill="#8fa266" transform="rotate(-30 300 24)"/><ellipse cx="160" cy="80" rx="9" ry="5" fill="#a9b97a" transform="rotate(25 160 80)"/></g>` : ''}</svg>`;
  const WIND = `<div class="jr-wind">${[[1, '#b39ad6'], [0, '#8e98bf'], [1, '#c9a3d6'], [0, '#b39ad6'], [1, '#8e98bf']].map(([l, c]) => GUST(l, c)).join('')}</div>`;

  /* 調整段落順序：人頭牆 → 名字 → 號外 → 雙北圖表 */
  const blockOf = id => { const e = document.getElementById(id); return e ? (e.closest('.sec-hold') || e) : null; };
  const introB = blockOf('intro'), headsB = blockOf('heads'), namesB = blockOf('names'), infoB = blockOf('info');
  if (headsB && namesB) headsB.after(namesB);
  if (introB && namesB) {   // 以原本第一段版面作為「號外」段
    namesB.after(introB);
    const sec = introB.matches('section') ? introB : introB.querySelector('section');
    sec.id = 'extra'; const pg = sec.querySelector('.txt-pg'); if (pg) pg.textContent = '號外';
  }
  if (infoB) (blockOf('extra') || namesB || headsB).after(infoB);
  const namesSec = document.getElementById('names');
  { const ex = document.getElementById('extra'); if (ex) ex.insertAdjacentHTML('afterbegin', '<div class="jr-xrain" aria-hidden="true"></div>'); }
  if (headsB) { headsB.style.position = 'relative'; headsB.style.zIndex = 2; }
  const heroH1 = document.querySelector('#hero .hero-title h1');
  const TITLE = '題題題題題題<br>題題題題題';

  const main = document.querySelector('main'), hero = document.getElementById('hero');
  const blocks = [...main.children].filter(el => !el.querySelector('#heroPin') && el.id !== 'heroPin' && (el.matches('section') || el.classList.contains('sec-hold')));
  let balloonOn = !!namesSec;
  const EMPTY = { w: 0, h: 0, svg: '' };
  const scenes = blocks.map((blk, k) => {
    const sec = blk.matches('section') ? blk : blk.querySelector('section');
    const pg = sec.querySelector('.txt-pg');
    const no = pg ? pg.textContent.trim() : String(k + 1).padStart(2, '0');
    const type = sec.id === 'names' ? 'rise' : sec.id === 'extra' ? 'descend' : sec.id === 'info' ? 'rainbow' : 'road';
    const O = type === 'rise' ? OBJ.bulletin : type === 'descend' || type === 'rainbow' ? OBJ.newsstand : OBJ[sec.id === 'heads' ? 'bulletin' : PICK[no] || 'crowd'];
    const first = k === 0, statSky = type === 'rise' || type === 'descend', sky = first || statSky;
    const el = document.createElement('div'); el.className = `jr ${type}${first ? ' first' : ''}`;
    el.innerHTML = `<div class="jr-stage">${statSky ? '<div class="jr-skystatic"></div>' : ''}<div class="jr-world">
      ${sky ? `<div class="jr-skytop">${first ? `<div class="jr-skytile flip" style="top:0"></div><blockquote class="jr-quote" style="top:${QUOTE_Y * 100}vh">${QUOTE}</blockquote>` : ''}</div>` : ''}
      <div class="jr-base${statSky ? ' nosky' : ''}" style="top:${sky ? '160vh' : '0'}">${LAYERS.map((L, i) => `<div class="jr-lay ${L.cls}"></div>${type === 'rainbow' && i === 1 ? `<div class="jr-rainbow">${RAINBOW}</div>` : ''}`).join('')}
      ${first && TITLE ? `<div class="jr-title"><h1>${TITLE}</h1></div>` : ''}
      <div class="jr-ground"><div class="jr-obj">${O.svg}</div></div>
      <div class="jr-truck"><img class="b" src="${A}truck.png" alt=""><img class="w" src="${A}wheel_322.png" alt=""><img class="w" src="${A}wheel_686.png" alt="">
        <svg class="jr-waves" viewBox="0 0 60 80" aria-hidden="true"><g fill="none" stroke="${F}" stroke-width="5" stroke-linecap="round" filter="url(#wct)"><path d="M6 10 Q30 40 6 70"/><path d="M6 10 Q30 40 6 70"/><path d="M6 10 Q30 40 6 70"/></g></svg>
        ${balloonOn ? `<div class="jr-balloon">${BALLOON}</div>` : ''}</div>
      </div></div><div class="jr-paper"></div>${type === 'rise' ? WIND : ''}
      ${type === 'descend' || type === 'rainbow' ? '<div class="jr-raintint"></div><div class="jr-rain"></div>' : ''}
      <div class="jr-fade"></div></div>`;
    if (type === 'rise') balloonOn = false;
    main.insertBefore(el, blk);
    const q = s => el.querySelector(s);
    return { el, k, O, sec, type, sky, first, world: q('.jr-world'), skytiles: [...el.querySelectorAll('.jr-skytile')], quotes: [...el.querySelectorAll('.jr-quote')],
      stage: q('.jr-base'), lays: LAYERS.map(L => q('.' + L.cls)), ground: q('.jr-ground'), obj: q('.jr-obj'), truck: q('.jr-truck'), waves: q('.jr-waves'),
      wheels: [...el.querySelectorAll('.jr-truck .w')], fade: q('.jr-fade'), balloon: q('.jr-truck .jr-balloon'), title: q('.jr-title'), skystat: q('.jr-skystatic'),
      wind: q('.jr-wind'), rain: q('.jr-rain'), raintint: q('.jr-raintint'), rainbow: q('.jr-rainbow'), d: 0, last: null, puffT: 0, parked: false, timers: [] };
  });
  const riseS = scenes.find(S => S.type === 'rise');
  if (riseS) riseS.obj.classList.add('awake');   // 公報欄一開始即為貼滿狀態
  if (riseS && namesB) {
    Object.assign(namesB.style, { marginTop: '-100vh', position: 'relative', zIndex: 2 }); riseS.float = namesB; riseS.floatY = 0;
    const sp = namesB.querySelector('.sec-hold-sp'); if (sp) sp.style.height = '110vh';   // 氣球飛走後保留一段停留
    // 氣球飛走處輕微吸附
    namesB.insertAdjacentHTML('beforeend', '<div class="jr-snap" aria-hidden="true"></div>');
    document.documentElement.style.scrollSnapType = 'y proximity';
  }
  const nextBg = S => getComputedStyle(S.sec).backgroundColor;
  // 全頁共用氣球
  const gBal = document.createElement('div'); gBal.className = 'jr-gballoon'; gBal.innerHTML = `<div class="lean">${BALLOON}</div>`; document.body.appendChild(gBal);
  const gLean = gBal.firstChild;

  let s = 1, tw = 0, x0 = 0, xT = 0, GAP = 0, ih = 0, iw = 0;
  const objCx = S => xT + tw * 1.03 + S.O.w * s / 2;   // 停站時物件中心（畫面座標）
  // 推近時鏡頭同步移向目標，使其置中
  const zoomTo = (pt, k, z, fy = .6) => { const c = ease(Math.min(1, z * 1.4)), tx = pt.x * (1 - k) + (iw / 2 - pt.x) * c, ty = pt.y * (1 - k) + (ih * .5 - pt.y) * c * fy; return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k})`; };
  function layout() {
    ih = innerHeight; iw = innerWidth;
    s = ih / IMG_H; tw = TRUCK.w * s; x0 = TRUCK.x * s;
    xT = Math.max(x0, Math.min(iw * .2, iw - tw * 1.03 - 470 * s - 24)); GAP = Math.max(iw * 1.15, 1000 * s);
    const skySize = `${IMG_W * 2 * s}px ${ih}px`;
    if (hero) hero.style.backgroundSize = `${IMG_W * 2 * s}px ${IMG_H * s}px`;
    const tall = `${IMG_W * 2 * s}px ${ih * 1.6}px`;   // 天空拉高 1.6 倍，製造視差
    if (namesSec) namesSec.style.backgroundSize = tall;
    Object.assign(gBal.style, { width: 140 * s + 'px', height: BAL.len * s + 'px' });
    { const sn = namesB && namesB.querySelector('.jr-snap'); if (sn) sn.style.top = .34 * (namesB.offsetHeight - ih) + 'px'; }
    scenes.forEach(S => {
      if (S.sky) {
        const H = SKY * ih; S.stage.style.top = H + 'px'; S.el.querySelector('.jr-skytop').style.height = H + 'px';
        S.skytiles.forEach(t => { t.style.height = H + 'px'; t.style.backgroundSize = `${IMG_W * 2 * s}px ${H}px`; });
      }
      if (S.skystat) S.skystat.style.backgroundSize = tall;
      S.stage.style.height = ih + 'px';
      S.lays.forEach((e, i) => { const L = LAYERS[i]; e.style.top = L.top * s + 'px'; e.style.height = L.h * s + 'px'; e.style.backgroundSize = `${IMG_W * 2 * s}px ${L.h * s}px`; });
      Object.assign(S.truck.style, { width: tw + 'px', height: TRUCK.h * s + 'px', top: TRUCK.y * s + 'px' });
      S.wheels.forEach((w, i) => Object.assign(w.style, { left: (TRUCK.wheels[i][0] - TRUCK.x) * s + 'px', top: (TRUCK.wheels[i][1] - TRUCK.y) * s + 'px', width: TRUCK.r * 2 * s + 'px', height: TRUCK.r * 2 * s + 'px' }));
      Object.assign(S.waves.style, { left: 498 * s + 'px', top: 2 * s + 'px', width: 60 * s + 'px', height: 80 * s + 'px' });
      S.waves.style.setProperty('--dist', (TRUCK.w * 1.03 - 498 + 60) * s + 'px');
      if (S.balloon) Object.assign(S.balloon.style, { left: (BAL.ax - 70) * s + 'px', top: (BAL.ay - BAL.len) * s + 'px', width: 140 * s + 'px', height: BAL.len * s + 'px' });
      if (S.title) Object.assign(S.title.style, { left: Math.max(iw * .06, 40) + 'px', top: ih * .07 + 'px', bottom: 'auto' });
      const ok = S.type === 'rainbow' || S.type === 'rise' ? S.k : S.k + 1;   // 這兩段開始時，車輛停在上一站旁
      Object.assign(S.obj.style, { left: x0 + ok * GAP + tw * 1.03 + 'px', top: (BASE - S.O.h) * s + 'px', width: S.O.w * s + 'px', height: S.O.h * s + 'px' });
      S.objPt = { x: objCx(S), y: (BASE - S.O.h * .55) * s };
      if (S.rainbow) {
        const w = iw * .78, h = w * .52, cx = iw * .6, bot = 690 * s;
        Object.assign(S.rainbow.style, { left: cx - w / 2 + 'px', top: bot - h + 'px', width: w + 'px', height: h + 'px' });
        S.rbPt = { x: cx, y: bot - h * (1 - 94 / 520) };   // 對準彩虹色帶中央
      }
      S.stage.style.transformOrigin = '0 0';
      S.fade.style.background = nextBg(S);
    });
  }

  /* 停站：減速 → 廣播 → 物件動畫 */
  function arrive(S) {
    S.parked = true; S.timers.forEach(clearTimeout);
    S.timers = [setTimeout(() => S.obj.classList.add('awake'), 650)];
  }
  function leave(S, keepAwake) {
    S.parked = false; S.timers.forEach(clearTimeout); S.timers = [];
    S.truck.classList.remove('cast');
    if (!keepAwake) setTimeout(() => { if (!S.parked) S.obj.classList.remove('awake'); }, 600);
  }

  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const t0 = performance.now();

  function drive(S, goal, now, drift) {
    if (S.last === null) S.d = goal;
    S.d += (goal - S.d) * .075; const v = S.last === null ? 0 : S.d - S.last; S.last = S.d;
    const tx = Math.min(x0 + S.d, xT), cam = Math.max(0, S.d - (xT - x0));
    S.lays.forEach((e, i) => { const L = LAYERS[i]; e.style.backgroundPositionX = (-(cam * L.speed) - (L.drift ? drift : 0)) + 'px'; });
    S.skytiles.forEach(t => t.style.backgroundPositionX = (-(cam * .1) - drift) + 'px');   // 與地面天空同步
    S.ground.style.transform = `translateX(${-cam}px)`;
    const moving = Math.abs(v) > .25, bob = moving ? Math.sin(now / 55) * 1.2 : 0;
    S.truck.style.transform = `translate(${tx}px, ${bob}px)`;
    S.wheels.forEach(w => w.style.transform = `rotate(${S.d / (TRUCK.r * s) * 57.3}deg)`);
    if (moving && now - S.puffT > 120) {
      S.puffT = now; const pf = document.createElement('div'); pf.className = 'jr-puff'; const sz = 52 * s;
      Object.assign(pf.style, { width: sz + 'px', height: sz + 'px', left: (tx + 6 * s) + 'px', top: (TRUCK.y + 300) * s + 'px' });
      S.stage.appendChild(pf); setTimeout(() => pf.remove(), 1100);
    }
    return { tx, bob };
  }

  /* 氣球升空段 */
  function riseFrame(S, r, now, drift) {
    const H = SKY * ih, p = clamp((-r.top - ih) / (r.height - 2 * ih));   // 前 100vh 為人頭牆移出時間
    const rv = clamp(-r.top / ih);
    const { tx, bob } = drive(S, S.k * GAP + (rv * .22 + ease(Math.min(1, p / .3)) * .5 + Math.max(0, p - .3) / .7 * .5) * GAP, now, drift);
    const tilt = ease(clamp((p - .42) / .43)), up = H * tilt;
    S.world.style.transform = `translateY(${-H + up}px)`;
    S.skystat.style.backgroundPositionY = -ih * .6 * (1 - tilt) + 'px';
    if (tilt > 0) {
      floatNames(S, 0);
      window.__nmOff = -H * (1 - tilt);   // 鏡頭上移時，文字循環下移以鋪滿畫面
      const hy = H * tilt, fld = document.getElementById('namesField'), tb = document.getElementById('nmTabs');
      const mk = tilt >= 1 ? 'none' : `linear-gradient(to bottom, #000 ${(hy - ih * .62).toFixed(0)}px, transparent ${(hy - ih * .3).toFixed(0)}px)`;   // 文字只出現在地平線以上
      if (fld) { fld.style.webkitMaskImage = mk; fld.style.maskImage = mk; }
      if (tb) tb.style.opacity = clamp((tilt - .85) / .15);
    } else floatNames(S, null);
    const wind = clamp((p - .12) / .1) * (1 - clamp((p - .4) / .12));
    S.wind.style.opacity = wind; S.wind.classList.toggle('on', wind > .02);
    const rel = ease(clamp((p - .3) / .52));
    if (rel <= 0) { S.balloon.style.visibility = ''; S.balloon.style.transform = `rotate(${wind * 18}deg)`; S.bal = null; return; }
    S.balloon.style.visibility = 'hidden';
    const tr = S.truck.getBoundingClientRect(), axS = tr.left + BAL.ax * s, ayS = tr.top + BAL.ay * s;
    const T = balT();
    S.bal = { x: axS + (T.x - axS) * rel, y: ayS + (T.y - ayS) * rel, rot: 18 * (1 - rel) * Math.max(wind, .3) };
  }
  function floatNames(S, want) {
    if (!S.float) return;
    const nat = S.float.getBoundingClientRect().top - S.floatY;
    const y = want === null ? 0 : Math.min(0, want - nat);
    if (Math.abs(y - S.floatY) < .01) return;
    S.floatY = y; S.float.style.transform = y ? `translateY(${y}px)` : '';
    S.float.classList.toggle('jr-float', y < -.5);
    if (!y) { window.__nmOff = 0; const fld = document.getElementById('namesField'), tb = document.getElementById('nmTabs'); if (fld) { fld.style.webkitMaskImage = ''; fld.style.maskImage = ''; } if (tb) tb.style.opacity = ''; }
  }
  const balT = () => ({ x: iw * .5, y: ih * .46 + (BAL.len - 70) * s });   // 氣球升空終點：文字中央
  /* 彩虹段：行駛 → 雨停 → 彩虹出現 → 推近彩虹 → 進入雙北圖表 */
  function rainbowFrame(S, r, now, drift) {
    const p = clamp(-r.top / (r.height - ih));
    drive(S, S.k * GAP + ease(clamp(p / .74)) * GAP * 1.3, now, drift);
    const zi = clamp((p - .78) / .22);
    if (zi > 0) { S.stage.style.transform = zoomTo(S.rbPt, 1 + ease(zi) * 7, zi, 1); S.fade.style.background = nextBg(S); S.fade.style.opacity = clamp((zi - .45) / .45); }
    else { S.stage.style.transform = ''; S.fade.style.background = S.prevBg; S.fade.style.opacity = 1 - clamp(p / .1); }
    const rain = 1 - clamp((p - .18) / .16);
    S.rain.style.opacity = rain * .65; S.raintint.style.opacity = rain * .2;
    S.rainbow.style.opacity = clamp((p - .3) / .2);
  }

  function frame(now) {
    const drift = (now - t0) / 1000 * 6;
    if (hero) hero.style.backgroundPositionX = -drift + 'px';
    if (namesSec) namesSec.style.backgroundPositionX = -drift + 'px';
    let gb = null;
    scenes.forEach(S => {
      if (S.skystat) S.skystat.style.backgroundPositionX = -drift + 'px';
      const r = S.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > ih + 50) { if (S.parked) leave(S); if (S.float) floatNames(S, null); return; }
      if (S.type === 'rise') { riseFrame(S, r, now, drift); if (S.bal) gb = S.bal; return; }
      if (S.type === 'rainbow') return rainbowFrame(S, r, now, drift);
      const tilt = S.sky ? ih * SKY : 0, sc = -r.top;
      S.quotes.forEach(qq => { const c = QUOTE_Y * ih - Math.max(0, Math.min(tilt, sc)); qq.classList.toggle('in', Math.abs(c - ih / 2) < ih * .38); });
      if (S.world) S.world.style.transform = `translateY(${-Math.max(0, Math.min(tilt, sc))}px)`;
      const p0 = clamp((sc - tilt) / (r.height - ih - tilt));
      const HOLD = S.first ? .16 : 0, p = clamp((p0 - HOLD) / (1 - HOLD));   // 第一段：落地後停留，讓讀者看清標題
      drive(S, S.k * GAP + ease(Math.min(1, p / TRAVEL)) * GAP, now, drift);
      const end = (S.k + 1) * GAP;
      const atStop = p >= TRAVEL && p < PARK && Math.abs(S.d - end) < GAP * .006;
      if (atStop && !S.parked) arrive(S);
      else if (S.parked && (p < TRAVEL - .01 || p >= PARK)) leave(S, p >= PARK);
      const z = clamp((p - PARK) / (1 - PARK));
      S.stage.style.transform = z > 0 ? zoomTo(S.objPt, 1 + ease(z) * 2.4, z) : '';
      S.fade.style.opacity = clamp((z - .3) / .6);
      if (S.title) S.title.style.opacity = clamp((sc - tilt * .82) / (tilt * .18)) * (1 - clamp((p0 - HOLD * .7) / (HOLD * .35)));
      if (S.type === 'descend') { S.skystat.style.backgroundPositionY = -ih * .6 * clamp(sc / tilt) + 'px'; const rain = clamp((sc - ih * .45) / (ih * .5));
        S.rain.style.opacity = rain * .65; S.raintint.style.opacity = rain * .2; }
    });
    // 名字段：氣球飄入文字中央後飛走
    if (namesSec) {
      const nr = namesSec.parentElement.classList.contains('sec-hold') ? namesSec.parentElement.getBoundingClientRect() : namesSec.getBoundingClientRect();
      if (nr.top < ih && nr.bottom > 0 && !(riseS && riseS.floatY < -.5)) {
        const e = clamp(1 - nr.top / ih), h = clamp(-nr.top / Math.max(1, nr.height - ih));
        const st = balT(), C = { x: iw * .5, y: ih * .46 + (BAL.len - 70) * s };
        const m = ease(clamp(e * .5 + clamp(h / .05) * .5)), f = ease(clamp((h - .03) / .27));
        gb = { x: st.x + (C.x - st.x) * m + f * 160 * s, y: st.y + (C.y - st.y) * m - f * (ih * .6 + BAL.len * s * 1.2), rot: f * 10 };
        if (f >= .999) gb = null;
      }
    }
    if (gb) { gBal.style.display = 'block'; gBal.style.transform = `translate(${gb.x - 70 * s}px, ${gb.y - BAL.len * s}px)`; gLean.style.transform = `rotate(${gb.rot}deg)`; }
    else gBal.style.display = 'none';
    requestAnimationFrame(frame);
  }
  function mirror(img) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth * 2; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
    return new Promise(res => c.toBlob(b => res(URL.createObjectURL(b)), 'image/png'));
  }
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  Promise.all(LAYERS.map(L => load(L.src).then(mirror))).then(urls => {
    scenes.forEach(S => { S.lays.forEach((e, i) => e.style.backgroundImage = `url(${urls[i]})`); S.skytiles.forEach(t => t.style.backgroundImage = `url(${urls[0]})`); if (S.skystat) S.skystat.style.backgroundImage = `url(${urls[0]})`; });
    if (hero) hero.style.backgroundImage = `url(${urls[0]})`;
    if (namesSec) namesSec.style.backgroundImage = `url(${urls[0]})`;
  });
  scenes.forEach((S, i) => { S.prevBg = i ? getComputedStyle(scenes[i - 1].sec).backgroundColor : '#000'; });
  addEventListener('resize', layout);
  layout(); requestAnimationFrame(frame);
  dispatchEvent(new Event('resize'));
})();

