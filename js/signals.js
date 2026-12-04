/* Time-delay denoising and background separation with actual truncated SVD. */
(function (global) {
  'use strict';
  const M = global.SVDMath;
  const UI = global.SVDUI;
  const N = 150, L = 40, K = N - L + 1;
  const W = 64, H = 40, FRAMES = 24;

  function makeSignal(noise, seed) {
    const rng = M.seededRandom(seed);
    const truth = Array.from({length: N}, (_, t) => Math.sin(2 * Math.PI * 0.035 * t) + 0.45 * Math.sin(2 * Math.PI * 0.11 * t + 0.6));
    const noisy = truth.map(x => x + noise * M.normal(rng));
    const matrix = Array.from({length: L}, (_, i) => Array.from({length: K}, (_, j) => noisy[i + j]));
    return {truth, noisy, matrix};
  }
  function diagonalAverage(matrix) {
    const values = Array(N).fill(0), counts = Array(N).fill(0);
    for (let i = 0; i < matrix.length; i++) for (let j = 0; j < matrix[0].length; j++) {
      values[i + j] += matrix[i][j]; counts[i + j]++;
    }
    return values.map((value, i) => value / counts[i]);
  }
  const mse = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;

  function mountSignal(host) {
    host.innerHTML = `
      <section class="panel full-panel">
        <div class="panel-header"><h3>Obnovite ritam skriven u šumu</h3><span class="badge">Sintetički signal · 150 uzoraka</span></div>
        <div class="panel-body">
          <span class="caption">Amplituda</span>
          <div id="signal-plot"></div>
          <p class="caption" style="text-align:center;margin-top:0">Vrijeme · indeks uzorka</p>
          <div class="legend"><span><i style="background:#13856d"></i>Izvorni signal</span><span><i style="background:#a6b0c5"></i>Signal sa šumom</span><span><i style="background:#4361ee"></i>Obnovljeni signal</span></div>
        </div>
        <div class="controls">
          <div class="control grow"><label class="control-label" for="signal-noise">Jačina šuma <output id="signal-noise-label">0,55</output></label><input id="signal-noise" type="range" min="0" max="1.5" step="0.05" value="0.55"><div class="range-ticks"><span>Bez šuma</span><span>σ = 1,50</span></div></div>
          <div class="control grow"><label class="control-label" for="signal-rank">Zadržani rang <output id="signal-rank-label">k = 4</output></label><input id="signal-rank" type="range" min="1" max="40" value="4"><div class="range-ticks"><span>1</span><span>40</span></div></div>
          <button type="button" class="btn btn-small" id="signal-reseed">Novi šum</button>
        </div>
      </section>
      <div class="stats">
        <div class="stat"><strong id="signal-noisy-mse">—</strong><span>Srednja kvadratna pogreška sa šumom</span></div>
        <div class="stat accent"><strong id="signal-filtered-mse">—</strong><span>Srednja kvadratna pogreška nakon SVD-a</span></div>
        <div class="stat mint-stat"><strong id="signal-improvement">—</strong><span id="signal-improvement-label">Promjena pogreške</span></div>
      </div>
      <div class="demo-grid">
        <section class="panel">
          <div class="panel-header"><h3>Signal postaje matrica</h3><span class="badge">40 × 111</span></div>
          <div class="panel-body"><canvas id="signal-hankel" style="display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:6px" role="img" aria-label="Hankelova matrica signala, svaki redak pomaknut je za jedan vremenski uzorak"></canvas><p class="caption">Svaki redak pomaknut je za jedan uzorak. Uz istu sporednu dijagonalu nalazi se isti trenutak.</p><div class="formula" style="font-size:1.04rem;margin-bottom:0">H<sub>ij</sub> = y<sub>i+j−1</sub><span class="formula-note">Plava: pozitivno · narančasta: negativno</span></div></div>
        </section>
        <section class="panel">
          <div class="panel-header"><h3>Koji obrasci nose signal?</h3></div>
          <div class="spectrum-wrap"><div class="spectrum-head"><strong>Singularne vrijednosti σᵢ</strong><span id="signal-spectrum-label">4 od 40</span></div><canvas id="signal-spectrum" class="spectrum-canvas" role="img" aria-label="Singularne vrijednosti Hankelove matrice, zadržane vrijednosti su plave"></canvas><p class="caption">Dvije sinusoide daju Hankelovu matricu ranga 4. Šum dodaje komponente koje se ovdje vide u repu spektra.</p></div>
        </section>
      </div>
      ${UI.steps([
        {title:'Složite pomaknute prozore', visual:'y₁, y₂, … → H', text:'Iz jednog niza složite preklapajuće prozore. Periodičnost se pojavljuje kao struktura maloga ranga.'},
        {title:'Zadržite glavne komponente', visual:'H ≈ UₖΣₖVₖᵀ', text:'SVD odvaja dominantne obrasce. Odabir k određuje koliko strukture i šuma ostaje u aproksimaciji.'},
        {title:'Vratite vremenski niz', visual:'ŷₜ = prosjek po i + j − 1 = t', text:'U rekonstruiranoj matrici usrednjite elemente na svakoj sporednoj dijagonali. Dobivate obnovljeni signal.'}
      ])}
      ${UI.insight('<strong>Istražite:</strong> postavite šum na nulu i k = 4. Zatim povećajte šum te usporedite k = 1, 4 i 40. Pogreška se računa prema poznatom izvornom signalu.')}
      ${UI.challenge('Što se ovdje događa pri zadržavanju svih 40 komponenti?', ['Vraća se ulazni signal sa šumom.', 'Uklanja se sav šum.', 'Ostaje samo prva sinusoida.'], 0, 'Sve komponente potpuno rekonstruiraju Hankelovu matricu ulaza. Prosječenje zatim vraća isti niz sa šumom.')}
    `;
    const $ = sel => host.querySelector(sel);
    let state, decomposition, seed = 2027, timeout = 0;
    const noise = $('#signal-noise'), rank = $('#signal-rank');
    function draw() {
      if (!decomposition) return;
      const k = Number(rank.value);
      const filtered = diagonalAverage(M.reconstruct(decomposition, k));
      const before = mse(state.noisy, state.truth), after = mse(filtered, state.truth);
      $('#signal-plot').innerHTML = UI.svgPlot([
        {values:state.noisy,color:'#a6b0c5',width:1.3,opacity:0.72},
        {values:state.truth,color:'#13856d',width:2.2,dash:true},
        {values:filtered,color:'#4361ee',width:2.7}
      ], {height:290,label:'Izvorni signal, signal s Gaussovim šumom i obnovljeni signal dobiven SVD-om Hankelove matrice'});
      $('#signal-noisy-mse').textContent = UI.fmt(before, 4);
      $('#signal-filtered-mse').textContent = UI.fmt(after, 4);
      if (before < 1e-15) {
        $('#signal-improvement').textContent = 'Bez šuma';
        $('#signal-improvement-label').textContent = after < 1e-15 ? 'Signal je potpuno obnovljen' : 'Povećajte rang za bolju rekonstrukciju';
      } else {
        const change = 100 * (before - after) / before;
        $('#signal-improvement').textContent = `${UI.fmt(Math.abs(change), 1)} %`;
        $('#signal-improvement-label').textContent = change >= -1e-7 ? 'Smanjenje pogreške prema izvornom signalu' : 'Povećanje pogreške prema izvornom signalu';
      }
      $('#signal-rank-label').textContent = `k = ${k}`;
      $('#signal-spectrum-label').textContent = `${k} od 40`;
      UI.spectrum($('#signal-spectrum'), decomposition.s, k, false);
    }
    function compute() {
      state = makeSignal(Number(noise.value), seed);
      decomposition = M.svd(state.matrix);
      UI.gray($('#signal-hankel'), state.matrix, {signed:true});
      draw();
    }
    noise.addEventListener('input', () => {
      $('#signal-noise-label').textContent = UI.fmt(Number(noise.value), 2);
      clearTimeout(timeout); timeout = setTimeout(compute, 60);
    });
    rank.addEventListener('input', draw);
    $('#signal-reseed').addEventListener('click', () => {seed++; clearTimeout(timeout); compute();});
    UI.wireQuizzes(host);
    compute();
    return () => clearTimeout(timeout);
  }

  function makeVideo() {
    const background = Array.from({length:H}, (_, y) => Array.from({length:W}, (_, x) => {
      let value = y < 30 ? 225 - y * .3 : 177 + (y - 30) * 2.4;
      if (y === 29 || y === 30) value = 140;
      // A room with a window, two shelves and a door. Every frame has the same camera.
      if (x >= 5 && x <= 23 && y >= 4 && y <= 20) value = 159;
      if (x >= 7 && x <= 21 && y >= 6 && y <= 18) value = 200 + (18 - y) * 2;
      if ((x === 14 || x === 15) && y >= 5 && y <= 19) value = 150;
      if ((y === 11 || y === 12) && x >= 6 && x <= 22) value = 150;
      if (x >= 31 && x <= 40 && (y === 12 || y === 20)) value = 121;
      if (x >= 32 && x <= 34 && y >= 8 && y <= 11) value = 175;
      if (x >= 36 && x <= 38 && y >= 15 && y <= 19) value = 165;
      if (x >= 48 && x <= 59 && y >= 7 && y <= 29) value = 118;
      if (x >= 50 && x <= 57 && y >= 9 && y <= 29) value = 179;
      if (x === 56 && y === 20) value = 85;
      if (y >= 33 && (y === 34 || y === 39)) value -= 8;
      return value;
    }));
    const frames = Array.from({length:FRAMES}, (_, t) => {
      const A = background.map(row => row.slice());
      const cx = 4 + Math.round(t * 55 / (FRAMES - 1));
      const phase = t % 4 < 2 ? 1 : -1;
      const set = (x,y,value) => {if (x>=0 && x<W && y>=0 && y<H) A[y][x]=value;};
      for (let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) if(dx*dx+dy*dy<=5) set(cx+dx,19+dy,65);
      for(let y=22;y<=28;y++)for(let dx=-2;dx<=2;dx++)set(cx+dx,y,62);
      for(let j=0;j<6;j++) {set(cx-3-Math.round(phase*j/4),23+j,80);set(cx+3+Math.round(phase*j/4),23+j,80);}
      for(let j=0;j<6;j++) {set(cx-1-Math.round(phase*j/3),29+j,65);set(cx+1+Math.round(phase*j/3),29+j,65);}
      return A;
    });
    const matrix = Array.from({length:W*H}, (_, p) => frames.map(frame => frame[Math.floor(p/W)][p%W]));
    return {background, frames, matrix};
  }

  function mountBackground(host) {
    host.innerHTML = `
      <div class="demo-grid three">
        <section class="panel"><div class="panel-header"><h3>Ulazni kadar</h3><span class="badge">A</span></div><div class="image-frame" style="min-height:180px;padding:12px"><canvas id="bg-original" style="image-rendering:pixelated" role="img" aria-label="Sintetička prostorija s osobom koja prolazi ispred statične kamere"></canvas></div><div class="image-caption"><strong>Prostorija i osoba</strong><span id="bg-frame-badge">Kadar 1</span></div></section>
        <section class="panel"><div class="panel-header"><h3>Aproksimacija</h3><span class="badge badge-blue" id="bg-rank-badge">A₁</span></div><div class="image-frame" style="min-height:180px;padding:12px"><canvas id="bg-lowrank" style="image-rendering:pixelated" role="img" aria-label="Aproksimacija videa maloga ranga koja opisuje zajedničku pozadinu"></canvas></div><div class="image-caption"><strong>Zajednička struktura</strong><span>Procjena pozadine</span></div></section>
        <section class="panel"><div class="panel-header"><h3>Preostala promjena</h3><span class="badge">|A − Aₖ|</span></div><div class="image-frame" style="min-height:180px;padding:12px"><canvas id="bg-residual" style="image-rendering:pixelated" role="img" aria-label="Apsolutna razlika kadra i aproksimacije, svjetlije znači veću promjenu"></canvas></div><div class="image-caption"><strong>Istaknuto gibanje</strong><span>Svjetlije = veća razlika</span></div></section>
      </div>
      <section class="panel full-panel">
        <div class="controls" style="border-top:0">
          <button type="button" class="btn btn-primary" id="bg-play" aria-pressed="false">Pokrenite</button>
          <div class="control grow"><label class="control-label" for="bg-frame">Kadar <output id="bg-frame-label">1 / 24</output></label><input id="bg-frame" type="range" min="1" max="24" value="1"><div class="range-ticks"><span>Početak</span><span>Kraj</span></div></div>
          <div class="control grow"><label class="control-label" for="bg-rank">Zadržani rang <output id="bg-rank-label">k = 1</output></label><input id="bg-rank" type="range" min="1" max="24" value="1"><div class="range-ticks"><span>1</span><span>24</span></div></div>
        </div>
        <div class="spectrum-wrap" style="border-top:1px solid var(--line)"><div class="spectrum-head"><strong>Singularne vrijednosti matrice videa</strong><span id="bg-spectrum-label">1 od 24</span></div><canvas id="bg-spectrum" class="spectrum-canvas" role="img" aria-label="Singularne vrijednosti matrice svih kadrova videa"></canvas><p class="caption">Visina stupca prikazuje log(1 + σᵢ). Prva komponenta pretežno opisuje nepomičnu prostoriju.</p></div>
      </section>
      <div class="stats">
        <div class="stat"><strong>2.560 × 24</strong><span>Matrica: pikseli × kadrovi</span></div>
        <div class="stat accent"><strong id="bg-energy">—</strong><span>Udio zadržane energije matrice videa</span></div>
        <div class="stat"><strong id="bg-residual-rms">—</strong><span>Korijen srednje kvadratne razlike u kadru</span></div>
      </div>
      <div class="panel" style="padding:20px 22px">
        <h3 class="section-title">Kako video postaje matrica?</h3>
        <div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:14px">
          <div style="text-align:center"><canvas id="bg-tiny-frame" width="64" height="40" style="width:128px;height:80px;image-rendering:pixelated;border-radius:5px" role="img" aria-label="Jedan videokadar dimenzija 64 puta 40"></canvas><p class="caption">64 × 40 piksela</p></div>
          <span class="muted" aria-hidden="true">→</span>
          <div class="formula" style="margin:0;font-size:1.05rem">a<sub>t</sub> ∈ ℝ<sup>2560</sup><span class="formula-note">Jedan kadar = jedan stupac</span></div>
          <span class="muted" aria-hidden="true">→</span>
          <div style="text-align:center"><canvas id="bg-video-matrix" style="width:120px;height:90px;image-rendering:pixelated;border-radius:5px" role="img" aria-label="Sažeti prikaz 24 stupca matrice videa"></canvas><p class="caption">A = [a₁, a₂, …, a₂₄]</p></div>
        </div>
      </div>
      ${UI.steps([
        {title:'Pretvorite kadrove u stupce', visual:'24 kadra → A ∈ ℝ²⁵⁶⁰ˣ²⁴', text:'Svaki kadar pretvorite u vektor piksela. Kamera je statična, pa se pozadina ponavlja kroz stupce.'},
        {title:'Izdvojite zajednički obrazac', visual:'Aₖ = UₖΣₖVₖᵀ', text:'Aproksimacija maloga ranga zadržava strukturu koja se ponavlja. Pri k = 1 dominantna je pozadina.'},
        {title:'Prikažite razliku', visual:'R = A − Aₖ', text:'Pikseli osobe mijenjaju položaj. U apsolutnoj razlici ostaju vidljivi kao svijetlo područje.'}
      ])}
      ${UI.insight('<strong>Istražite:</strong> pokrenite video i povećavajte k. Kako se više gibanja uklapa u aproksimaciju, ostatak slabi. Pri k = 24 dobivate sve izvorne kadrove.')}
      <p class="caption">Sintetički video: nepomična prostorija i osoba u prolazu. Prikazane su stvarne rekonstrukcije iz SVD-a svih 24 kadra. Svjetlina razlike koristi stalni raspon 0–180.</p>
    `;
    const $ = sel => host.querySelector(sel);
    const video = makeVideo(), decomposition = M.svd(video.matrix);
    const rank = $('#bg-rank'), frame = $('#bg-frame'), play = $('#bg-play');
    const reduced = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const totalEnergy = decomposition.s.reduce((s,v)=>s+v*v,0);
    let approximation, playing = false, animation = 0, lastTime = 0, disposed = false;
    function updateFrame() {
      const t = Number(frame.value) - 1;
      const low = Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>approximation[y*W+x][t]));
      const residual = video.frames[t].map((row,y)=>row.map((v,x)=>Math.abs(v-low[y][x])));
      UI.gray($('#bg-original'),video.frames[t]); UI.gray($('#bg-lowrank'),low); UI.gray($('#bg-residual'),residual,{max:180});
      UI.gray($('#bg-tiny-frame'),video.frames[t]);
      $('#bg-frame-label').textContent = `${t+1} / 24`;
      $('#bg-frame-badge').textContent = `Kadar ${t+1}`;
      $('#bg-residual-rms').textContent = UI.fmt(Math.sqrt(residual.flat().reduce((s,v)=>s+v*v,0)/(W*H)),2);
    }
    function updateRank() {
      const k = Number(rank.value);
      approximation = M.reconstruct(decomposition,k);
      UI.spectrum($('#bg-spectrum'),decomposition.s,k,true);
      $('#bg-rank-label').textContent = `k = ${k}`;
      $('#bg-rank-badge').textContent = `A · rang ${k}`;
      $('#bg-spectrum-label').textContent = `${k} od 24`;
      $('#bg-energy').textContent = `${UI.fmt(100*decomposition.s.slice(0,k).reduce((s,v)=>s+v*v,0)/totalEnergy,2)} %`;
      updateFrame();
    }
    function pause() {
      playing=false; play.textContent='Pokrenite'; play.setAttribute('aria-pressed','false');
      if(animation) global.cancelAnimationFrame(animation);
      animation=0;
    }
    function tick(time) {
      if(disposed || !playing)return;
      // A cached hidden chapter and a background browser tab must not animate.
      if(document.hidden || host.closest('[hidden]')) {lastTime=time; animation=global.requestAnimationFrame(tick);return;}
      if(time-lastTime>=180) {frame.value=String(Number(frame.value)%FRAMES+1);updateFrame();lastTime=time;}
      animation=global.requestAnimationFrame(tick);
    }
    play.addEventListener('click',()=>{
      if(playing){pause();return;}
      playing=true;play.textContent='Pauzirajte';play.setAttribute('aria-pressed','true');lastTime=0;animation=global.requestAnimationFrame(tick);
    });
    frame.addEventListener('input',()=>{pause();updateFrame();});
    rank.addEventListener('input',updateRank);
    const preferenceChange=()=>{if(reduced&&reduced.matches)pause();};
    if(reduced&&reduced.addEventListener)reduced.addEventListener('change',preferenceChange);
    // Start paused, including when the visitor prefers reduced motion.
    const compressedMatrix=Array.from({length:80},(_,i)=>video.matrix[Math.min(W*H-1,Math.floor(i*(W*H)/80))]);
    UI.gray($('#bg-video-matrix'),compressedMatrix);
    updateRank();
    return ()=>{disposed=true;pause();if(reduced&&reduced.removeEventListener)reduced.removeEventListener('change',preferenceChange);};
  }

  global.SVDModules = global.SVDModules || {};
  global.SVDModules.signal = {mount:mountSignal};
  global.SVDModules.background = {mount:mountBackground};
  global.SVDSignalDemos = {makeSignal,diagonalAverage,makeVideo};
})(typeof window !== 'undefined' ? window : globalThis);
