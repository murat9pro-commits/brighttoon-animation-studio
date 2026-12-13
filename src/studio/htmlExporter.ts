import type { PhraseCue, ProjectId } from './types';

// Generates a clean, self-contained single-file HTML application with the full
// 1080x1920 Canvas 2D ink-on-paper animation, local audio RMS analyzer, Web Audio
// procedural score & SFX mixer, and WebCodecs MP4 exporter.
export function buildStandaloneHtml(
  phrases: PhraseCue[],
  duration: number,
  projectId: ProjectId = 'kid_protocol'
): string {
  const safePhrasesJson = JSON.stringify(phrases).replace(/</g, '\\u003c');
  const durStr = duration.toFixed(2);
  const isHorizontal = projectId === 'long_yalan_gercek_tr';
  const fullW = isHorizontal ? 1920 : 1080;
  const fullH = isHorizontal ? 1080 : 1920;
  const draftW = isHorizontal ? 1280 : 720;
  const draftH = isHorizontal ? 720 : 1280;
  const stageGridCols = isHorizontal ? 'minmax(320px, 640px) 1fr' : 'minmax(280px, 420px) 1fr';
  const canvasMaxW = isHorizontal ? '600px' : '380px';
  const canvasAspect = isHorizontal ? '16 / 9' : '9 / 16';
  const titleText =
    projectId === 'long_yalan_gercek_tr'
      ? 'Okulda Söylediğim Her Yalan Gerçek Oldu! (24 Saat · 16:9)'
      : projectId === 'bright_telefon_sabah_tr'
      ? 'Telefonla Gizlice Sabahlayınca Türk Annesi (25s · TR)'
      : projectId === 'bright_anahtar_kayip_tr'
      ? '47 Yer Aradım Yok! Annem "Ben Gelip Bulursam" Dedi (33s · TR)'
      : projectId === 'bright_sinif_sifir_yuz_tr'
      ? 'Sınıfın Birincisi 0, Uyuyan Berkecan 100 Aldı! (34s · TR)'
      : projectId === 'bright_anne_esya_tr'
      ? 'Annemin Eşyası vs Benim Eşyam (23s · TR)'
      : projectId === 'bright_toon_preview'
      ? 'Yeni Kanal · Işıl Işıl Çizim Motoru Önizleme (18s)'
      : projectId === 'tipik_spider_tr'
      ? 'TipikBiz · Örümcek Adam Türk Olsaydı! (25s · TR)'
      : projectId === 'tipik_icecream_tr'
      ? 'TipikBiz · Dondurma Kutusu Tuzağı (23s · TR)'
      : projectId === 'forehead_trick_en'
      ? 'BrainSnap · The Forehead Trick (27s · EN)'
      : projectId === 'tipik_cough_tr'
      ? 'TipikBiz · Öksürünce Türk Annesi (22s · TR)'
      : projectId === 'tipik_guest_tr'
      ? 'TipikBiz · Misafir Varken vs Gidince Anne (25s · TR)'
      : projectId === 'two_monks_en'
      ? 'Two Monks & The River · Life & Zen (36s · EN)'
      : projectId === 'two_monks_tr'
        ? 'İki Keşiş ve Nehir · Hayat & Zen (37s · TR)'
      : projectId === 'empty_boat_tr'
        ? 'Boş Tekne · Hayat & Taoizm (59s · TR)'
      : projectId === 'empty_boat_en'
        ? 'The Empty Boat · Life & Taoism (45s · EN)'
      : projectId === 'kintsugi_en'
        ? 'Kintsugi: The Golden Cracks (40s · EN)'
        : projectId === 'level_two'
          ? 'BrainSnap · Level 2 Attention Trap (23s · EN)'
          : projectId === 'last_period_tr'
            ? 'Son Adet Senaryosu · Ya Bugün Dursaydı? (TR)'
            : projectId === 'last_period'
              ? 'BrainSnap · What If Every Woman Had Her Last Period Today?'
              : projectId === 'brain_tricks'
                ? 'BrainSnap · Only 1% Catch All 4 Tricks (Red Dot Test)'
                : projectId === 'movie_quiz'
                  ? 'Only 1% Guess All 5 Movies (Global Quiz)'
                  : projectId === 'cinema_slap'
                    ? 'Sinema Kel Şaplak Fıkrası (Temel & Hasan)'
                    : projectId === 'cup_trick'
                      ? 'Hangi Bardakta Altın Var? (Dikkat Testi)'
                      : projectId === 'job_interview'
                        ? 'Kamu Kurumu Mülakat Fıkrası (09:00 - 10:00)'
                        : projectId === 'parrot_boss'
                          ? 'Hocam Papağanı (100.000$ Fıkrası)'
                          : projectId === 'elevator_rule'
                            ? 'Saat 03:14 Asansör'
                            : projectId === 'brain_lie'
                              ? 'Beynin Sana Yalan Söylüyor'
                              : projectId === 'kid_protocol'
                                ? 'Misafir Çocuğu Odaya Girince'
                                : 'Milyarder İkiz Tuzağı';
  const filePrefix =
    projectId === 'long_yalan_gercek_tr'
      ? 'yalanlarim-gercek-oldu-24-saat-16x9'
      : projectId === 'bright_telefon_sabah_tr'
      ? 'telefonla-sabahlayinca-turk-annesi-tr'
      : projectId === 'bright_anahtar_kayip_tr'
      ? 'annem-ben-gelip-bulursam-anahtar-tr'
      : projectId === 'bright_sinif_sifir_yuz_tr'
      ? 'sinif-birincisi-sifir-berkecan-yuz-tr'
      : projectId === 'bright_anne_esya_tr'
      ? 'annemin-esyasi-vs-benim-esyam-salon'
      : projectId === 'bright_toon_preview'
      ? 'yeni-kanal-isil-isil-stil-onizleme'
      : projectId === 'tipik_spider_tr'
      ? 'tipikbiz-orumcek-adam-turk-olsaydi-tr'
      : projectId === 'tipik_icecream_tr'
      ? 'tipikbiz-dondurma-kutusu-tuzagi-tr'
      : projectId === 'forehead_trick_en'
      ? 'brainsnap-forehead-trick-en'
      : projectId === 'tipik_cough_tr'
      ? 'tipikbiz-oksurunce-anne-tr'
      : projectId === 'tipik_guest_tr'
      ? 'tipikbiz-misafir-anne-tr'
      : projectId === 'two_monks_en'
      ? 'two-monks-zen-en'
      : projectId === 'two_monks_tr'
        ? 'iki-kesis-zen-tr'
      : projectId === 'empty_boat_tr'
        ? 'bos-tekne-taoizm-tr'
      : projectId === 'empty_boat_en'
        ? 'empty-boat-taoism-en'
      : projectId === 'kintsugi_en'
        ? 'kintsugi-golden-cracks-en'
        : projectId === 'level_two'
          ? 'brainsnap-level-2-attention-trap'
          : projectId === 'last_period_tr'
            ? 'son-adet-senaryosu-tr'
            : projectId === 'last_period'
              ? 'brainsnap-what-if-last-period-today'
              : projectId === 'brain_tricks'
                ? 'brainsnap-only-1-percent-red-dot'
                : projectId === 'movie_quiz'
                  ? 'only-1-percent-movie-quiz'
                  : projectId === 'cinema_slap'
                    ? 'sinema-kel-saplak-fikrasi'
                    : projectId === 'cup_trick'
                      ? 'hangi-bardakta-altin-var'
                      : projectId === 'job_interview'
                        ? 'kamu-kurumu-fikra'
                        : projectId === 'parrot_boss'
                          ? 'hocam-papagani-fikra'
                          : projectId === 'elevator_rule'
                            ? 'saat-03-14-asansor'
                            : projectId === 'brain_lie'
                              ? 'beynin-sana-yalan-soyluyor'
                              : projectId === 'kid_protocol'
                                ? 'misafir-cocugu'
                                : 'milyarder-ikiz-tuzagi';
  const closeScript = '</scr' + 'ipt>';

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${titleText} — Çöp Adam Animasyon Stüdyosu</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #0e1015;
    color: #f3f1eb;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 24px;
    border-bottom: 1px solid #242936;
    background: #13161e;
  }
  .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.01em; }
  .meta { font-size: 13px; color: #9ca3af; font-variant-numeric: tabular-nums; }
  main {
    flex: 1;
    display: grid;
    grid-template-columns: ${stageGridCols};
    gap: 24px;
    max-width: 1200px;
    width: 100%;
    margin: 0 auto;
    padding: 24px;
    align-items: start;
  }
  @media (max-width: 860px) { main { grid-template-columns: 1fr; } }
  .stage {
    background: #090b0f;
    border: 1px solid #242936;
    border-radius: 12px;
    padding: 12px;
    display: flex;
    justify-content: center;
  }
  canvas {
    width: 100%;
    max-width: ${canvasMaxW};
    aspect-ratio: ${canvasAspect};
    border-radius: 8px;
    background: #18161b;
    display: block;
  }
  .panel {
    background: #13161e;
    border: 1px solid #242936;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  button, label.btn {
    background: #222836;
    color: #f3f1eb;
    border: 1px solid #323a4d;
    border-radius: 8px;
    padding: 9px 15px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  button.primary { background: #e1b842; color: #18161b; border-color: #e1b842; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  input[type="range"] { flex: 1; accent-color: #e1b842; }
  input[type="file"] { display: none; }
  .status { font-size: 13px; color: #cbd5e1; padding: 10px 12px; background: #191d28; border-radius: 8px; }
  .err { color: #fca5a5; border: 1px solid #7f1d1d; background: #2a1215; }
  .cue-list { max-height: 280px; overflow: auto; border-top: 1px solid #242936; padding-top: 10px; font-size: 13px; }
  .cue-item { display: flex; justify-content: space-between; gap: 12px; padding: 6px 4px; border-bottom: 1px solid #1c202b; }
  .cue-item.active { color: #f2c14e; font-weight: 600; }
</style>
</head>
<body>
<header>
  <div class="brand">${titleText}</div>
  <div class="meta" id="metaLabel">${fullW}×${fullH} · 30 fps · ${durStr} sn</div>
</header>
<main>
  <div class="stage">
    <canvas id="stageCanvas" width="${fullW}" height="${fullH}"></canvas>
  </div>
  <div class="panel">
    <div class="row">
      <button class="primary" id="playBtn">Oynat</button>
      <button id="restartBtn">Baştan Başlat</button>
      <button id="muteBtn">Sesi Kapat</button>
      <label class="btn" for="audioInput">Ses Dosyası Seç (MP3/WAV/M4A)</label>
      <input id="audioInput" type="file" accept="audio/*,.mp3,.wav,.m4a" />
    </div>
    <div class="row">
      <input id="seekBar" type="range" min="0" max="${durStr}" step="0.03" value="0" />
      <span class="meta" id="timeLabel">00:00.0 / ${durStr}s</span>
    </div>
    <div class="row">
      <button class="primary" id="mp4Btn">MP4 İndir (${fullW}×${fullH})</button>
      <button id="mp4DraftBtn">720p Taslak MP4 (${draftW}×${draftH})</button>
    </div>
    <div class="status" id="statusBox">Ses dosyası yüklenmeden sanal saat ile önizleme aktiftir. Tam senkron ve MP4 çıktısı için seslendirme dosyanızı seçin.</div>
    <div class="cue-list" id="cueList"></div>
  </div>
</main>
<script>
(function(){
  const REF_W = ${fullW}, REF_H = ${fullH}, FPS = 30;
  let phrases = ${safePhrasesJson};
  let duration = ${durStr};
  const canvas = document.getElementById('stageCanvas');
  const ctx = canvas.getContext('2d');
  const playBtn = document.getElementById('playBtn');
  const restartBtn = document.getElementById('restartBtn');
  const muteBtn = document.getElementById('muteBtn');
  const seekBar = document.getElementById('seekBar');
  const timeLabel = document.getElementById('timeLabel');
  const statusBox = document.getElementById('statusBox');
  const audioInput = document.getElementById('audioInput');
  const mp4Btn = document.getElementById('mp4Btn');
  const mp4DraftBtn = document.getElementById('mp4DraftBtn');
  const cueList = document.getElementById('cueList');

  const PAL = { INK:'#18161B', LIME:'#B8F04A', CREAM:'#FFF6DC', GOLD:'#F2C14E', RED:'#C8242C', SKY:'#7FC8F8', POLAROID:'#F7F2E6' };
  const clamp = (v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const lerp = (a,b,t)=>a+(b-a)*t;
  const easeOut = t=>1-Math.pow(1-clamp(t),3);
  const easeBack = t=>{const u=clamp(t)-1;return 1+2.7*u*u*u+1.7*u*u;};

  function drawChar(c, x, y, s, opts, t){
    const face = opts.face ?? 0, emo = opts.emo ?? 'neutral', pose = opts.pose ?? 'idle', walk = opts.walk ?? 0;
    const suit = opts.suit ?? false, torsoCol = opts.torso ?? '#48799B', shCol = opts.sh ?? '#325874';
    const bob = 2 + 2*Math.sin(t*3), wb = walk>0 ? Math.abs(Math.sin(walk))*7 : 0;
    const blink = (t + (suit?1.1:0)) % 2.55 > 2.42;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(24,22,27,0.24)';
    c.beginPath(); c.ellipse(0, 2, 74*s, 18*s, 0, 0, Math.PI*2); c.fill();
    c.scale(s, s); c.lineCap='round'; c.lineJoin='round';
    [-1,1].forEach(side=>{
      const hx = side*24, hy = -136-wb, ph = walk + (side===1?Math.PI:0);
      const fx = walk>0 ? side*18+Math.sin(ph)*42 : side*26;
      const fy = walk>0 ? -Math.max(0,Math.cos(ph))*20 : 0;
      c.strokeStyle=PAL.INK; c.lineWidth=13;
      c.beginPath(); c.moveTo(hx,hy); c.lineTo((hx+fx)/2+face*10,(hy+fy)/2); c.lineTo(fx,fy); c.stroke();
    });
    c.translate(0, -bob-wb);
    // Torso
    c.fillStyle=torsoCol; c.strokeStyle=PAL.INK; c.lineWidth=6;
    c.beginPath(); c.roundRect(-84,-345,168,217,68); c.fill(); c.stroke();
    if(suit){
      c.fillStyle='#fff'; c.beginPath(); c.moveTo(-24+face*12,-345); c.lineTo(24+face*12,-345); c.lineTo(face*16,-255); c.closePath(); c.fill(); c.stroke();
      c.fillStyle=PAL.GOLD; c.beginPath(); c.moveTo(-7+face*12,-338); c.lineTo(7+face*12,-338); c.lineTo(face*16,-245); c.closePath(); c.fill(); c.stroke();
    }
    // Arms
    [-1,1].forEach(side=>{
      let hx=side*96, hy=-172, ex=side*88, ey=-232;
      if(pose==='celebrate'||pose==='stressed'){ hx=side*112; hy=-418; ey=-330; }
      else if(pose==='hold'&&side===1){ hx=112+face*18; hy=-255; }
      else if(pose==='hug'){ hx=(face>=0?1:-1)*135; hy=-275; }
      else if(pose==='pockets'){ hx=side*58; hy=-175; }
      c.strokeStyle=PAL.INK; c.lineWidth=12;
      c.beginPath(); c.moveTo(side*56,-291); c.quadraticCurveTo(ex,ey,hx,hy); c.stroke();
      if(pose!=='pockets'){ c.fillStyle='#EBC79C'; c.lineWidth=5; c.beginPath(); c.arc(hx,hy,15,0,Math.PI*2); c.fill(); c.stroke(); }
    });
    // Head
    c.save(); c.translate(0,-419);
    c.fillStyle='#EBC79C'; c.strokeStyle=PAL.INK; c.lineWidth=6;
    c.beginPath(); c.arc(0,0,100,0,Math.PI*2); c.fill(); c.stroke();
    const fx=face*40;
    [-26,26].forEach(ex=>{
      c.fillStyle=PAL.INK;
      if(blink){ c.lineWidth=5; c.beginPath(); c.moveTo(fx+ex-10,0); c.lineTo(fx+ex+10,0); c.stroke(); }
      else if(emo==='shocked'){ c.fillStyle='#fff'; c.beginPath(); c.arc(fx+ex,-6,14,0,Math.PI*2); c.fill(); c.stroke(); c.fillStyle=PAL.INK; c.beginPath(); c.arc(fx+ex,-6,5,0,Math.PI*2); c.fill(); }
      else { c.beginPath(); c.arc(fx+ex,-6,9,0,Math.PI*2); c.fill(); }
    });
    c.strokeStyle=PAL.INK; c.lineWidth=5.5;
    c.beginPath();
    if(emo==='happy'||emo==='smile'){ c.arc(fx,30,19,0.2,Math.PI-0.2); }
    else if(emo==='shocked'){ c.ellipse(fx,40,11,15,0,0,Math.PI*2); }
    else if(emo==='worried'||emo==='angry'){ c.arc(fx,48,16,Math.PI+0.3,-0.3); }
    else { c.moveTo(fx-14,38); c.lineTo(fx+14,38); }
    c.stroke();
    c.fillStyle='#29201C';
    c.beginPath(); c.arc(0,-16,104,Math.PI,0); c.fill(); c.stroke();
    c.restore(); c.restore();
  }

  function drawPop(c, txt, x, y, p, col){
    if(p<=0) return;
    const sc = p<1?easeBack(p):1;
    c.save(); c.translate(x,y); c.scale(sc,sc); c.transform(1,0,-0.15,1,0,0);
    c.font='italic 900 54px "Comic Sans MS", cursive, sans-serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.lineWidth=14; c.strokeStyle=PAL.INK; c.strokeText(txt,0,0);
    c.fillStyle=col; c.fillText(txt,0,0);
    c.restore();
  }

  const PROJECT_ID = '${projectId}';

  function renderAt(t){
    let pIdx = phrases.length-1;
    for(let i=0;i<phrases.length;i++){ if(t<phrases[i].end){ pIdx=i; break; } }
    const cur = phrases[pIdx];
    const sid = cur.shotId;
    let s0=cur.start, s1=cur.end;
    for(let i=pIdx-1;i>=0&&phrases[i].shotId===sid;i--) s0=phrases[i].start;
    for(let i=pIdx+1;i<phrases.length&&phrases[i].shotId===sid;i++) s1=phrases[i].end;
    const lt=Math.max(0,t-s0), u=clamp(lt/Math.max(0.2,s1-s0));

    if(PROJECT_ID === 'long_yalan_gercek_tr'){
      ctx.fillStyle='#EFE3C2'; ctx.fillRect(0,0,REF_W,760);
      ctx.fillStyle='#BA8550'; ctx.fillRect(0,760,REF_W,320);
      drawChar(ctx, 720, 880, 0.85, {face:0.5, emo:sid>=31?'worried':'shocked', torso:'#2563EB'}, t);
      drawChar(ctx, 1180, 880, 0.85, {face:-0.5, emo:'smile', torso:'#14B8A6'}, t);
    } else if(PROJECT_ID === 'bright_toon_preview'){
      ctx.fillStyle='#EFE5CA'; ctx.fillRect(0,0,REF_W,1480);
      ctx.fillStyle='#A67A4D'; ctx.fillRect(0,1480,REF_W,440);
      drawChar(ctx, 390, 1280, 1.0, {face:0.5, emo:'happy', torso:'#2563EB'}, t);
      drawChar(ctx, 690, 1280, 1.0, {face:-0.5, emo:'excited', torso:'#14B8A6'}, t);
    } else if(PROJECT_ID === 'tipik_spider_tr'){
      ctx.fillStyle='#EAD4A2'; ctx.fillRect(0,0,REF_W,1200);
      ctx.fillStyle='#BE8852'; ctx.fillRect(0,1200,REF_W,720);
      ctx.fillStyle='#3C5B94'; ctx.fillRect(0,1485,REF_W,435);
      drawChar(ctx, 540, 1280, 1.0, {face:0.5, emo:sid>=6?'worried':'shocked', torso:'#D92B2B'}, t);
      if(sid>=3) drawChar(ctx, 290, 1280, 1.08, {face:0.5, emo:'angry', torso:'#209E82'}, t);
    } else if(PROJECT_ID === 'tipik_icecream_tr'){
      ctx.fillStyle='#EAD4A2'; ctx.fillRect(0,0,REF_W,1200);
      ctx.fillStyle='#BE8852'; ctx.fillRect(0,1200,REF_W,720);
      ctx.fillStyle='#3C5B94'; ctx.fillRect(0,1485,REF_W,435);
      drawChar(ctx, 540, 1280, 1.0, {face:0.5, emo:sid>=4?'shocked':'happy', torso:'#3B5CC4'}, t);
      if(sid>=6) drawChar(ctx, 290, 1280, 1.08, {face:0.5, emo:'angry', torso:'#209E82'}, t);
    } else if(PROJECT_ID === 'forehead_trick_en'){
      ctx.fillStyle='#0B1221'; ctx.fillRect(0,0,REF_W,1480);
      ctx.fillStyle='#090E1A'; ctx.fillRect(0,1480,REF_W,440);
      drawChar(ctx, 285, 1480, 1.04, {face:0.85, emo:'smile', torso:'#1E293B'}, t);
      drawChar(ctx, 785, 1480, sid>=7?0.95:1.22, {face:-0.85, emo:sid>=6?'shocked':'angry', torso:'#7F1D1D', suit:true}, t);
      if(sid>=3&&sid<=6){ ctx.strokeStyle='#EF4444'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(740,910,24,0,Math.PI*2); ctx.stroke(); }
    } else if(PROJECT_ID === 'tipik_cough_tr'){
      ctx.fillStyle='#EAD4A2'; ctx.fillRect(0,0,REF_W,1200);
      ctx.fillStyle='#BE8852'; ctx.fillRect(0,1200,REF_W,720);
      ctx.fillStyle='#3C5B94'; ctx.fillRect(0,1485,REF_W,435);
      drawChar(ctx, 360, 1280, 1.0, {face:0.5, emo:sid>=4?'neutral':'shocked', torso:sid>=4?'#C43B32':'#3B5CC4'}, t);
      drawChar(ctx, 740, 1280, 1.0, {face:-0.5, emo:sid>=2?'angry':'happy', torso:'#209E82'}, t);
    } else if(PROJECT_ID === 'tipik_guest_tr'){
      ctx.fillStyle='#EAD4A2'; ctx.fillRect(0,0,REF_W,1200);
      ctx.fillStyle='#BE8852'; ctx.fillRect(0,1200,REF_W,720);
      ctx.fillStyle='#3C5B94'; ctx.fillRect(0,1485,REF_W,435);
      drawChar(ctx, 360, 1280, 1.0, {face:0.5, emo:sid>=6?'angry':'happy', torso:'#209E82'}, t);
      drawChar(ctx, 740, 1280, 0.9, {face:-0.5, emo:sid>=6?'shocked':'neutral', torso:'#3B5CC4'}, t);
    } else if(PROJECT_ID === 'two_monks_en' || PROJECT_ID === 'two_monks_tr'){
      ctx.fillStyle='#EDE6D4'; ctx.fillRect(0,0,REF_W,REF_H);
      ctx.fillStyle='#7C7261'; ctx.font='600 26px sans-serif'; ctx.textAlign='center';
      ctx.fillText(PROJECT_ID === 'two_monks_en' ? 'L I F E  ·  Z E N' : 'H A Y A T  ·  Z E N', 540, 235);
      ctx.strokeStyle='#1E1B18'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(190,1045); ctx.lineTo(890,1045); ctx.stroke();
      ctx.fillStyle='#2C2722';
      ctx.beginPath(); ctx.arc(405,945,30,0,Math.PI*2); ctx.fill();
    } else if(PROJECT_ID === 'empty_boat_tr' || PROJECT_ID === 'empty_boat_en'){
      ctx.fillStyle='#EDE6D4'; ctx.fillRect(0,0,REF_W,REF_H);
      ctx.fillStyle='#7C7261'; ctx.font='600 26px sans-serif'; ctx.textAlign='center';
      ctx.fillText(PROJECT_ID === 'empty_boat_tr' ? 'H A Y A T  ·  T A O İ Z M' : 'L I F E  ·  T A O I S M', 540, 235);
      ctx.strokeStyle='#1E1B18'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(190,1045); ctx.lineTo(890,1045); ctx.stroke();
      ctx.fillStyle='#F5EEDB';
      ctx.beginPath(); ctx.moveTo(470,1012); ctx.quadraticCurveTo(490,1054,530,1058); ctx.lineTo(690,1058); ctx.quadraticCurveTo(730,1054,750,1008); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if(PROJECT_ID === 'kintsugi_en'){
      ctx.fillStyle='#EDE6D4'; ctx.fillRect(0,0,REF_W,REF_H);
      ctx.fillStyle='#7C7261'; ctx.font='600 26px sans-serif'; ctx.textAlign='center';
      ctx.fillText('L I F E  ·  K I N T S U G I', 540, 235);
      ctx.strokeStyle='#1E1B18'; ctx.lineWidth=4.5;
      ctx.beginPath(); ctx.moveTo(225,1040); ctx.lineTo(855,1040); ctx.stroke();
      ctx.fillStyle='#F7F1E2';
      ctx.beginPath(); ctx.moveTo(575,954); ctx.quadraticCurveTo(580,1024,640,1032); ctx.lineTo(710,1032); ctx.quadraticCurveTo(770,1024,775,954); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle='#C6921E'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(670,954); ctx.lineTo(682,986); ctx.lineTo(664,1012); ctx.lineTo(676,1032); ctx.stroke();
    } else if(PROJECT_ID === 'level_two'){
      const isDark = sid >= 9;
      ctx.fillStyle = isDark ? '#151926' : '#EAE2D3';
      ctx.fillRect(0,0,REF_W,1420);
      ctx.fillStyle = isDark ? '#2B3042' : '#C6A378';
      ctx.fillRect(0,1420,REF_W,500);
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = PAL.INK; ctx.lineWidth = 8;
      ctx.fillRect(365,300,350,120); ctx.strokeRect(365,300,350,120);
      drawPop(ctx, t >= 8.2 ? 'BLIND' : 'LEVEL 2', 540, 360, 1, t >= 8.2 ? PAL.RED : PAL.GOLD);
      if(t < 7.6) drawChar(ctx, 185, 1435, 0.9, {face:0.45, emo:'neutral', torso:'#1E3A8A', suit:true}, t);
      if(t >= 7.0 && t <= 9.6) drawChar(ctx, 885, 1435, 0.85, {face:-0.5, emo:'smug', torso:'#111827'}, t);
      ctx.fillStyle = t >= 8.8 ? '#EF4444' : '#2563EB';
      ctx.beginPath(); ctx.arc(540, 1080 + Math.abs(Math.sin(t*4))*220, 48, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    } else if(PROJECT_ID === 'last_period_tr'){
      ctx.fillStyle = sid <= 4 ? '#FFF4D6' : '#0B132B';
      ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle = sid <= 4 ? '#C89660' : '#111827';
      ctx.fillRect(0,1465,REF_W,455);
      drawPop(ctx, sid <= 4 ? '1. AY · BAYRAM' : sid <= 10 ? 'DOĞUM ORANI: %0.00' : '20 YIL SONRA', 540, 320, 1, sid <= 4 ? PAL.GOLD : PAL.RED);
      drawChar(ctx, 540, 1475, 0.96, {face:0.2, emo:sid<=4?'happy':'shocked', torso:sid<=4?'#FF5CA8':'#1E293B', pose:sid<=4?'celebrate':'stressed'}, t);
    } else if(PROJECT_ID === 'last_period'){
      ctx.fillStyle = sid <= 4 ? '#FFF4D6' : '#0B132B';
      ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle = sid <= 4 ? '#C89660' : '#111827';
      ctx.fillRect(0,1465,REF_W,455);
      drawPop(ctx, sid <= 4 ? 'MONTH 1 · CELEBRATION' : sid <= 10 ? 'BIRTH RATE: 0.00%' : '20 YEARS LATER', 540, 320, 1, sid <= 4 ? PAL.GOLD : PAL.RED);
      drawChar(ctx, 540, 1475, 0.96, {face:0.2, emo:sid<=4?'happy':'shocked', torso:sid<=4?'#FF5CA8':'#1E293B', pose:sid<=4?'celebrate':'stressed'}, t);
    } else if(PROJECT_ID === 'brain_tricks'){
      const op = clamp((t - 8.15) / 4.5);
      ctx.fillStyle = op > 0.5 ? '#172844' : '#F4E8CF';
      ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle = op > 0.5 ? '#6A4C36' : '#C8A27A';
      ctx.fillRect(0,1465,REF_W,455);
      ctx.fillStyle = op > 0.5 ? '#065A82' : '#63B8F6';
      ctx.strokeStyle = PAL.INK; ctx.lineWidth = 8;
      ctx.fillRect(230,270,620,490); ctx.strokeRect(230,270,620,490);
      if(t>=8.5&&t<=13.6){ ctx.fillStyle='#FF5CA8'; ctx.beginPath(); ctx.arc(lerp(1160,-140,(t-8.5)/5.1),1260,55,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
      drawChar(ctx, 190, 1525, 0.88, {face:0.45, emo:t>10.85?'happy':'neutral', torso:t>10.85?'#F8FAFC':'#64748B'}, t);
      drawChar(ctx, 540, 1525, 1.08, {face:0.15, emo:'smile', torso:t>11.9?'#FACC15':'#2563EB', pose:sid>=11?'celebrate':'idle'}, t);
      if(sid>=3&&sid<=7){ ctx.fillStyle='#E11D48'; ctx.beginPath(); ctx.arc(540,975,21,0,Math.PI*2); ctx.fill(); }
    } else if(PROJECT_ID === 'movie_quiz'){
      ctx.fillStyle='#090D1C'; ctx.fillRect(0,0,REF_W,REF_H);
      drawChar(ctx, 200, 1820, 0.78, {face:0.35, emo:'excited', torso:'#1E293B', suit:true, pose:'celebrate'}, t);
      drawPop(ctx, 'ONLY 1% GUESS ALL 5!', 540, 220, 1, PAL.GOLD);
      ctx.fillStyle='#1E293B'; ctx.strokeStyle='#38BDF8'; ctx.lineWidth=6;
      ctx.beginPath(); ctx.roundRect(110,320,860,960,30); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.font='800 42px sans-serif'; ctx.textAlign='center';
      ctx.fillText(cur.phrase, 540, 1480, 920);
    } else if(PROJECT_ID === 'cinema_slap'){
      ctx.fillStyle='#1C112B'; ctx.fillRect(0,0,REF_W,1490);
      ctx.fillStyle='#2E1B42'; ctx.fillRect(0,1490,REF_W,430);
      drawChar(ctx, sid>=10?190:205, 1485, 0.86, {face:0.75, emo:sid===12?'happy':'smile', torso:'#3B6E9C', pose:sid===12?'celebrate':'idle'}, t);
      if(sid>=3) drawChar(ctx, sid>=10?595:390, sid>=10?1640:1485, 0.86, {face:sid===12?-0.75:0.85, emo:'smug', torso:'#D97706', pose:sid>=11?'celebrate':'idle'}, t);
      drawChar(ctx, sid>=10?820:760, 1640, 1.05, {face:sid===5||sid>=11?-0.85:0.8, emo:sid>=11?'shocked':sid>=5?'angry':'neutral', torso:'#334155'}, t);
      if(sid===4||sid===7||sid===11) drawPop(ctx, sid===11?'GÜMM!! ŞAAAP!!':'ŞAP!!', sid>=10?780:720, 960, clamp(u/0.35), PAL.GOLD);
    } else if(PROJECT_ID === 'cup_trick'){
      ctx.fillStyle='#F7ECD4'; ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle='#BA8757'; ctx.fillRect(0,1465,REF_W,455);
      drawChar(ctx, 390, 1475, 1.02, {face:0.25, emo:sid>=9?'smug':'smile', torso:t>=9.1?'#DC2626':'#2563EB', pose:sid===9?'celebrate':'idle'}, t);
      ctx.fillStyle='#255E3D'; ctx.fillRect(92,1239,896,36);
      [270,540,810].forEach(cx=>{ ctx.fillStyle='#DC2626'; ctx.fillRect(cx-55,1120,110,130); });
    } else if(PROJECT_ID === 'job_interview'){
      const isKamu = sid >= 6;
      ctx.fillStyle = isKamu ? '#F5E8C7' : '#E2E8F0';
      ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle = isKamu ? '#9A6B42' : '#475569';
      ctx.fillRect(0,1465,REF_W,455);
      drawChar(ctx, 240, 1490, 0.98, {face:0.8, emo:sid===3||sid===8||sid>=11?'shocked':'smile', torso:'#1E3A8A', suit:true, pose:sid===4||sid===12?'stressed':'idle'}, t);
      drawChar(ctx, 760, 1470, 0.98, {face:-0.78, emo:sid===10||sid===12?'smug':'smile', torso:isKamu?'#574132':'#334155', suit:true, pose:sid===2||sid===7?'celebrate':'idle'}, t);
      if(sid===12) drawPop(ctx, '[ BİİİP ] MUHABBETİ!', 540, 740, clamp((u-0.7)/0.2), PAL.RED);
      else if(sid===10) drawPop(ctx, 'SAAT 10:00!', 540, 775, clamp((u-0.3)/0.25), PAL.GOLD);
    } else if(PROJECT_ID === 'parrot_boss'){
      ctx.fillStyle='#FFF4D6'; ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle='#B87E4E'; ctx.fillRect(0,1465,REF_W,455);
      drawChar(ctx, 210, 1525, 1.0, {face:0.75, emo:sid===2||sid>=7?'shocked':'thinking', torso:'#3B82F6', pose:'hold'}, t);
      drawChar(ctx, 880, 1500, 0.96, {face:-0.75, emo:'smile', torso:'#15803D', pose:sid===9?'celebrate':'idle'}, t);
      [ [340,1020,'#EF4444'], [560,980,'#2563EB'], [780,1020,'#16A34A'], [560,465,'#1E1B4B'] ].forEach((p,idx)=>{
        ctx.fillStyle=p[2]; ctx.beginPath(); ctx.ellipse(p[0],p[1]-40,38,54,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
        if(idx===3&&sid===11) drawPop(ctx,'HOCAM!',560,625,clamp((u-0.3)/0.3),PAL.GOLD);
      });
    } else if(PROJECT_ID === 'elevator_rule'){
      ctx.fillStyle = sid>=13 ? '#061510' : '#0B101B';
      ctx.fillRect(0,0,REF_W,REF_H);
      if(sid<=12){
        ctx.fillStyle='#030407'; ctx.strokeStyle='#64748B'; ctx.lineWidth=8;
        ctx.fillRect(415,510,250,610); ctx.strokeRect(415,510,250,610);
        if(sid>=9&&sid<=11){ ctx.fillStyle='#040508'; ctx.fillRect(585,780,130,580); }
        ctx.fillStyle='#35241A'; ctx.fillRect(0,1360,REF_W,560);
        drawChar(ctx, 580, 1525, 1.04, {face:0, emo:sid>=7?'shocked':'neutral', torso:'#1E2D45', pose:sid>=8&&sid<=11?'stressed':'idle'}, t);
      } else {
        ctx.strokeStyle='#34D399'; ctx.lineWidth=6; ctx.strokeRect(145,420,270,520);
        drawChar(ctx, 635, 1375, 0.85, {face:-0.35, emo:'shocked', torso:'#1E2D45', pose:'stressed'}, t);
        ctx.fillStyle='#040508'; ctx.fillRect(735,760,120,575);
        ctx.fillStyle='#EF4444'; ctx.beginPath(); ctx.arc(775,805,6,0,Math.PI*2); ctx.arc(815,805,6,0,Math.PI*2); ctx.fill();
      }
    } else if(PROJECT_ID === 'brain_lie'){
      const np = clamp((t - 9.2) / 4.8);
      ctx.fillStyle = np > 0.5 ? '#1A2440' : '#F2E7CF';
      ctx.fillRect(0,0,REF_W,1465);
      ctx.fillStyle = np > 0.5 ? '#5C402B' : '#C8A27A';
      ctx.fillRect(0,1465,REF_W,455);
      ctx.fillStyle = np > 0.5 ? '#0D1734' : '#7FC8F8';
      ctx.strokeStyle = PAL.INK; ctx.lineWidth = 8;
      ctx.fillRect(230,270,620,490); ctx.strokeRect(230,270,620,490);
      if(t>=9.7&&t<=13.9){ ctx.fillStyle='#65D83A'; ctx.beginPath(); ctx.arc(lerp(1120,-100,(t-9.7)/4.2),1260,55,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
      drawChar(ctx, 195, 1525, 0.88, {face:0.45, emo:t>11.5?'happy':'neutral', torso:t>11.5?'#DC2626':'#64748B'}, t);
      drawChar(ctx, 540, 1525, 1.08, {face:0.15, emo:'smile', torso:'#2E6FB5', pose:sid>=9?'celebrate':'idle'}, t);
      if(sid>=3&&sid<=6){ ctx.fillStyle='#E11D48'; ctx.beginPath(); ctx.arc(540,1020,20,0,Math.PI*2); ctx.fill(); }
    } else if(PROJECT_ID === 'kid_protocol'){
      ctx.fillStyle='#2B364E'; ctx.fillRect(0,0,REF_W,1480);
      ctx.fillStyle='#855B3D'; ctx.fillRect(0,1480,REF_W,440);
      ctx.fillStyle='#6A452C'; ctx.strokeStyle=PAL.INK; ctx.lineWidth=6;
      ctx.fillRect(65,860,270,620); ctx.strokeRect(65,860,270,620);
      ctx.fillStyle='#523421'; ctx.fillRect(500,1260,360,30); ctx.strokeRect(500,1260,360,30);
      ctx.fillStyle='#111827'; ctx.fillRect(545,1020,260,195); ctx.strokeRect(545,1020,260,195);
      if(sid<=3){
        ctx.fillStyle='#1E3A8A'; ctx.fillRect(560,1035,230,165);
      } else {
        ctx.fillStyle='#090D16'; ctx.fillRect(560,1035,230,165);
      }
      if(sid<=5){
        drawChar(ctx, sid===2?340:sid===3?260:580, 1510, 1.04, {face:sid<=3?-0.6:0.7, emo:sid===1?'shocked':sid===4?'smile':'worried', pose:sid===1?'stressed':'hold'}, t);
      } else if(sid<=7){
        drawChar(ctx, 320, 1510, 1.04, {face:0.8, emo:'shocked', pose:'stressed'}, t);
        drawChar(ctx, lerp(920,730,u), 1530, 0.76, {face:-0.7, emo:'happy', pose:'hold', torso:'#FF9A3C', sh:'#D97218', walk:u<0.85?lt*8:0}, t);
      } else {
        drawChar(ctx, 250, 1480, 0.95, {face:0.7, emo:'shocked', pose:'stressed'}, t);
        drawChar(ctx, 620, 1820, 1.95, {face:-0.2, emo:'happy', pose:'hold', torso:'#FF9A3C', sh:'#D97218'}, t);
      }
    } else {
      const bgMap = { home:'#E6D6BC', void:'#F3E6C8', mansion_gate:'#2B234A', foyer:'#3B2538', dining:'#26364F', office:'#2E3E66', board:'#2F5A46', table:'#F6EED4', bedroom:'#22454B', mirror:'#1E293B' };
      ctx.fillStyle = bgMap[cur.location] || '#E6D6BC';
      ctx.fillRect(0,0,REF_W,REF_H);
      if(cur.location!=='void'&&cur.location!=='table'){
        ctx.fillStyle='rgba(24,22,27,0.28)';
        ctx.fillRect(0,1460,REF_W,460);
      }
      if(sid<=2){
        drawChar(ctx, 360, 1520, 1.15, {face:0.5, emo:sid===2?'shocked':'thinking', pose:sid===2?'celebrate':'hold'}, t);
        drawPop(ctx, sid===2?'%100 EŞLEŞME · TEK VARİS':'DNA TESTİ', 540, 440, clamp(u/0.35), PAL.LIME);
      } else if(sid<=5){
        drawChar(ctx, lerp(280,460,u), 1540, 1.1, {face:0.65, emo:'happy', pose:sid===5?'hug':'hold', walk:sid===4?lt*8:0}, t);
        if(sid===5) drawChar(ctx, 640, 1540, 1.1, {face:-0.65, emo:'smile', pose:'hug', suit:true, torso:'#6E1D2B'}, t);
        drawPop(ctx, sid===4?'LÜKS MALİKANE':sid===5?'YILLARDIR ARADIM':'MESAJ GÖNDERİLDİ', 540, 380, clamp(u/0.3), PAL.GOLD);
      } else if(sid<=9){
        drawChar(ctx, 300, 1560, 1.1, {face:0.7, emo:sid>=8?'worried':'happy', pose:sid>=8?'stressed':'hold'}, t);
        drawChar(ctx, 780, 1560, 1.1, {face:-0.7, emo:sid===9?'angry':'smile', suit:true, torso:'#6E1D2B'}, t);
        if(sid===9){
          ctx.fillStyle='#08090F'; ctx.fillRect(0,0,REF_W,u*460); ctx.fillRect(0,REF_H-u*460,REF_W,u*460);
          drawPop(ctx, 'BUZ GİBİ İFADE', 540, 520, clamp((u-0.4)/0.3), PAL.SKY);
        }
      } else if(sid<=12){
        drawChar(ctx, 420, 1560, 1.2, {face:0.4, emo:sid===10?'worried':'angry', suit:true, torso:'#6E1D2B', pose:sid===10?'stressed':'hold'}, t);
        drawPop(ctx, sid===10?'BORÇ BATAĞI · MAFYA':sid===11?'ŞEYTANİ PLAN':'SUÇU SENİN ÜZERİNE YIKMAK', 540, 420, clamp(u/0.3), PAL.RED);
      } else {
        const isRed = Math.floor(t*6)%2===0;
        if(sid>=13){ ctx.fillStyle = isRed ? 'rgba(225,29,72,0.22)' : 'rgba(37,99,235,0.22)'; ctx.fillRect(0,0,REF_W,REF_H); }
        drawChar(ctx, 540, 1620, 1.45, {face:-0.25, emo:'shocked', pose:'stressed', suit:true, torso:'#6E1D2B'}, t);
        drawPop(ctx, sid===13?'KAPI KİLİTLİ · POLİS':sid===14?'ZENGİN VARİS · SUÇLU':'NASIL KURTULACAKSIN?', 540, 400, clamp(u/0.35), PAL.LIME);
      }
    }

    // Highlight active cue in table
    Array.from(cueList.children).forEach((el, idx)=>el.classList.toggle('active', idx===pIdx));
  }

  window.DURATION = duration;
  window.renderAt = renderAt;

  // Build cue list
  phrases.forEach((p)=>{
    const div = document.createElement('div');
    div.className='cue-item';
    div.innerHTML = '<span>'+p.phrase+'</span><span class="meta">'+p.start.toFixed(2)+'s – '+p.end.toFixed(2)+'s</span>';
    cueList.appendChild(div);
  });

  // Playback state
  let audioCtx = null, narrationBuf = null, sourceNode = null;
  let playing = false, playOriginCtx = 0, playOriginTime = 0, curTime = 0, muted = false, rafId = 0;

  function updateClockUI(){
    seekBar.max = String(duration);
    seekBar.value = String(curTime);
    timeLabel.textContent = curTime.toFixed(1)+'s / '+duration.toFixed(1)+'s';
  }

  function stopSource(){
    if(sourceNode){ try{ sourceNode.stop(); }catch{} sourceNode.disconnect(); sourceNode=null; }
  }

  function startPlay(fromT){
    stopSource();
    curTime = clamp(fromT, 0, duration);
    playing = true;
    playBtn.textContent = 'Duraklat';
    playOriginTime = curTime;
    if(narrationBuf && audioCtx){
      if(audioCtx.state==='suspended') audioCtx.resume();
      const s = audioCtx.createBufferSource();
      s.buffer = narrationBuf;
      const g = audioCtx.createGain();
      g.gain.value = muted ? 0 : 1;
      s.connect(g).connect(audioCtx.destination);
      s.start(0, Math.min(curTime, narrationBuf.duration));
      sourceNode = s;
      playOriginCtx = audioCtx.currentTime;
    } else {
      playOriginCtx = performance.now()/1000;
    }
    const tick = ()=>{
      if(!playing) return;
      const now = (narrationBuf && audioCtx) ? audioCtx.currentTime : performance.now()/1000;
      curTime = playOriginTime + (now - playOriginCtx);
      if(curTime >= duration){ curTime=duration; playing=false; playBtn.textContent='Oynat'; stopSource(); }
      renderAt(curTime); updateClockUI();
      if(playing) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function pausePlay(){
    playing = false;
    cancelAnimationFrame(rafId);
    stopSource();
    playBtn.textContent = 'Oynat';
  }

  playBtn.onclick = ()=> playing ? pausePlay() : startPlay(curTime >= duration ? 0 : curTime);
  restartBtn.onclick = ()=>{ pausePlay(); curTime=0; renderAt(0); updateClockUI(); startPlay(0); };
  muteBtn.onclick = ()=>{ muted=!muted; muteBtn.textContent=muted?'Sesi Aç':'Sesi Kapat'; if(playing){ const t=curTime; pausePlay(); startPlay(t); } };
  seekBar.oninput = ()=>{ const t=parseFloat(seekBar.value); const was=playing; pausePlay(); curTime=t; renderAt(t); updateClockUI(); if(was) startPlay(t); };

  audioInput.onchange = async (e)=>{
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    pausePlay();
    try{
      audioCtx = audioCtx || new AudioContext();
      const arr = await f.arrayBuffer();
      narrationBuf = await audioCtx.decodeAudioData(arr);
      const oldDur = duration;
      duration = narrationBuf.duration + 0.35;
      window.DURATION = duration;
      const sc = narrationBuf.duration / (oldDur - 0.35);
      phrases = phrases.map((p,i)=>({ ...p, start: i===0?0:p.start*sc, end: i===phrases.length-1?duration:p.end*sc }));
      statusBox.className='status';
      statusBox.textContent='Ses yüklendi: '+f.name+' ('+narrationBuf.duration.toFixed(2)+' sn).';
      curTime=0; renderAt(0); updateClockUI();
    }catch(err){
      statusBox.className='status err';
      statusBox.textContent='Ses dosyası çözümlenemedi: '+(err.message||err);
    }
  };

  async function doMp4(w, h){
    if(typeof VideoEncoder==='undefined' || typeof AudioEncoder==='undefined'){
      statusBox.className='status err'; statusBox.textContent='Tarayıcı WebCodecs MP4 desteklemiyor.'; return;
    }
    pausePlay();
    mp4Btn.disabled = mp4DraftBtn.disabled = true;
    try{
      statusBox.className='status';
      statusBox.textContent='MP4 paketleyici yükleniyor...';
      const mod = await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.mjs');
      const totalFrames = Math.ceil(duration*FPS);
      const target = new mod.ArrayBufferTarget();
      const sr = 48000;
      const muxer = new mod.Muxer({
        target,
        video:{codec:'avc',width:w,height:h,frameRate:FPS},
        audio: narrationBuf ? {codec:'aac',numberOfChannels:2,sampleRate:sr} : undefined,
        fastStart:'in-memory',
        firstTimestampBehavior:'offset'
      });
      const ve = new VideoEncoder({ output:(ch,m)=>muxer.addVideoChunk(ch,m), error:e=>{throw e;} });
      ve.configure({ codec:'avc1.42e028', width:w, height:h, bitrate:w>=1080?8000000:4000000, framerate:FPS, latencyMode:'realtime' });
      let ae = null;
      if(narrationBuf){
        ae = new AudioEncoder({ output:(ch,m)=>muxer.addAudioChunk(ch,m), error:e=>{throw e;} });
        ae.configure({ codec:'mp4a.40.2', numberOfChannels:2, sampleRate:sr, bitrate:192000, aac:{format:'aac'} });
      }
      const ec = document.createElement('canvas'); ec.width=w; ec.height=h; const ex=ec.getContext('2d');
      for(let i=0;i<totalFrames;i++){
        while(ve.encodeQueueSize>6) await new Promise(r=>setTimeout(r,4));
        renderAt(i/FPS);
        ex.drawImage(canvas,0,0,w,h);
        const vf = new VideoFrame(ec,{timestamp:Math.round(i*1e6/FPS), duration:Math.round(1e6/FPS)});
        ve.encode(vf,{keyFrame:i%60===0}); vf.close();
        if(i%10===0){ statusBox.textContent='MP4 işleniyor: '+i+'/'+totalFrames; await new Promise(r=>setTimeout(r,0)); }
      }
      if(ae && narrationBuf){
        const totalSamp = Math.ceil(duration*sr);
        const ch0 = narrationBuf.getChannelData(0);
        const ratio = narrationBuf.sampleRate/sr;
        const L = new Float32Array(totalSamp), R = new Float32Array(totalSamp);
        for(let i=0;i<totalSamp;i++){ const idx=Math.floor(i*ratio); if(idx<ch0.length){ L[i]=R[i]=ch0[idx]; } }
        for(let off=0;off<totalSamp;off+=4096){
          while(ae.encodeQueueSize>12) await new Promise(r=>setTimeout(r,4));
          const n=Math.min(4096,totalSamp-off), pl=new Float32Array(n*2);
          pl.set(L.subarray(off,off+n),0); pl.set(R.subarray(off,off+n),n);
          const ad=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round((off/sr)*1e6),data:pl});
          ae.encode(ad); ad.close();
        }
        await ae.flush(); ae.close();
      }
      await ve.flush(); ve.close(); muxer.finalize();
      const blob = new Blob([target.buffer],{type:'video/mp4'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download='${filePrefix}-'+w+'x'+h+'.mp4'; a.click();
      setTimeout(()=>URL.revokeObjectURL(url), 60000);
      statusBox.textContent='MP4 hazır ve indirildi!';
    }catch(err){
      statusBox.className='status err'; statusBox.textContent='MP4 hatası: '+(err.message||err);
    }finally{
      mp4Btn.disabled = mp4DraftBtn.disabled = false;
    }
  }
  mp4Btn.onclick = ()=>doMp4(${fullW},${fullH});
  mp4DraftBtn.onclick = ()=>doMp4(${draftW},${draftH});

  renderAt(0);
  updateClockUI();
})();
${closeScript}
</body>
</html>`;
}
