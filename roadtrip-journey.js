/* 宣傳車捲動動畫：開場標題 → 行駛、停站 → 鏡頭推近物件 → 進入各段內容 */
(function roadJourney() {
  const A = 'ink/', IMG_W = 1672, IMG_H = 941, F = '#d63a7c';
  const LAYERS = [
    { cls: 'jr-sky', src: A + 'sky-mirror.png', top: 0, h: IMG_H, speed: .1, drift: 6 },
    { cls: 'jr-scene', src: A + 'city.png', top: 150, h: 672, speed: .45 },
    { cls: 'jr-road', src: A + 'road-mirror.png', top: 790, h: 151, speed: 1 }
  ];
  /* 沿途地標：每段路一個，由台北開到新北。w/h 為原圖座標尺寸；at 為地標中心在畫面的位置（1 = 右緣），
     ref: 'start' 指該段起點、'stop' 指停站時 */
  const MARKS = {
    heads: { src: 'mark-101', w: 300, h: 524, at: .84, ref: 'start' },            // 台北 101
    names: { src: 'mark-grandhotel', w: 640, h: 384, at: 1.02, ref: 'start' },     // 圓山大飯店
    extra: { src: 'mark-childrenpark', w: 700, h: 412, at: .56, ref: 'stop' },    // 士林兒童新樂園
    voters: { src: 'mark-rainbowbridge', w: 840, h: 282, at: .56, ref: 'stop' },  // 饒河彩虹橋
    career: { src: 'mark-ntbridge', w: 900, h: 464, at: .56, ref: 'stop' },       // 新北大橋
    style: { src: 'mark-ntcityhall', w: 440, h: 464, at: .56, ref: 'stop' },      // 新北市政府
    topics: { src: 'mark-bitan', w: 880, h: 342, at: .56, ref: 'stop' },          // 碧潭吊橋
    gender: { src: 'mark-yehliu', w: 860, h: 396, at: .56, ref: 'stop' },         // 野柳女王頭
    ending: { src: 'mark-loverbridge', w: 860, h: 412, at: 1.25, ref: 'start' }   // 淡水情人橋
  };
  const RAIL_Y = 776;   // 護欄上緣（原圖座標），地標底部對齊此處
  const TRUCK = { x: 162, y: 435, w: 556, h: 375, wheels: [[265, 762], [612, 762]], r: 54 };   // wheels 為輪心，r 為半徑
  const BASE = 808;   // 物件底線（原圖座標）
  const PACE = 2;   // 捲動節奏：數字越大，同樣的捲動距離動畫走得越慢（1 為原速）
  const TRAVEL = .36, PARK = .7;   // 每段進度：0–.36 行駛、.36–.7 停站、.7–1 推近物件
  const SKY = 1.6, QUOTE_Y = .95, 
    QUOTE = `<svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><path class="c" d="M8 16Q130 2 250 14T500 12T750 15T992 10Q984 150 993 300T990 588Q870 600 750 588T500 592T250 587T10 592Q18 450 8 300T8 16Z"/><path class="s" d="M24 40Q140 28 255 38T500 36T745 39T976 35M26 566Q140 574 255 563T500 568T745 564T974 565"/></svg><i></i><i></i><i></i><i></i><p><span>2026 年 11 月的臺灣，</span><span>從南到北、</span><span>每條大路小巷，</span><span>都能看見她們的身影、</span><span>聽見她們的呼喊。</span></p><p><span>粉色、</span><span>藍色、</span><span>綠色、</span><span>紫色……</span><span>街道繽紛燦爛，</span><span>宛如一場盛大的色彩祭典。</span></p><p><span>九合一大選，</span><span>是她們理念的戰場，</span><span>更是一場關於「被看見」的角力賽。</span></p><p><span>「台北有姐，下一代更有解」、</span><span>「咱新莊a查某囝」、</span><span>「三寶媽進議會」</span></p><p><span>每一面看板、</span><span>布條和口號，</span><span>都是這些女性參選人，</span><span>遞給選民的一張名片。</span></p><p><span>然而這張名片上印的，</span><span>是她們想對選民說的話，</span><span>還是社會期待她們說的話？</span></p>`;
  /* 大聲公放送的標語：取自「女性候選人彙整表」宣傳標語欄，每列輪播一組 [左緣 vw, 標語] */
  const CAST = [
    [5, ['台北有姐 服務有解', '葳您發聲', '婦幼律師 為您發聲', '有事找佩呈']],
    [11, ['挺美的', '送醫師 進議會', '和你站同邊', '咱新莊a查某囝']],
    [14, ['議會新女力 問政即戰力', '最資深的新人', '父母安心 孩子放心', '用法律保護 用教育守護']],
    [11, ['士北向前，杏福同行', '真 勤 快', '民主之花 新女力', '竹音在']],
    [5, ['馬上有改變 年輕有戰力', '堅定支持，挺好的', '牛奶阿姨', '與民同行倢出用心']]
  ];
  const brk = t => innerWidth < 760 ? t.replace(/(\S{2}) (?=\S{2})/, '$1\n').replace('，', '，\n') : t;   // 手機分兩行
  const OL = 'stroke="#5d5560" stroke-opacity=".55" stroke-width="2.5"';
  const SERIF = 'font-family="Noto Serif TC, Songti TC, serif" font-weight="800"';

  const css = `
  .jr { position: relative; height: ${100 + 80 * PACE}vh; background: #fff; }
  .jr.first { height: ${100 + 500 * PACE}vh; }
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
  .jr-skytile.flip { background-position-y: 0; }
  .jr-quote { position: absolute; left: 50%; width: min(760px, 84vw); transform: translate(-50%, -50%); margin: 0; text-align: left;
    font-family: var(--serif, serif); font-weight: 700; font-size: clamp(17px, 1.7vw, 24px); line-height: 1.9; color: #3a2440; opacity: 0; transition: opacity .7s ease; }
  .jr-quote.in { opacity: 1; }
  .jr-quote p { margin: 0 0 1.1em; }
  .jr-quote p:last-child { margin-bottom: 0; }
  .jr-quote cite { display: block; margin-top: 16px; font-style: normal; font-size: .6em; letter-spacing: .12em; color: #a3267f; }
  .hero-steps .hq-step:not(:first-child) { display: none !important; }
  #hero .hero-shade { display: none !important; }
  .hq { text-shadow: 0 0 2px rgba(40,10,40,.9), 0 2px 10px rgba(40,10,40,.85), 0 0 28px rgba(40,10,40,.6); }

  /* 紙紋質感 */
  .jr-paper { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .45; z-index: 2; background-attachment: fixed;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); }
  .jr-fade { position: absolute; inset: 0; pointer-events: none; opacity: 0; z-index: 5; }

  /* 路邊物件 */
  .jr-mark { position: absolute; left: 0; max-width: none; pointer-events: none; will-change: transform; }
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
  .jr.rise { height: ${200 + 220 * PACE}vh; margin-top: -100vh; z-index: 1; }   /* 疊在人頭牆後方 */
  .jr.rainbow { height: ${100 + 260 * PACE}vh; }
  #hero .hero-title h1 { display: none !important; }
  #hero .hero-title { align-items: flex-start !important; justify-content: flex-end !important; text-align: left !important; padding: 0 6vw 13vh !important; }
  .txt-pg { display: none !important; }   /* 隱藏頁碼標籤 */
  .jr-title { position: absolute; transform: none; text-align: left; opacity: 0; pointer-events: none; white-space: nowrap; }
  .jr-skystatic { position: absolute; inset: 0; background-repeat: repeat-x; background-attachment: fixed; background-color: #ffffff; }
  .jr-base.nosky .jr-sky { display: none; }
  .sec-hold.jr-float #names { background-image: none !important; background-color: transparent !important; }   /* 透出背景天空 */
  .sec-hold.jr-float #names::after { display: none; }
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
  .jr.descend { height: ${100 + 270 * PACE}vh; }
  .jr-rain { position: absolute; inset: 0; pointer-events: none; z-index: 6; opacity: 0;
    background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cg%20stroke%3D%27%23606c96%27%20stroke-opacity%3D%270.55%27%20stroke-width%3D%271.6%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%2730%27%20y1%3D%27186%27%20x2%3D%2735%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%2730%27%20y1%3D%27-34%27%20x2%3D%2735%27%20y2%3D%27-4%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27109%27%20x2%3D%2760%27%20y2%3D%27133%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27-111%27%20x2%3D%2760%27%20y2%3D%27-87%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27174%27%20x2%3D%27147%27%20y2%3D%27191%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27-46%27%20x2%3D%27147%27%20y2%3D%27-29%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27184%27%20x2%3D%2711%27%20y2%3D%27208%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27-36%27%20x2%3D%2711%27%20y2%3D%27-12%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%270%27%20x2%3D%27172%27%20y2%3D%2724%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%27-220%27%20x2%3D%27172%27%20y2%3D%27-196%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%2750%27%20x2%3D%27165%27%20y2%3D%2783%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%27-170%27%20x2%3D%27165%27%20y2%3D%27-137%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%277%27%20x2%3D%27201%27%20y2%3D%2723%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%27-213%27%20x2%3D%27201%27%20y2%3D%27-197%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27207%27%20x2%3D%27123%27%20y2%3D%27229%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27-13%27%20x2%3D%27123%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%2793%27%20x2%3D%2751%27%20y2%3D%27109%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%27-127%27%20x2%3D%2751%27%20y2%3D%27-111%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%2796%27%20x2%3D%2753%27%20y2%3D%27121%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%27-124%27%20x2%3D%2753%27%20y2%3D%27-99%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%2751%27%20x2%3D%2755%27%20y2%3D%2771%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%27-169%27%20x2%3D%2755%27%20y2%3D%27-149%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%2764%27%20x2%3D%27104%27%20y2%3D%2780%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%27-156%27%20x2%3D%27104%27%20y2%3D%27-140%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27122%27%20x2%3D%27189%27%20y2%3D%27150%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27-98%27%20x2%3D%27189%27%20y2%3D%27-70%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27218%27%20x2%3D%2747%27%20y2%3D%27250%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27-2%27%20x2%3D%2747%27%20y2%3D%2730%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%2773%27%20x2%3D%2732%27%20y2%3D%27102%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%27-147%27%20x2%3D%2732%27%20y2%3D%27-118%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27206%27%20x2%3D%27161%27%20y2%3D%27230%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27-14%27%20x2%3D%27161%27%20y2%3D%2710%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27147%27%20x2%3D%27186%27%20y2%3D%27169%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27-73%27%20x2%3D%27186%27%20y2%3D%27-51%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27194%27%20x2%3D%27135%27%20y2%3D%27225%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-26%27%20x2%3D%27135%27%20y2%3D%275%27/%3E%3C/g%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27340%27%20height%3D%27340%27%3E%3Cg%20stroke%3D%27%2382648f%27%20stroke-opacity%3D%270.45%27%20stroke-width%3D%272.2%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%27325%27%20y1%3D%27322%27%20x2%3D%27328%27%20y2%3D%27339%27/%3E%3Cline%20x1%3D%27325%27%20y1%3D%27-18%27%20x2%3D%27328%27%20y2%3D%27-1%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27284%27%20x2%3D%2734%27%20y2%3D%27313%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27-56%27%20x2%3D%2734%27%20y2%3D%27-27%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27105%27%20x2%3D%27233%27%20y2%3D%27132%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27-235%27%20x2%3D%27233%27%20y2%3D%27-208%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27198%27%20x2%3D%27210%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27-142%27%20x2%3D%27210%27%20y2%3D%27-124%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27134%27%20x2%3D%27152%27%20y2%3D%27163%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27-206%27%20x2%3D%27152%27%20y2%3D%27-177%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27323%27%20x2%3D%27343%27%20y2%3D%27349%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27-17%27%20x2%3D%27343%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%2791%27%20x2%3D%27154%27%20y2%3D%27108%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%27-249%27%20x2%3D%27154%27%20y2%3D%27-232%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27158%27%20x2%3D%2713%27%20y2%3D%27180%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27-182%27%20x2%3D%2713%27%20y2%3D%27-160%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27303%27%20x2%3D%27134%27%20y2%3D%27329%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-37%27%20x2%3D%27134%27%20y2%3D%27-11%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%2780%27%20x2%3D%27194%27%20y2%3D%2797%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%27-260%27%20x2%3D%27194%27%20y2%3D%27-243%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%2746%27%20x2%3D%27115%27%20y2%3D%2772%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%27-294%27%20x2%3D%27115%27%20y2%3D%27-268%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27229%27%20x2%3D%27343%27%20y2%3D%27249%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27-111%27%20x2%3D%27343%27%20y2%3D%27-91%27/%3E%3C/g%3E%3C/svg%3E"); background-size: 220px 220px, 340px 340px; animation: jrRain .55s linear infinite; }
  /* 號外段背景雨絲 */
  .rainy { overflow: hidden; }
  .rainy > *:not(.jr-xrain) { position: relative; z-index: 1; }
  .jr-xrain { position: absolute; inset: -10px; pointer-events: none; z-index: 0; opacity: .5;
    background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cg%20stroke%3D%27%23606c96%27%20stroke-opacity%3D%270.55%27%20stroke-width%3D%271.6%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%2730%27%20y1%3D%27186%27%20x2%3D%2735%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%2730%27%20y1%3D%27-34%27%20x2%3D%2735%27%20y2%3D%27-4%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27109%27%20x2%3D%2760%27%20y2%3D%27133%27/%3E%3Cline%20x1%3D%2756%27%20y1%3D%27-111%27%20x2%3D%2760%27%20y2%3D%27-87%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27174%27%20x2%3D%27147%27%20y2%3D%27191%27/%3E%3Cline%20x1%3D%27143%27%20y1%3D%27-46%27%20x2%3D%27147%27%20y2%3D%27-29%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27184%27%20x2%3D%2711%27%20y2%3D%27208%27/%3E%3Cline%20x1%3D%276%27%20y1%3D%27-36%27%20x2%3D%2711%27%20y2%3D%27-12%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%270%27%20x2%3D%27172%27%20y2%3D%2724%27/%3E%3Cline%20x1%3D%27168%27%20y1%3D%27-220%27%20x2%3D%27172%27%20y2%3D%27-196%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%2750%27%20x2%3D%27165%27%20y2%3D%2783%27/%3E%3Cline%20x1%3D%27159%27%20y1%3D%27-170%27%20x2%3D%27165%27%20y2%3D%27-137%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%277%27%20x2%3D%27201%27%20y2%3D%2723%27/%3E%3Cline%20x1%3D%27198%27%20y1%3D%27-213%27%20x2%3D%27201%27%20y2%3D%27-197%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27207%27%20x2%3D%27123%27%20y2%3D%27229%27/%3E%3Cline%20x1%3D%27119%27%20y1%3D%27-13%27%20x2%3D%27123%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%2793%27%20x2%3D%2751%27%20y2%3D%27109%27/%3E%3Cline%20x1%3D%2748%27%20y1%3D%27-127%27%20x2%3D%2751%27%20y2%3D%27-111%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%2796%27%20x2%3D%2753%27%20y2%3D%27121%27/%3E%3Cline%20x1%3D%2749%27%20y1%3D%27-124%27%20x2%3D%2753%27%20y2%3D%27-99%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%2751%27%20x2%3D%2755%27%20y2%3D%2771%27/%3E%3Cline%20x1%3D%2751%27%20y1%3D%27-169%27%20x2%3D%2755%27%20y2%3D%27-149%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%2764%27%20x2%3D%27104%27%20y2%3D%2780%27/%3E%3Cline%20x1%3D%27101%27%20y1%3D%27-156%27%20x2%3D%27104%27%20y2%3D%27-140%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27122%27%20x2%3D%27189%27%20y2%3D%27150%27/%3E%3Cline%20x1%3D%27184%27%20y1%3D%27-98%27%20x2%3D%27189%27%20y2%3D%27-70%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27218%27%20x2%3D%2747%27%20y2%3D%27250%27/%3E%3Cline%20x1%3D%2741%27%20y1%3D%27-2%27%20x2%3D%2747%27%20y2%3D%2730%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%2773%27%20x2%3D%2732%27%20y2%3D%27102%27/%3E%3Cline%20x1%3D%2727%27%20y1%3D%27-147%27%20x2%3D%2732%27%20y2%3D%27-118%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27206%27%20x2%3D%27161%27%20y2%3D%27230%27/%3E%3Cline%20x1%3D%27156%27%20y1%3D%27-14%27%20x2%3D%27161%27%20y2%3D%2710%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27147%27%20x2%3D%27186%27%20y2%3D%27169%27/%3E%3Cline%20x1%3D%27183%27%20y1%3D%27-73%27%20x2%3D%27186%27%20y2%3D%27-51%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27194%27%20x2%3D%27135%27%20y2%3D%27225%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-26%27%20x2%3D%27135%27%20y2%3D%275%27/%3E%3C/g%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%27340%27%20height%3D%27340%27%3E%3Cg%20stroke%3D%27%2382648f%27%20stroke-opacity%3D%270.45%27%20stroke-width%3D%272.2%27%20stroke-linecap%3D%27round%27%3E%3Cline%20x1%3D%27325%27%20y1%3D%27322%27%20x2%3D%27328%27%20y2%3D%27339%27/%3E%3Cline%20x1%3D%27325%27%20y1%3D%27-18%27%20x2%3D%27328%27%20y2%3D%27-1%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27284%27%20x2%3D%2734%27%20y2%3D%27313%27/%3E%3Cline%20x1%3D%2729%27%20y1%3D%27-56%27%20x2%3D%2734%27%20y2%3D%27-27%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27105%27%20x2%3D%27233%27%20y2%3D%27132%27/%3E%3Cline%20x1%3D%27228%27%20y1%3D%27-235%27%20x2%3D%27233%27%20y2%3D%27-208%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27198%27%20x2%3D%27210%27%20y2%3D%27216%27/%3E%3Cline%20x1%3D%27206%27%20y1%3D%27-142%27%20x2%3D%27210%27%20y2%3D%27-124%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27134%27%20x2%3D%27152%27%20y2%3D%27163%27/%3E%3Cline%20x1%3D%27146%27%20y1%3D%27-206%27%20x2%3D%27152%27%20y2%3D%27-177%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27323%27%20x2%3D%27343%27%20y2%3D%27349%27/%3E%3Cline%20x1%3D%27338%27%20y1%3D%27-17%27%20x2%3D%27343%27%20y2%3D%279%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%2791%27%20x2%3D%27154%27%20y2%3D%27108%27/%3E%3Cline%20x1%3D%27151%27%20y1%3D%27-249%27%20x2%3D%27154%27%20y2%3D%27-232%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27158%27%20x2%3D%2713%27%20y2%3D%27180%27/%3E%3Cline%20x1%3D%279%27%20y1%3D%27-182%27%20x2%3D%2713%27%20y2%3D%27-160%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27303%27%20x2%3D%27134%27%20y2%3D%27329%27/%3E%3Cline%20x1%3D%27129%27%20y1%3D%27-37%27%20x2%3D%27134%27%20y2%3D%27-11%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%2780%27%20x2%3D%27194%27%20y2%3D%2797%27/%3E%3Cline%20x1%3D%27191%27%20y1%3D%27-260%27%20x2%3D%27194%27%20y2%3D%27-243%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%2746%27%20x2%3D%27115%27%20y2%3D%2772%27/%3E%3Cline%20x1%3D%27111%27%20y1%3D%27-294%27%20x2%3D%27115%27%20y2%3D%27-268%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27229%27%20x2%3D%27343%27%20y2%3D%27249%27/%3E%3Cline%20x1%3D%27340%27%20y1%3D%27-111%27%20x2%3D%27343%27%20y2%3D%27-91%27/%3E%3C/g%3E%3C/svg%3E"); background-size: 220px 220px, 340px 340px; animation: jrRain .55s linear infinite; }
  /* 底色：米白水彩紙 */
  .txt-sec, #info { background-color: #ffffff !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); color: #3a2f3a !important; }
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
  .hw { background: #ffffff !important; }
  .hw-stage { background-color: #ffffff !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E") !important; }
  /* 照片牆底色 */
  .wall-sec { background-color: #ffffff !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E") !important; }
  .wall-sec .txt-h { color: #2a2030 !important; } .wall-sec .txt-pg { color: #3a2f3a; opacity: .4; }
  .wall-f { box-shadow: 0 6px 18px rgba(80,60,60,.22) !important; }
  .wall.in .wall-f:hover { box-shadow: 0 14px 30px rgba(80,60,60,.3) !important; }
  /* 內文與圖表底色 */
  .hw-more-item { position: relative; z-index: 0; max-width: 900px !important; padding: 7vh 5vw 6vh; border-radius: 3px;
    background: rgba(255,252,247,.45); border: 1px solid rgba(255,255,255,.6); color: #3a2f3a !important; box-shadow: 0 12px 38px rgba(80,60,60,.16), 0 2px 6px rgba(80,60,60,.08); }
  .hw-more-item .cmp-h { color: #2a2030 !important; }
  .hw-more-item .cmp-p { color: #3a2f3a !important; text-shadow: none !important; }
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
  #names { position: relative; background-color: #ffffff !important; background-repeat: repeat-x; background-attachment: fixed; }
  #names::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .45; z-index: 1; background-attachment: fixed; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .45 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"); }
  #names .txt-pg { color: #3a2440; }
  #names .nm { text-shadow: 0 0 8px rgba(255,250,242,.85); }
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
  /* ===== 墨線網點主題 ===== */
  :root { --ink: #0b0b10; --purple: #d63a7c; --cream: #fff; --hand: "Iansui", "Noto Sans TC", sans-serif;
    --dots: radial-gradient(circle, #0b0b10 1.25px, transparent 1.6px) 0 0 / 6px 6px, radial-gradient(circle, #0b0b10 1.25px, transparent 1.6px) 3px 3px / 6px 6px;
    --wob: 255px 12px 225px 14px / 14px 225px 12px 255px; }
  .jr-paper, #names::after { display: none !important; }
  .txt-sec, #info, .hw-stage, .wall-sec { background-image: none !important; }
  .jr-title h1 { margin: 0; font-size: 1em; color: #0b0b10; font-family: var(--hand); -webkit-text-stroke: .045em #0b0b10; text-shadow: none; }
  .jr-quote { color: #0b0b10; background: #fff; padding: 1.4em 1.6em; border: 5px solid #0b0b10; border-radius: var(--wob); }
  .txt-h, .cmp-h { font-family: var(--hand) !important; -webkit-text-stroke: .04em currentColor; font-weight: 400 !important; color: #0b0b10 !important; }
  .txt-drop::first-letter { font-family: var(--hand); }
  .txt-sec, .txt-p, .hw-more-item, .hw-more-item .cmp-p, #info .info-lede { color: #0b0b10 !important; }
  .jr-truck::before { content: ""; position: absolute; left: 1%; right: -3%; top: 99.3%; height: 8%; background: var(--dots); border-radius: 0 0 40px 40px; }
  .jr-puff { background: #fff; border: 2px solid #0b0b10; }
  .jr-rain, .jr-xrain { filter: brightness(0); } .jr-xrain { opacity: .13; } .jr-xrain::after, .jr-raintint { display: none; }
  .jr-rainbow { mix-blend-mode: normal; -webkit-mask-image: none; mask-image: none; }
  .nm-lab i { display: inline-block; width: 13px; height: 13px; margin-right: 5px; border: 2px solid #0b0b10; border-radius: 3px; vertical-align: -1px; }
  #names:has([data-mode="color"].on) .nm.nm { color: #0b0b10 !important; -webkit-text-stroke: 0; } #names:has([data-mode="color"].on) .nm.nm::before { content: ""; position: absolute; z-index: -1; inset: 12% -.25em; background: var(--vis); border-radius: .3em; } #names:has([data-mode="color"].on) .nm.nm { text-shadow: none; } #names:has([data-mode="color"].on) .nm.nm::before { background: color-mix(in srgb, var(--vis) 72%, #fff); }
  .hw-more-item, .nm-box, #info .info-fig { background: #fff !important; border: 5px solid #0b0b10 !important; border-image: none !important; border-radius: var(--wob) !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; text-shadow: none !important; }
  .hw-more-item::after, #info .info-fig::after { content: ""; position: absolute; z-index: -1; left: 14px; right: -16px; top: 18px; bottom: -18px; background: var(--dots); border-radius: var(--wob); clip-path: polygon(100% 0, 100% 100%, 0 100%, 0 calc(100% - 13px), calc(100% - 11px) calc(100% - 13px), calc(100% - 11px) 0); }
  #info .info-fig { position: relative; }
  .cmp-h::before { opacity: 1; }
  #info .info-fig figcaption span, #info .info-legend, #info .map-scale, #info .map-ind small { color: #55555c !important; }
  #info .info-fig figcaption b { font-family: var(--hand); font-size: 24px; font-weight: 400; -webkit-text-stroke: .03em #0b0b10; }
  #info .info-chart .mp-edge { stroke: #0b0b10; stroke-width: 2.4; } #info .info-chart .mp-ring { stroke: #0b0b10; stroke-width: 4; } #info .info-chart .mp-ring-bg { stroke: #fff; stroke-width: 8; }
  #info .info-chart text { fill: #33333a; } #info .info-chart .mp-lbl { fill: #0b0b10; stroke: #fff; font-weight: 700; }
  .map-tile, .map-scale i, #cityLegend i { background-image: none !important; border: 2.5px solid #0b0b10; } .map-tile b, .map-tile span { color: #0b0b10 !important; }
  #chCity .seg { stroke: #0b0b10; stroke-width: 3; }
  #names .nm { font-family: var(--hand); -webkit-text-stroke: .03em currentColor; text-shadow: 0 0 5px #fff, 0 0 5px #fff; }
  #names:not(:has([data-mode="color"].on)) .nm.nm { color: var(--txt) !important; }
  #names:not(:has([data-mode="color"].on)) .nm.nm:hover { color: #0b0b10 !important; }
  #names .nm-tabs { gap: 14px; top: 28px; } #names .nm-tabs button { white-space: nowrap; border: 4px solid #0b0b10; color: #0b0b10; background: #fff; border-radius: 22px 16px 24px 14px; box-shadow: none; padding: 7px 20px; }
  #names .nm-tabs button::before, #names .nm-tabs button::after { display: none; } #names .nm-tabs button.on { background: #0b0b10; color: #fff; }
  #names .nm-lab { color: #0b0b10; border-bottom: 4px solid #0b0b10; }
  .nm-box-name { font-family: var(--hand); color: #0b0b10 !important; }
  .jr-quote.jr-quote { display: flex; flex-direction: column; justify-content: center; gap: 1.05em; width: min(980px, 88vw); min-height: min(50vh, 460px); padding: 56px 84px; text-align: center; color: #0b0b10; background: none; border: 0; border-radius: 0; font-family: var(--hand); font-weight: 400; -webkit-text-stroke: .015em #0b0b10; font-size: clamp(14px, 1.28vw, 19px); line-height: 1.75; letter-spacing: .05em; }
  .jr-quote p span { display: inline-block; }   /* 每個子句不拆行，只在標點後換行 */
  .jr-quote p, .jr-quote p:last-child { position: relative; margin: 0; text-wrap: balance; }
  .jr-quote svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .jr-quote svg * { vector-effect: non-scaling-stroke; }
  .jr-quote .c { fill: #fdeba6; stroke: #0b0b10; stroke-width: 6; stroke-linejoin: round; } .jr-quote .s { fill: none; stroke: #0b0b10; stroke-width: 2; stroke-dasharray: 10 8; opacity: .55; }
  .jr-quote i { position: absolute; z-index: 1; width: 22px; height: 22px; border-radius: 50%; background: #fff; border: 5px solid #0b0b10; } .jr-quote i::after { content: ""; position: absolute; top: 50%; width: 22vw; height: 5px; background: #0b0b10; }
  .jr-quote i:nth-of-type(1) { left: 22px; top: 26px; } .jr-quote i:nth-of-type(2) { right: 22px; top: 26px; } .jr-quote i:nth-of-type(3) { left: 22px; bottom: 26px; } .jr-quote i:nth-of-type(4) { right: 22px; bottom: 26px; }
  .jr-quote i:nth-of-type(odd)::after { right: 50%; transform-origin: 100% 50%; } .jr-quote i:nth-of-type(even)::after { left: 50%; transform-origin: 0 50%; }
  .jr-quote i:nth-of-type(1)::after, .jr-quote i:nth-of-type(4)::after { transform: rotate(14deg); } .jr-quote i:nth-of-type(2)::after, .jr-quote i:nth-of-type(3)::after { transform: rotate(-14deg); }
  .jr.horn .jr-base, .jr.horn .jr-world, .jr.horn .jr-lay { will-change: auto; }
  #hero .scroll-cue { color: #0b0b10; font-weight: 700; padding: 8px 14px; background: #fff; border: 4px solid #0b0b10; border-radius: 16px 12px 18px 12px; bottom: 18px; } #hero .scroll-cue i { display: none; }
  .jr-title h1 { font-family: "Lubrifont", var(--hand); font-weight: 400; -webkit-text-stroke: .16em #fff; paint-order: stroke fill; line-height: 1.2; letter-spacing: .02em; }
  .jr-truck .horn { left: 62.86%; top: 0; width: 23.39%; height: auto; }
  .jr-cast { position: absolute; width: 0; height: 0; z-index: 4; opacity: 0; } .jr-cast svg { position: absolute; left: 0; top: -22vh; height: 44vh; width: 22vh; overflow: visible; transform-origin: 0 50%; opacity: 0; } .jr-cast.on svg { animation: jrCast 2.6s linear infinite; }
  @keyframes jrCast { 0% { transform: translateX(0) scale(.35); opacity: 0; } 12% { opacity: 1; } 75% { opacity: 1; } 100% { transform: translateX(52vw) scale(2.5); opacity: 0; } }
  /* 標語分五條固定橫列，各自輪播，不會互相重疊 */
  .jr-cast b { position: absolute; left: var(--x); top: var(--y); margin-top: -.75em; white-space: nowrap; font: 400 min(3.3vw, 6.2vh)/1.2 var(--hand); -webkit-text-stroke: .04em #0b0b10; color: #0b0b10; padding: .08em .4em; background: #fff; border: 5px solid #0b0b10; border-radius: var(--wob); opacity: 0; transform-origin: 0 50%; }
  .jr-cast.on b { animation: jrWord 4s cubic-bezier(.2,.8,.3,1) infinite both; }
  @keyframes jrWord { 0% { transform: translateX(-7vw) scale(.3); opacity: 0; animation-timing-function: cubic-bezier(.2,1.3,.4,1); } 14% { transform: none; opacity: 1; animation-timing-function: linear; } 84% { transform: translateX(2vw); opacity: 1; } 96%, 100% { transform: translateX(6vw); opacity: 0; } }
  .hw-more-item.info-item { max-width: 1120px !important; padding: 0; background: none !important; border: 0 !important; } .info-item::after { display: none; } #info { background: none !important; }
  .hw-more-item .bar-fig i { transform: none; } .hw-more-item .bar-fig .bar-row { grid-template-columns: 4.6em 1fr; } .hw-more-item .bar-fig .bar-tr { padding-right: 70px; } .hw-more-item .bar-fig .bar-tr b { margin-right: -70px; white-space: nowrap; } .hw-more-item .bar-fig { color: #0b0b10; }
  .txt-col { max-width: 680px; } .txt-p ~ .txt-h, .bar-fig ~ .txt-h { margin-top: 4.2em; } .txt-p a { color: #b3275f; text-underline-offset: .2em; }
  #info .info-lede { margin: 0 0 1.4em; font-size: clamp(17px, 1.25vw, 19px); } #info .info-grid { margin-top: 3em; }
  .bar-fig { margin: 3em 0 3.4em; padding: 24px 26px 20px; background: #fff; border: 5px solid #0b0b10; border-radius: var(--wob); }
  .bar-fig figcaption { font-family: var(--hand); font-size: 22px; line-height: 1.4; margin-bottom: 18px; -webkit-text-stroke: .03em #0b0b10; }
  .bar-row { display: grid; grid-template-columns: max-content 1fr; gap: 14px; align-items: center; margin: 12px 0; font-size: 16px; line-height: 1.4; }
  .bar-row span { min-width: 1.2em; } .bar-row small { display: block; font-size: 13px; color: #55555c; } .bar-fig:has(small) .bar-row { grid-template-columns: 8.2em 1fr; }
  .bar-tr { display: flex; align-items: center; gap: 10px; padding-right: 58px; border-left: 4px solid #0b0b10; }
  .bar-tr i { flex: none; height: 24px; border: 3px solid #0b0b10; border-left: 0; border-radius: 0 5px 4px 0; transform-origin: 0 50%; transform: scaleX(0); transition: transform 1s cubic-bezier(.2,.7,.2,1) .3s; } .bar-fig.in i { transform: none; }
  .bar-tr .f { background: #d63a7c; } .bar-tr .m { background: #0b0b10; } .bar-tr b { margin-right: -58px; }
  .coda { margin-top: 4em; font-family: var(--hand); font-size: clamp(22px, 2.3vw, 32px); line-height: 1.75; -webkit-text-stroke: .02em #0b0b10; } .coda p { margin: 0 0 1em; }
  #ending { min-height: 100vh; }
  @media (max-width: 760px) {
    .jr-quote { padding: 1em 1.1em; font-size: 16px; line-height: 1.75; width: 88vw; } .jr-quote.jr-quote { width: 90vw; padding: 46px 32px; gap: .9em; font-size: 14.5px; line-height: 1.7; letter-spacing: .02em; } .jr-quote i { width: 15px; height: 15px; border-width: 4px; } .jr-quote i:nth-of-type(odd) { left: 12px; } .jr-quote i:nth-of-type(even) { right: 12px; }
    .jr-cast b { left: 0; white-space: pre; font-size: 4.8vw; line-height: 1.3; border-width: 4px; margin-top: -1.3em; }
    .bar-fig { padding: 18px 16px 14px; }
    #names .nm-tabs { gap: 6px; top: 18px; } #names .nm-tabs button { padding: 5px 9px; font-size: 13px; border-width: 3px; letter-spacing: 0; }
    #names .nm-lab { white-space: normal; font-size: 12px; line-height: 1.3; letter-spacing: 0; display: flex; flex-direction: column; justify-content: flex-end; height: 46px; margin-top: -16px; } #names .nm-lab small { margin: 0; }
    .hw-more-item::after, #info .info-fig::after { right: -8px; }
  }
  `;
  const SIGNS = window.ROADSIGNS;
  const st = document.createElement('style'); st.textContent = css + (SIGNS ? SIGNS.css : ''); document.head.appendChild(st);

  /* 墨線濾鏡 */
  const defs = document.createElement('div');
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="wc" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="9" result="g"/><feDisplacementMap in="d" in2="g" scale="3" xChannelSelector="G" yChannelSelector="R"/></filter>
    <filter id="wct" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="2" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter>
    <pattern id="jrDot" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.7" fill="#0b0b10"/></pattern>
  </defs></svg>`;
  document.body.appendChild(defs.firstChild);

  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const bush = (cx, y, w) => `<g filter="url(#wc)"><ellipse cx="${cx}" cy="${y}" rx="${w}" ry="${w * .22}" fill="#a9b97a" opacity=".85"/><ellipse cx="${cx + w * .8}" cy="${y + 2}" rx="${w * .7}" ry="${w * .16}" fill="#8fa266" opacity=".75"/></g>`;

  /* 墨線路邊物件 */
  const INK = '#0b0b10', DOT = 'url(#jrDot)';
  const LN = (w, f = '#fff') => `fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /* 簡筆人頭：k 為髮型 0 長髮、1 短髮、2 包頭 */
  const HEAD = (x, y, r, k) => `<g transform="translate(${x} ${y}) scale(${r / 20})">${k === 2 ? `<circle cx="0" cy="-25" r="9" fill="${INK}"/>` : ''}<path d="${k === 0 ? 'M-24 24Q-26 -24 0 -25Q26 -24 24 24Z' : 'M-23 8Q-25 -24 0 -25Q25 -24 23 8Z'}" fill="${INK}"/><path d="M-17 -2Q-16 20 0 21Q16 20 17 -2Q6 -5 2 -13Q-5 -3 -17 -2Z" ${LN(2.6)}/><circle cx="-6" cy="5" r="1.9" fill="${INK}"/><circle cx="7" cy="5" r="1.9" fill="${INK}"/><path d="M-5 12Q1 17 7 12" ${LN(2.2, 'none')}/></g>`;
  const OBJ = {
    bulletin: { w: 430, h: 340, svg: `<svg viewBox="0 0 430 340">
      <g filter="url(#wc)"><rect x="62" y="236" width="14" height="104" ${LN(5)}/><rect x="354" y="236" width="14" height="104" ${LN(5)}/></g>
      <g class="bump anc"><g filter="url(#wc)"><path d="M8 28 L215 4 L422 28Z" ${LN(6)}/><path d="M60 26L215 9L370 26Z" fill="${DOT}"/><rect x="18" y="28" width="394" height="214" ${LN(7)}/><rect x="28" y="36" width="374" height="26" fill="${INK}"/></g>
        <text x="220" y="57" text-anchor="middle" font-size="22" fill="#fff" letter-spacing="10" font-family="Iansui, sans-serif">選舉公報</text>
        <g filter="url(#wct)">${(() => { const r = rnd(3); let o = '';
          for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) { const x = 37 + i * 52, y = 72 + row * 82, rr = (r() - .5) * 7;
            o += `<g class="wk-post"><g transform="rotate(${rr.toFixed(1)} ${x + 22} ${y})"><rect x="${x}" y="${y}" width="44" height="72" ${LN(3)}/><rect x="${x + 3}" y="${y + 3}" width="38" height="46" fill="${(i + row) % 2 ? DOT : '#fff'}"/><path d="M${x + 5} ${y + 49}Q${x + 6} ${y + 38} ${x + 22} ${y + 38}Q${x + 38} ${y + 38} ${x + 39} ${y + 49}Z" ${LN(2.4)}/>${HEAD(x + 22, y + 25, 12.5, (i + row * 2) % 3)}<path d="M${x + 3} ${y + 49}H${x + 41}M${x + 8} ${y + 57}H${x + 36}M${x + 8} ${y + 64}H${x + 28}" ${LN(2.4, 'none')}/><circle cx="${x + 22}" cy="${y + 1}" r="3.4" fill="${F}"/></g></g>`; }
          return o; })()}</g></g></svg>` },
    newsstand: { w: 380, h: 300, svg: `<svg viewBox="0 0 380 300">
      <g class="bump"><g filter="url(#wc)"><rect x="40" y="90" width="300" height="210" ${LN(6)}/>
        ${Array.from({ length: 6 }, (_, i) => { const x = 30 + i * 54, d = `M${x} 58H${x + 54}V94Q${x + 52} 120 ${x + 27} 121Q${x + 2} 120 ${x} 94Z`; return `<path d="${d}" ${LN(5)}/>${i % 2 ? '' : `<path d="${d}" fill="${DOT}"/>`}`; }).join('')}
        <path d="M56 146H324" ${LN(6)}/></g></g>
      <g class="anc" filter="url(#wct)">${(() => { const r = rnd(5); let o = ''; for (let i = 0; i < 5; i++) { const x = 60 + i * 53, y = 154 + r() * 6; o += `<g class="wk-post"><rect x="${x}" y="${y}" width="45" height="62" ${LN(3)}/><rect x="${x + 6}" y="${y + 7}" width="33" height="8" fill="${i === 2 ? F : INK}"/><rect x="${x + 6}" y="${y + 20}" width="15" height="17" fill="${DOT}"/><path d="M${x + 26} ${y + 22}H${x + 39}M${x + 26} ${y + 30}H${x + 39}M${x + 7} ${y + 44}H${x + 39}M${x + 7} ${y + 52}H${x + 30}" ${LN(2.2, 'none')}/></g>`; } return o; })()}</g>
      <g filter="url(#wc)"><rect x="54" y="228" width="272" height="72" ${LN(5)}/><rect x="60" y="270" width="260" height="27" fill="${DOT}"/></g></svg>` },
    crowd: { w: 460, h: 330, svg: `<svg viewBox="0 0 460 330">
      <g class="anc">${[60, 140, 220, 300, 380].map((x, i) => { const y = 40 + (i % 2) * 14; return `<g class="wk-raise"><g filter="url(#wc)"><rect x="${x - 4}" y="${y + 50}" width="8" height="170" ${LN(4)}/><rect x="${x - 36}" y="${y}" width="72" height="52" ${LN(5, i === 2 ? F : '#fff')}/>${i % 2 ? `<rect x="${x - 32}" y="${y + 4}" width="64" height="44" fill="${DOT}"/>` : ''}</g>
        <text x="${x}" y="${y + 37}" text-anchor="middle" font-size="30" font-family="Iansui, sans-serif" fill="${i === 2 ? '#fff' : INK}" stroke="${i % 2 ? '#fff' : 'none'}" stroke-width="7" paint-order="stroke">${'拜託凍蒜讚'[[0, 1, 4, 2, 3][i]]}</text></g>`; }).join('')}</g>
      <g class="bump" filter="url(#wct)">${[60, 140, 220, 300, 380].map((x, i) => { const y = 224 + (i % 2) * 8, d = `M${x - 34} 332Q${x - 34} 256 ${x} 254Q${x + 34} 256 ${x + 34} 332Z`; return `<path d="${d}" ${LN(5)}/>${i % 2 ? `<path d="${d}" fill="${DOT}"/>` : `<path d="M${x - 12} 257L${x} 272L${x + 12} 257" ${LN(3.5)}/>`}${HEAD(x, y, 23, i % 3)}`; }).join('')}</g></svg>` },
    home: { w: 430, h: 340, svg: `<svg viewBox="0 0 430 340">
      <g class="bump" filter="url(#wc)"><rect x="46" y="130" width="250" height="212" ${LN(7)}/><rect x="236" y="44" width="30" height="62" ${LN(6)}/><path d="M22 138L171 30L320 138Z" ${LN(7, F)}/><path d="M60 136L171 56L282 136Z" fill="${DOT}" opacity=".55"/>
        <rect x="70" y="222" width="66" height="120" ${LN(6)}/><circle cx="122" cy="284" r="5" fill="${INK}"/><rect x="172" y="176" width="92" height="72" ${LN(6)}/><path d="M218 176V248M172 212H264" ${LN(4.5)}/><path d="M172 176H264L244 206H192Z" fill="${DOT}"/><circle cx="171" cy="102" r="17" ${LN(5)}/></g>
      <g class="anc" filter="url(#wct)"><path d="M316 342Q308 232 350 228Q392 232 386 342Z" ${LN(5.5)}/><path d="M316 342Q312 290 322 262H380Q390 290 386 342Z" fill="${DOT}"/>${HEAD(350, 198, 27, 0)}
        <path d="M252 342Q250 284 278 282Q306 284 304 342Z" ${LN(5)}/>${HEAD(278, 262, 20, 2)}<path d="M392 342Q390 300 410 298Q432 300 430 342Z" ${LN(5)}/>${HEAD(411, 280, 17, 1)}
        <path d="M322 262Q304 286 300 304M382 262Q396 286 400 306" ${LN(7, 'none')}/></g></svg>` },
    resume: { w: 420, h: 360, svg: `<svg viewBox="0 0 420 360">
      <g filter="url(#wc)"><rect x="78" y="270" width="16" height="92" ${LN(5)}/><rect x="326" y="270" width="16" height="92" ${LN(5)}/></g>
      <g class="bump"><g filter="url(#wc)"><rect x="30" y="34" width="360" height="248" ${LN(7)}/><rect x="36" y="40" width="348" height="50" fill="${INK}"/><rect x="52" y="108" width="104" height="128" ${LN(5)}/><rect x="56" y="112" width="96" height="120" fill="${DOT}"/><path d="M60 234Q62 206 104 204Q146 206 148 234Z" ${LN(5)}/></g>
        <g filter="url(#wct)">${HEAD(104, 176, 29, 0)}<path d="M176 148H366M176 200H366M176 252H340M52 258H156" ${LN(4, 'none')}/><circle cx="346" cy="240" r="25" ${LN(5, F)}/><path d="M334 262L328 292L346 280L364 292L358 262" ${LN(4.5, F)}/><path d="M336 240L344 249L358 232" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></g>
        <g font-family="Iansui, sans-serif" fill="${INK}" stroke="${INK}" stroke-width=".7"><text x="210" y="78" text-anchor="middle" font-size="36" letter-spacing="16" fill="#fff" stroke="#fff">履歷</text><text x="176" y="138" font-size="25">學歷　碩士</text><text x="176" y="190" font-size="25">經歷　律師</text><text x="176" y="242" font-size="25">專業　✓✓✓</text></g></g></svg>` },
    office: { w: 420, h: 330, svg: `<svg viewBox="0 0 420 330">
      <g class="bump"><g filter="url(#wc)"><rect x="24" y="70" width="372" height="262" ${LN(7)}/><rect x="10" y="26" width="400" height="66" ${LN(7, F)}/><rect x="10" y="94" width="400" height="14" fill="${DOT}"/>
        <rect x="236" y="150" width="112" height="182" ${LN(6)}/><path d="M292 150V332" ${LN(5)}/><rect x="248" y="164" width="34" height="90" fill="${DOT}"/><rect x="302" y="164" width="34" height="90" fill="${DOT}"/><circle cx="284" cy="268" r="4" fill="${INK}"/><circle cx="300" cy="268" r="4" fill="${INK}"/></g>
        <text x="216" y="74" text-anchor="middle" font-size="44" letter-spacing="12" fill="#fff" stroke="#fff" stroke-width="1.5" font-family="Iansui, sans-serif">服務處</text></g>
      <g class="anc" filter="url(#wct)">${[0, 1, 2].map(i => { const x = 44 + i * 58; return `<g class="wk-post"><rect x="${x}" y="140" width="50" height="82" ${LN(4)}/>${i === 1 ? `<rect x="${x + 3}" y="143" width="44" height="48" fill="${DOT}"/>` : ''}<path d="M${x + 5} 194Q${x + 6} 180 ${x + 25} 179Q${x + 44} 180 ${x + 45} 194Z" ${LN(2.8)}/>${HEAD(x + 25, 164, 13.5, (i + 1) % 3)}<path d="M${x + 3} 194H${x + 47}M${x + 9} 204H${x + 41}M${x + 9} 213H${x + 32}" ${LN(2.6, 'none')}/></g>`; }).join('')}<path d="M44 300V262H202V300M58 300V332M188 300V332M44 284H202" ${LN(5)}/></g></svg>` },
    wall: { w: 480, h: 270, svg: `<svg viewBox="0 0 480 270">
      <g class="bump anc"><g filter="url(#wc)"><rect x="0" y="62" width="480" height="212" ${LN(6)}/><rect x="-6" y="48" width="492" height="20" ${LN(5)}/><rect x="-2" y="52" width="484" height="12" fill="${DOT}"/></g>
        <g filter="url(#wct)">${(() => { const r = rnd(7); let o = '';
          for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const rr = r(), x = 14 + i * 51 + rr * 6, y = 78 + row * 62 + rr * 4, c = (i + row * 2) % 7;
            o += `<g class="wk-post"><g transform="rotate(${((rr - .5) * 6).toFixed(1)} ${x + 21} ${y})"><rect x="${x}" y="${y}" width="42" height="52" ${LN(3, c === 3 ? F : '#fff')}/>${c % 2 || c === 4 ? '' : `<rect x="${x + 2}" y="${y + 2}" width="38" height="48" fill="${DOT}"/>`}<path d="M${x + 5} ${y + 50}Q${x + 6} ${y + 36} ${x + 21} ${y + 36}Q${x + 36} ${y + 36} ${x + 37} ${y + 50}Z" ${LN(2.4)}/>${HEAD(x + 21, y + 22, 12, (i + row) % 3)}</g></g>`; } return o; })()}</g></g></svg>` }
  };
  const BAL = { ax: 40, ay: 20, len: 250 };   // 氣球綁繩點（車圖座標）；len 為氣球含繩總高
  const BAL_COLOR = '#f7c83c';   // 氣球顏色
  const BALLOON = `<svg viewBox="0 0 140 250"><g class="bl-sway"><path d="M70 142 C62 172 80 205 70 250" ${LN(3.5, 'none')}/>
    <g filter="url(#wct)"><path d="M63 130L77 130L84 146H56Z" ${LN(4.5, BAL_COLOR)}/><ellipse cx="70" cy="70" rx="54" ry="63" ${LN(6, BAL_COLOR)}/><path d="M28 98Q70 128 112 92Q100 130 70 130Q42 130 28 98Z" fill="${DOT}"/><path d="M40 62Q40 36 60 26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g></g></svg>`;
  const RAINBOW = `<svg viewBox="0 0 1000 520"><g fill="none" filter="url(#wc)"><path d="M85 520A415 415 0 0 1 915 520" stroke="${INK}" stroke-width="124"/>${['#de7f7c', '#eda76d', '#f0d37e', '#a3c98b', '#86c6cc'].map((c, i) => `<path d="M${37 + i * 24} 520A${463 - i * 24} ${463 - i * 24} 0 0 1 ${963 - i * 24} 520" stroke="${c}" stroke-width="18"/>`).join('')}</g></svg>`;
  const GUST = () => `<svg viewBox="0 0 440 90"><path d="M4 50 C90 20 170 76 250 46 S370 18 410 40 c22 12 6 40 -16 28M60 74C130 60 200 88 280 70" ${LN(4, 'none')} filter="url(#wct)"/></svg>`;
  const WIND = `<div class="jr-wind">${GUST().repeat(5)}</div>`;

  /* 段落順序直接照 index.html */
  const blockOf = id => { const e = document.getElementById(id); return e ? (e.closest('.sec-hold') || e) : null; };
  const headsB = blockOf('heads'), namesB = blockOf('names');
  const namesSec = document.getElementById('names');
  document.querySelectorAll('.rainy').forEach(e => e.insertAdjacentHTML('afterbegin', '<div class="jr-xrain" aria-hidden="true"></div>'));
  if (headsB) { headsB.style.position = 'relative'; headsB.style.zIndex = 2; }
  const heroH1 = document.querySelector('#hero .hero-title h1');
  const TITLE = innerWidth < 760 ? '2026 九合一大選<br>雙北女性議員<br>參選人的形象戰' : '2026 九合一大選<br>雙北女性議員參選人的形象戰';

  const main = document.querySelector('main'), hero = document.getElementById('hero');
  const blocks = [...main.children].filter(el => !el.querySelector('#heroPin') && el.id !== 'heroPin' && (el.matches('section') || el.classList.contains('sec-hold')));
  let balloonOn = !!namesSec;
  const EMPTY = { w: 0, h: 0, svg: '' };
  const scenes = blocks.map((blk, k) => {
    const sec = blk.matches('section') ? blk : blk.querySelector('section');
    const pg = sec.querySelector('.txt-pg');
    const no = pg ? pg.textContent.trim() : String(k + 1).padStart(2, '0');
    const type = sec.id === 'heads' ? 'horn' : sec.id === 'names' ? 'rise' : sec.id === 'extra' ? 'descend' : sec.id === 'ending' ? 'rainbow' : 'road';
    const O = OBJ[{ extra: 'home', voters: 'crowd', career: 'resume', style: 'office', topics: 'newsstand', gender: 'wall', ending: 'wall' }[sec.id]] || EMPTY, rainy = sec.classList.contains('rainy');
    const first = k === 0, statSky = type === 'rise' || type === 'descend', sky = first || statSky;
    const el = document.createElement('div'); el.className = `jr ${type}${first ? ' first' : ''}`;
    el.innerHTML = `<div class="jr-stage">${statSky ? '<div class="jr-skystatic"></div>' : ''}<div class="jr-world">
      ${sky ? `<div class="jr-skytop">${first ? `<div class="jr-skytile flip" style="top:0"></div><blockquote class="jr-quote" style="top:${QUOTE_Y * 100}vh">${QUOTE}</blockquote>` : ''}</div>` : ''}
      <div class="jr-base${statSky ? ' nosky' : ''}" style="top:${sky ? '160vh' : '0'}">${LAYERS.map((L, i) => `<div class="jr-lay ${L.cls}"></div>${i === 1 && MARKS[sec.id] ? `<img class="jr-mark" src="${A + MARKS[sec.id].src}.png" alt="">` : ''}${type === 'rainbow' && i === 1 ? `<div class="jr-rainbow">${RAINBOW}</div>` : ''}`).join('')}
      ${first && TITLE ? `<div class="jr-title"><h1>${TITLE}</h1></div>` : ''}
      <div class="jr-ground"><div class="jr-signs" aria-hidden="true"></div><div class="jr-obj">${O.svg}</div></div>
      <div class="jr-truck"><img class="b" src="${A}truck.png" alt="">${type === 'horn' ? `<img class="horn" src="${A}horn.png" alt="">` : ''}<img class="w" src="${A}wheel.png" alt=""><img class="w" src="${A}wheel.png" alt="">
        <svg class="jr-waves" viewBox="0 0 60 80" aria-hidden="true"><g fill="none" stroke="${F}" stroke-width="5" stroke-linecap="round" filter="url(#wct)"><path d="M6 10 Q30 40 6 70"/><path d="M6 10 Q30 40 6 70"/><path d="M6 10 Q30 40 6 70"/></g></svg>
        ${balloonOn ? `<div class="jr-balloon">${BALLOON}</div>` : ''}</div>
      </div></div><div class="jr-paper"></div>${type === 'rise' ? WIND : ''}
      ${rainy || type === 'rainbow' ? '<div class="jr-raintint"></div><div class="jr-rain"></div>' : ''}
      ${type === 'horn' ? `<div class="jr-cast" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<svg viewBox="0 0 100 200" style="animation-delay:${-i * .52}s"><path d="M14 14Q92 100 14 186" fill="none" stroke="${i % 2 ? INK : F}" stroke-width="13" stroke-linecap="round" filter="url(#wct)"/></svg>`).join('')}
        ${CAST.map(([x, l], i) => `<b data-i="0" style="--x:${x}vw;--y:${(i - 2) * 16}vh;animation-delay:${(i * 2 % 5) * .55}s">${brk(l[0])}</b>`).join('')}</div>` : ''}
      <div class="jr-fade"></div></div>`;
    if (type === 'rise') balloonOn = false;
    main.insertBefore(el, blk);
    el.querySelectorAll('.jr-cast b').forEach((b, i) => b.addEventListener('animationiteration', () => { const l = CAST[i][1]; b.dataset.i = (+b.dataset.i + 1) % l.length; b.textContent = brk(l[b.dataset.i]); }));
    const q = s => el.querySelector(s);
    return { el, k, O, sec, type, sky, first, world: q('.jr-world'), skytiles: [...el.querySelectorAll('.jr-skytile')], quotes: [...el.querySelectorAll('.jr-quote')],
      stage: q('.jr-base'), lays: LAYERS.map(L => q('.' + L.cls)), ground: q('.jr-ground'), obj: q('.jr-obj'), truck: q('.jr-truck'), waves: q('.jr-waves'),
      wheels: [...el.querySelectorAll('.jr-truck .w')], fade: q('.jr-fade'), balloon: q('.jr-truck .jr-balloon'), cast: q('.jr-cast'), title: q('.jr-title'), skystat: q('.jr-skystatic'),
      wind: q('.jr-wind'), rain: q('.jr-rain'), raintint: q('.jr-raintint'), rainbow: q('.jr-rainbow'), mark: q('.jr-mark'), d: 0, last: null, puffT: 0, parked: false, timers: [] };
  });
  const riseS = scenes.find(S => S.type === 'rise');
  if (riseS) riseS.obj.classList.add('awake');   // 公報欄一開始即為貼滿狀態
  if (riseS && namesB) {
    Object.assign(namesB.style, { marginTop: '-100vh', position: 'relative', zIndex: 2 }); riseS.float = namesB; riseS.floatY = 0;
    const sp = namesB.querySelector('.sec-hold-sp'); if (sp) sp.style.height = 110 * PACE + 'vh';   // 氣球飛走後保留一段停留
  }
  const nextBg = S => getComputedStyle(S.sec).backgroundColor;
  // 全頁共用氣球
  const gBal = document.createElement('div'); gBal.className = 'jr-gballoon'; gBal.innerHTML = `<div class="lean">${BALLOON}</div>`; document.body.appendChild(gBal);
  const gLean = gBal.firstChild;
  // 第一次點分類按鈕後，氣球飛走，之後不再出現
  let balGone = 0;
  const nmTabs = document.getElementById('nmTabs');
  if (nmTabs) nmTabs.addEventListener('click', e => { if (balGone || !e.target.closest('button')) return; balGone = performance.now(); document.querySelectorAll('.jr-balloon').forEach(b => b.remove()); });

  let ts = 1, s = 1, tw = 0, x0 = 0, xT = 0, GAP = 0, ih = 0, iw = 0;
  const objCx = S => xT + tw * 1.03 + S.O.w * s / 2;   // 停站時物件中心（畫面座標）
  // 推近時鏡頭同步移向目標，使其置中
  const zoomTo = (pt, k, z, fy = .6) => { const c = ease(Math.min(1, z * 1.4)), tx = pt.x * (1 - k) + (iw / 2 - pt.x) * c, ty = pt.y * (1 - k) + (ih * .5 - pt.y) * c * fy; return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k})`; };
  function layout() {
    ih = innerHeight; iw = innerWidth;
    s = ih / IMG_H; const small = iw < 760; ts = small ? Math.min(s, iw * .9 / TRUCK.w) : s; tw = TRUCK.w * ts; x0 = small ? iw * .04 : TRUCK.x * s;
    xT = Math.max(x0, Math.min(iw * .2, iw - tw * 1.03 - 470 * s - 24)); GAP = Math.max(iw * 1.15, 1000 * s); if (small) xT = iw / 2 - tw * 1.03 - 215 * s;
    const tallW = IMG_W * 2 * s * SKY;
    const skySize = `${IMG_W * 2 * s}px ${ih}px`;
    const tall = `${tallW}px ${ih * SKY}px`;   // 天空拉高 1.6 倍，製造視差
    if (namesSec) namesSec.style.backgroundSize = tall;
    Object.assign(gBal.style, { width: 140 * s + 'px', height: BAL.len * s + 'px' });
    scenes.forEach(S => {
      if (S.sky) {
        const H = SKY * ih; S.stage.style.top = H + 'px'; S.el.querySelector('.jr-skytop').style.height = H + 'px';
        S.skytiles.forEach(t => { t.style.height = H + 'px'; t.style.backgroundSize = `${tallW}px ${H}px`; });
      }
      if (S.skystat) S.skystat.style.backgroundSize = tall;
      S.stage.style.height = ih + 'px';
      S.lays.forEach((e, i) => { const L = LAYERS[i]; e.style.top = L.top * s + 'px'; e.style.height = L.h * s + 'px'; e.style.backgroundSize = `${IMG_W * 2 * s}px ${L.h * s}px`; });
      Object.assign(S.truck.style, { width: tw + 'px', height: TRUCK.h * ts + 'px', top: BASE * s - (BASE - TRUCK.y) * ts + 'px' });
      S.wheels.forEach((w, i) => Object.assign(w.style, { left: (TRUCK.wheels[i][0] - TRUCK.r - TRUCK.x) * ts + 'px', top: (TRUCK.wheels[i][1] - TRUCK.r - TRUCK.y) * ts + 'px', width: TRUCK.r * 2 * ts + 'px', height: TRUCK.r * 2 * ts + 'px' }));
      Object.assign(S.waves.style, { left: 478 * ts + 'px', top: 0, width: 60 * ts + 'px', height: 80 * ts + 'px' });
      S.waves.style.setProperty('--dist', 90 * ts + 'px');
      if (S.balloon) Object.assign(S.balloon.style, { left: BAL.ax * ts - 70 * s + 'px', top: BAL.ay * ts - BAL.len * s + 'px', width: 140 * s + 'px', height: BAL.len * s + 'px' });
      if (S.title) {   // 標題放在車頂與氣球之外的空白處，字級依可用空間計算
        const top = ih * .07, left = small ? 22 : Math.max(iw * .24, x0 + BAL.ax * ts + 80 * s), truckTop = BASE * s - (BASE - TRUCK.y) * ts;
        const room = (small ? truckTop + (BAL.ay - BAL.len) * s : truckTop) - top - 24, fs = Math.min((iw - left - (small ? 22 : 40)) / (small ? 7.4 : 13.5), room / ((small ? 3 : 2) * 1.2), 130);
        Object.assign(S.title.style, { left: left + 'px', top: top + 'px', fontSize: fs + 'px' });
      }
      const ok = S.type === 'rainbow' || S.type === 'rise' ? S.k : S.k + 1;   // 這兩段開始時，車輛停在上一站旁
      Object.assign(S.obj.style, { left: x0 + ok * GAP + tw * 1.03 + 'px', top: (BASE - S.O.h) * s + 'px', width: S.O.w * s + 'px', height: S.O.h * s + 'px' });
      if (S.mark) {
        const m = MARKS[S.sec.id], ref = (m.ref === 'start' ? S.k : S.k + 1) * GAP;
        S.markX = m.at * iw - m.w * s / 2 + camAt(S, ref).cam * LAYERS[1].speed;
        Object.assign(S.mark.style, { width: m.w * s + 'px', height: m.h * s + 'px', top: (RAIL_Y + 8 - m.h) * s - 4 * s + 'px' });
      }
      placeSigns(S);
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

  /* 路邊文宣：排在行駛路段上，避開開場標題、大聲公放送區與停站物件 */
  function placeSigns(S) {
    if (!SIGNS) return;
    const plan = SIGNS.PLAN[S.sec.id]; if (!plan) return;
    const host = S.el.querySelector('.jr-signs'), G = 64 * s, run = S.k * GAP, stop = run + GAP;
    if (!S.signs) {
      S.signs = new Map(); const ids = [...(plan.low || []), ...plan.before, ...(plan.after || [])];
      ids.forEach(id => { const o = SIGNS.make(id), e = document.createElement('div'); e.className = 'jr-sign'; e.innerHTML = o.svg; host.appendChild(e); S.signs.set(id, { o, e }); });
    }
    S.signs.forEach(v => v.e.style.display = 'none');
    const PG = 26 * s;   // 路牌與後面文宣的間距
    const fit = (ids, a, b, spread) => {   // 在 [a, b] 內由左排到右，放不下的略過；路牌一定跟著同區文宣
      const V = id => S.signs.get(id), isP = id => V(id).o.plate, groups = []; let cur = null;
      ids.forEach(id => { if (isP(id) || !cur) groups.push(cur = { p: isP(id) ? id : null, m: [] }); if (!isP(id)) cur.m.push(id); });
      const items = groups.flatMap(g => g.m.map(id => ({ id, g })));
      const W = it => (it.g.p && !it.g.on ? V(it.g.p).o.w * s + PG : 0) + V(it.id).o.w * s, pick = new Set(); let sum = 0;
      const own = groups[groups.length - 1], rank = it => (it.g === own ? 0 : 2) + !!V(it.id).o.low, order = iw < 1100 ? [...items].sort((p, q) => rank(p) - rank(q)) : items;   // 放不下時，先放地標所在選區（排在最後一組），再放大看板
      order.forEach(it => { const w = W(it); if (sum + w + G * pick.size <= b - a) { pick.add(it); it.g.on = true; sum += w; } });
      const list = items.filter(it => pick.has(it)), g = spread && list.length > 1 ? Math.min((spread === 'end' ? 130 : 230) * s, (b - a - sum) / (list.length - 1)) : G; let x = spread === 'end' ? b - sum - g * (list.length - 1) : a;   // end：靠右排，接近地標，不躲在車後
      const put = id => { const v = V(id), w = v.o.w * s; Object.assign(v.e.style, { display: '', left: x + 'px', top: (BASE - v.o.h) * s + 'px', width: w + 'px', height: v.o.h * s + 'px' }); x += w; };
      list.forEach((it, i) => { if (it.g.p && (!i || list[i - 1].g !== it.g)) { put(it.g.p); x += PG; } put(it.id); x += g; });
    };
    const truckR = x0 + tw * 1.03;
    if (S.type === 'horn') {
      fit(plan.low, truckR + 40 * s, Math.max(iw, truckR + 480 * s), true);   // 開場畫面只放矮旗，不碰到標題
      fit(plan.before, Math.max(iw, truckR + 480 * s) + G, stop + x0 - 40 * s, true);
      fit(plan.after, stop + x0 + 452 * ts + iw * .2, stop + x0 + iw * 1.2, false);
    } else if (S.type === 'rise' || S.type === 'rainbow') fit(plan.before, run + truckR + 30 * s, run + truckR + GAP * 1.4 + iw * .4, true);
    else {   // 停站時車身後方留空，免得旗幟只露出一角
      fit(plan.before, run + x0, stop + x0 - 30 * s, 'end');
      fit(plan.after || [], stop + truckR + S.O.w * s + 50 * s, stop + x0 + iw * 1.3, false);
    }
  }

  /* 停站：減速 → 廣播 → 物件動畫 */
  function arrive(S) {
    S.parked = true; S.timers.forEach(clearTimeout);
    S.timers = [setTimeout(() => { S.obj.classList.add('awake'); S.truck.classList.add('cast'); }, 650)];
  }
  function leave(S, keepAwake) {
    S.parked = false; S.timers.forEach(clearTimeout); S.timers = [];
    S.truck.classList.remove('cast');
    if (!keepAwake) setTimeout(() => { if (!S.parked) S.obj.classList.remove('awake'); }, 600);
  }

  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const t0 = performance.now();

  // 行駛距離 d → 車輛位置與鏡頭位移
  function camAt(S, d) {
    let tx = Math.min(x0 + d, xT), cam = Math.max(0, d - (xT - x0));
    if (iw < 760) { const e = S.type === 'rise' || S.type === 'rainbow' || S.type === 'horn' ? 0 : ease(clamp((d - (S.k + .6) * GAP) / (.4 * GAP))); tx = x0 + (xT - x0) * e; cam = d - (tx - x0); }
    return { tx, cam };
  }

  function drive(S, goal, now, drift) {
    if (S.last === null) S.d = goal;
    S.d += (goal - S.d) * .075; const v = S.last === null ? 0 : S.d - S.last; S.last = S.d;
    const { tx, cam } = camAt(S, S.d);
    if (S.mark) S.mark.style.transform = `translateX(${(S.markX - cam * LAYERS[1].speed).toFixed(1)}px)`;
    S.lays.forEach((e, i) => { const L = LAYERS[i]; e.style.backgroundPositionX = (-(cam * L.speed) - (L.drift ? drift : 0)) + 'px'; });
    S.skytiles.forEach(t => t.style.backgroundPositionX = (-(cam * .1) - drift) + 'px');   // 與地面天空同步
    S.ground.style.transform = `translateX(${-cam}px)`;
    const moving = Math.abs(v) > .25, bob = moving ? Math.sin(now / 55) * 1.2 : 0;
    S.truck.style.transform = `translate(${tx}px, ${bob}px)`;
    S.wheels.forEach(w => w.style.transform = `rotate(${S.d / (TRUCK.r * ts) * 57.3}deg)`);
    if (moving && now - S.puffT > 240) {
      S.puffT = now; const pf = document.createElement('div'); pf.className = 'jr-puff'; const sz = (20 + Math.random() * 16) * s;
      Object.assign(pf.style, { width: sz + 'px', height: sz + 'px', left: (tx - 14 * s) + 'px', top: (BASE - 34 - Math.random() * 22) * s + 'px' });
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
      if (tb) tb.style.opacity = clamp((tilt - .994) / .006);
    } else floatNames(S, null);
    const wind = clamp((p - .12) / .1) * (1 - clamp((p - .4) / .12));
    S.wind.style.opacity = wind; S.wind.classList.toggle('on', wind > .02);
    const rel = ease(clamp((p - .3) / .52));
    if (rel <= 0) { S.balloon.style.visibility = ''; S.balloon.style.transform = `rotate(${wind * 18}deg)`; S.bal = null; return; }
    S.balloon.style.visibility = 'hidden';
    const tr = S.truck.getBoundingClientRect(), axS = tr.left + BAL.ax * ts, ayS = tr.top + BAL.ay * ts;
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
    if (namesSec) namesSec.style.backgroundPositionX = -drift + 'px';
    let gb = null;
    scenes.forEach(S => {
      if (S.skystat) S.skystat.style.backgroundPositionX = -drift + 'px';
      const r = S.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > ih + 50) { if (S.parked) leave(S); if (S.float) floatNames(S, null); return; }
      if (S.type === 'rise') { riseFrame(S, r, now, drift); if (S.bal) gb = S.bal; return; }
      if (S.type === 'rainbow') return rainbowFrame(S, r, now, drift);
      const tilt = S.sky ? ih * SKY : 0, sc = -r.top / PACE;
      S.quotes.forEach(qq => { const c = QUOTE_Y * ih - Math.max(0, Math.min(tilt, sc)); qq.classList.toggle('in', Math.abs(c - ih / 2) < ih * .38); });
      if (S.world) S.world.style.transform = `translateY(${-Math.max(0, Math.min(tilt, sc))}px)`;
      const p0 = clamp((sc - tilt) / ((r.height - ih) / PACE - tilt));
      const HOLD = S.first ? .16 : 0, p = clamp((p0 - HOLD) / (1 - HOLD));   // 第一段：落地後停留，讓讀者看清標題
      drive(S, S.k * GAP + ease(Math.min(1, p / TRAVEL)) * GAP, now, drift);
      const end = (S.k + 1) * GAP;
      if (S.type === 'horn') {   // 往右開 → 停車 → 推近大聲公 → 聲音放送 → 進入人頭牆
        const z = clamp((p - .46) / .54), k = 1 + ease(clamp(z / .42)) * (iw < 760 ? 4.6 : 4.2), c = ease(clamp(z / .36));
        const px = (iw < 760 ? x0 : xT) + 452 * ts, py = BASE * s - (BASE - TRUCK.y) * ts + 41 * ts, gx = iw * (iw < 760 ? .42 : .36), gy = ih * .5;
        S.stage.style.transform = z > 0 ? `translate(${(px * (1 - k) + (gx - px) * c).toFixed(1)}px, ${(py * (1 - k) + (gy - py) * c).toFixed(1)}px) scale(${k})` : '';
        S.truck.classList.toggle('cast', p > .37 && z < .1);
        S.cast.style.left = gx + 12 * ts * k + 'px'; S.cast.style.top = gy + 'px';
        S.cast.style.opacity = clamp((z - .24) / .14); S.cast.classList.toggle('on', z > .2 && z < 1);
        S.fade.style.opacity = clamp((z - .84) / .16);
        if (S.title) S.title.style.opacity = clamp((sc - tilt * .82) / (tilt * .18)) * (1 - clamp((p0 - HOLD * .7) / (HOLD * .35)));
        return;
      }
      const atStop = p >= TRAVEL && p < PARK && Math.abs(S.d - end) < GAP * .006;
      if (atStop && !S.parked) arrive(S);
      else if (S.parked && (p < TRAVEL - .01 || p >= PARK)) leave(S, p >= PARK);
      const z = clamp((p - PARK) / (1 - PARK));
      S.stage.style.transform = z > 0 ? zoomTo(S.objPt, 1 + ease(z) * 2.4, z) : '';
      S.fade.style.opacity = clamp((z - .3) / .6);
      if (S.title) S.title.style.opacity = clamp((sc - tilt * .82) / (tilt * .18)) * (1 - clamp((p0 - HOLD * .7) / (HOLD * .35)));
      if (S.type === 'descend') { S.skystat.style.backgroundPositionY = -ih * .6 * clamp(sc / tilt) + 'px'; }
      if (S.rain) S.rain.style.opacity = clamp(p0 / .3) * .65;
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
    if (balGone && gb) { const f = (now - balGone) / 1100; if (f >= 1) gb = null; else gb.y -= f * f * (ih + BAL.len * s); }
    window.__balRect = gb && !balGone ? { x: gb.x - 60 * s, y: gb.y - (BAL.len - 4) * s, w: 120 * s, h: (BAL.len - 8) * s } : null;
    if (gb) { gBal.style.display = 'block'; gBal.style.transform = `translate(${gb.x - 70 * s}px, ${gb.y - BAL.len * s}px)`; gLean.style.transform = `rotate(${gb.rot}deg)`; }
    else gBal.style.display = 'none';
    requestAnimationFrame(frame);
  }
  // 圖檔已預先左右鏡像接合（*-mirror.png），直接當背景用，不經 canvas，file:// 下也能顯示
  const urls = LAYERS.map(L => new URL(L.src, document.baseURI).href);
  scenes.forEach(S => { S.lays.forEach((e, i) => e.style.backgroundImage = `url("${urls[i]}")`); S.skytiles.forEach(t => t.style.backgroundImage = `url("${urls[0]}")`); if (S.skystat) S.skystat.style.backgroundImage = `url("${urls[0]}")`; });
  if (namesSec) namesSec.style.backgroundImage = `url("${urls[0]}")`;
  scenes.forEach((S, i) => { S.prevBg = i ? getComputedStyle(scenes[i - 1].sec).backgroundColor : '#000'; });
  addEventListener('resize', layout);
  layout(); requestAnimationFrame(frame);
  dispatchEvent(new Event('resize'));
})();

