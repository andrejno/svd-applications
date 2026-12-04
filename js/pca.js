(function () {
  'use strict';
  window.SVDModules = window.SVDModules || {};

  window.SVDModules.pca = {
    mount(host) {
      host.innerHTML = `
        <style>
          .pca-demo { --pca-blue:#4361ee; --pca-mint:#16a085; --pca-amber:#e8a73d; --pca-ink:#18233d; }
          .pca-demo .pca-toolbar { display:flex; flex-wrap:wrap; align-items:end; gap:1rem; margin-bottom:1.2rem; }
          .pca-demo .pca-toolbar .control { flex:1 1 200px; }
          .pca-demo .pca-toolbar label { display:block; font-size:.875rem; font-weight:650; margin-bottom:.45rem; }
          .pca-demo select { width:100%; min-height:44px; padding:.65rem .85rem; border:1px solid #dfe4ed; border-radius:9px; color:var(--pca-ink); background:#fff; font:inherit; }
          .pca-demo .pca-check { display:flex; gap:.65rem; align-items:center; min-height:44px; font-size:.9rem; cursor:pointer; }
          .pca-demo .pca-check input { width:18px; height:18px; accent-color:var(--pca-blue); }
          .pca-demo .pca-workspace { display:grid; grid-template-columns:minmax(0,1.22fr) minmax(0,1fr); gap:1.2rem; }
          .pca-demo .pca-plot { width:100%; height:auto; display:block; touch-action:none; cursor:grab; border-radius:12px; background:#fbfcff; }
          .pca-demo .pca-plot:active { cursor:grabbing; }
          .pca-demo .pca-scores { display:block; width:100%; height:auto; }
          .pca-demo .pca-legend { display:flex; flex-wrap:wrap; gap:.6rem 1rem; margin:.8rem 0 0; font-size:.8rem; color:#5f6b80; }
          .pca-demo .pca-legend span { display:flex; align-items:center; gap:.4rem; }
          .pca-demo .pca-dot { display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--pca-blue); }
          .pca-demo .pca-line { display:inline-block; width:18px; height:3px; border-radius:3px; background:var(--pca-mint); }
          .pca-demo .pca-line.chosen { background:var(--pca-amber); }
          .pca-demo .pca-axis-controls { border-top:1px solid #e8ecf3; margin-top:1.2rem; padding-top:1rem; }
          .pca-demo .pca-axis-controls label { display:flex; justify-content:space-between; gap:1rem; font-size:.9rem; font-weight:650; }
          .pca-demo input[type=range] { width:100%; margin:.9rem 0 .65rem; accent-color:var(--pca-blue); }
          .pca-demo .pca-axis-footer { display:flex; justify-content:space-between; align-items:center; gap:.7rem; }
          .pca-demo .pca-axis-footer .muted { font-size:.8rem; }
          .pca-demo .pca-variance { display:grid; gap:1rem; margin:1.1rem 0; }
          .pca-demo .pca-bar-label { display:flex; justify-content:space-between; gap:.5rem; font-size:.875rem; margin-bottom:.4rem; }
          .pca-demo .pca-bar { height:9px; border-radius:12px; overflow:hidden; background:#e9edf5; }
          .pca-demo .pca-bar > span { display:block; height:100%; border-radius:12px; background:var(--pca-amber); transition:width .12s; }
          .pca-demo .pca-bar.optimal > span { background:var(--pca-mint); }
          .pca-demo .pca-splitbar { display:flex; height:15px; border-radius:6px; overflow:hidden; margin:.8rem 0; background:#edf0f5; }
          .pca-demo .pca-splitbar span { display:block; background:var(--pca-mint); transition:width .12s; }
          .pca-demo .pca-splitbar span+span { background:#baded6; }
          .pca-demo .pca-mini-labels { display:flex; justify-content:space-between; gap:.8rem; font-size:.8rem; color:#526078; }
          .pca-demo .pca-mathbox { background:#f6f8fc; border-radius:12px; padding:1rem; margin-top:1rem; }
          .pca-demo .pca-mathbox p { margin:.35rem 0; font-size:.875rem; }
          .pca-demo .pca-loading { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; color:var(--pca-ink); font-size:.85rem; line-height:1.7; }
          .pca-demo .pca-insight { margin:1.2rem 0; }
          .pca-demo .pca-method { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; margin-top:1.3rem; }
          .pca-demo .pca-method .step { border:1px solid #e3e8f0; border-radius:14px; padding:1rem; background:#fff; }
          .pca-demo .pca-method h3 { font-size:1rem; margin:.7rem 0 .45rem; }
          .pca-demo .pca-method p { font-size:.875rem; line-height:1.55; margin:0; color:#5c687d; }
          .pca-demo .pca-minivis { height:64px; display:flex; align-items:center; justify-content:center; background:#f6f8fc; border-radius:9px; font-size:1.25rem; font-family:Georgia,serif; color:var(--pca-ink); }
          .pca-demo .pca-minivis .pc-blue { color:var(--pca-blue); } .pca-demo .pca-minivis .pc-mint { color:var(--pca-mint); }
          .pca-demo .pca-status { min-height:2.7em; line-height:1.5; margin:.7rem 0 0; font-size:.85rem; color:#5c687d; }
          .pca-demo .pca-tip { font-size:.85rem; line-height:1.5; margin:.7rem 0 0; color:#5c687d; }
          .pca-demo .pca-plot:focus-visible { outline:3px solid #4361ee; outline-offset:3px; }
          @media(max-width:850px) { .pca-demo .pca-workspace { grid-template-columns:1fr; } }
          @media(max-width:620px) { .pca-demo .pca-method { grid-template-columns:1fr; } .pca-demo .pca-toolbar { gap:.7rem; } .pca-demo .pca-axis-footer { align-items:start; } }
        </style>
        <div class="pca-demo">
          <div class="pca-toolbar controls">
            <div class="control"><label for="pca-preset">Skup podataka</label><select id="pca-preset"><option value="ellipse">Povezane varijable</option><option value="scales">Različite mjerne skale</option><option value="round">Kružni oblak</option><option value="outlier">Točka koja odstupa</option></select></div>
            <div class="control"><label class="pca-check" for="pca-standardize"><input type="checkbox" id="pca-standardize">Standardizirajte varijable</label></div>
            <button type="button" class="btn btn-small" id="pca-reset">Vratite točke</button>
          </div>
          <div class="pca-workspace demo-grid">
            <section class="panel">
              <div class="panel-header"><h3 id="pca-plot-title">Centrirani podaci</h3><span class="badge">34 točke · 2 varijable</span></div>
              <div class="panel-body">
                <canvas id="pca-scatter" class="pca-plot" width="640" height="500" role="img" tabindex="0" aria-label="Centrirani podaci s glavnim komponentama i okomitim projekcijama na odabrani smjer. Točke se mogu pomicati povlačenjem. Tipkom Tab odaberite graf, lijevom i desnom strelicom točku, a tipkama W, A, S i D pomičite točku."></canvas>
                <div class="pca-legend"><span><i class="pca-dot"></i>Podatak</span><span><i class="pca-line"></i>Prva glavna komponenta</span><span><i class="pca-line chosen"></i>Odabrani smjer</span></div>
                <p class="pca-tip">Povucite točku i promatrajte kako se glavne komponente prilagođavaju oblaku.</p>
                <div class="pca-axis-controls">
                  <label for="pca-angle">Kut odabranog smjera <output id="pca-angle-value">0°</output></label>
                  <input id="pca-angle" type="range" min="-90" max="90" value="30" step="1" aria-label="Kut smjera projekcije u stupnjevima">
                  <div class="pca-axis-footer"><span class="muted">−90° do 90°</span><button type="button" class="btn btn-primary btn-small" id="pca-optimal">Postavite na PC1</button></div>
                </div>
              </div>
            </section>
            <section class="panel">
              <div class="panel-header"><h3>Iz dviju dimenzija u jednu</h3><span class="badge">projekcija</span></div>
              <div class="panel-body">
                <canvas id="pca-scores" class="pca-scores" width="580" height="176" role="img" aria-label="Jednodimenzionalne koordinate točaka nakon projekcije na odabrani smjer."></canvas>
                <div class="pca-variance">
                  <div><div class="pca-bar-label"><span>Zadržana varijanca · odabrani smjer</span><strong id="pca-chosen-share">0 %</strong></div><div class="pca-bar"><span id="pca-chosen-bar"></span></div></div>
                  <div><div class="pca-bar-label"><span>Najviše moguće · PC1</span><strong id="pca-best-share">0 %</strong></div><div class="pca-bar optimal"><span id="pca-best-bar"></span></div></div>
                </div>
                <div class="pca-mathbox">
                  <p><strong>Koliko varijance nosi svaka komponenta?</strong></p>
                  <div class="pca-splitbar"><span id="pca-pc1-bar"></span><span id="pca-pc2-bar"></span></div>
                  <div class="pca-mini-labels"><span id="pca-pc1-label"></span><span id="pca-pc2-label"></span></div>
                  <p class="pca-loading" id="pca-loading"></p>
                  <p class="muted">λ<sub>j</sub> = σ<sub>j</sub>² / (n − 1)</p>
                </div>
                <p class="pca-status" id="pca-status" aria-live="polite"></p>
              </div>
            </section>
          </div>
          <div class="insight pca-insight" id="pca-insight"></div>
          <div class="pca-method method-grid">
            <article class="step"><div class="pca-minivis">X<sub>c</sub> = X − <span class="pc-blue">&nbsp;sredine</span></div><h3>1. Centrirajte podatke</h3><p>Redci su opažanja, stupci varijable. Od svake varijable oduzmite njezinu sredinu. Oblak se pomiče u ishodište.</p></article>
            <article class="step"><div class="pca-minivis">X<sub>c</sub> = UΣ<span class="pc-mint">Vᵀ</span></div><h3>2. Pronađite glavne smjerove</h3><p>Stupci matrice V daju glavne smjerove. Prvi prati najveću raspršenost, a sljedeći su mu okomiti.</p></article>
            <article class="step"><div class="pca-minivis">Z = X<sub>c</sub>V = <span class="pc-blue">UΣ</span></div><h3>3. Zadržite prve komponente</h3><p>Projekcijom dobijete nove koordinate. Prvih k komponenti čuva najveći mogući udio varijance među potprostorima dimenzije k.</p></article>
          </div>
          <p class="pca-tip">Primjena: sažimanje velikog broja varijabli, prikaz podataka i priprema obilježja za modele. Ovdje istražujemo sintetičke podatke.</p>
        </div>`;

      const $ = sel => host.querySelector(sel);
      const M = window.SVDMath;
      const plot = $('#pca-scatter'), ctx = plot.getContext('2d');
      const scoreCanvas = $('#pca-scores'), scoreCtx = scoreCanvas.getContext('2d');
      const state = { points: [], preset: 'ellipse', standardize: false, angle: 0, followPC: true, drag: -1, dragFrame: null, selected: 0, derived: null, display: null };
      const fmt = (x, digits = 1) => new Intl.NumberFormat('hr-HR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Math.abs(x) < 1e-10 ? 0 : x);
      const pct = x => `${fmt(100 * x)} %`;
      const color = { blue: '#4361ee', mint: '#16a085', amber: '#d9951f', ink: '#18233d', gray: '#8f9ab0', light: '#e7ecf4' };

      function createData(preset) {
        const rng = M.seededRandom(preset === 'round' ? 77 : 413);
        const points = [];
        for (let i = 0; i < 34; i++) {
          const a = M.normal(rng), b = M.normal(rng);
          if (preset === 'round') {
            const theta = 2 * Math.PI * i / 34;
            const radius = 1.15 + .7 * (i % 3) / 2;
            points.push([radius * Math.cos(theta), radius * Math.sin(theta)]);
          } else if (preset === 'scales') points.push([3.2 * a + 8, .48 * a + .48 * b + 3]);
          else points.push([1.5 * a + .25 * b + 5, .95 * a - .4 * b + 3]);
        }
        if (preset === 'outlier') points[33] = [-1.5, 10.5];
        state.points = points;
        state.selected = preset === 'outlier' ? 33 : 0;
        state.followPC = true;
      }

      function derive() {
        const n = state.points.length;
        const mean = [0, 0];
        state.points.forEach(p => { mean[0] += p[0] / n; mean[1] += p[1] / n; });
        const centered = state.points.map(p => [p[0] - mean[0], p[1] - mean[1]]);
        const sd = [0, 0];
        centered.forEach(p => { sd[0] += p[0] ** 2 / (n - 1); sd[1] += p[1] ** 2 / (n - 1); });
        sd[0] = Math.sqrt(sd[0]) || 1; sd[1] = Math.sqrt(sd[1]) || 1;
        const scales = state.standardize ? sd : [1, 1];
        const X = centered.map(p => [p[0] / scales[0], p[1] / scales[1]]);
        const decomposition = M.svd(X);
        const pc1 = decomposition.V.map(row => row[0]);
        if (pc1[0] < 0) { pc1[0] *= -1; pc1[1] *= -1; }
        const pc2 = [-pc1[1], pc1[0]];
        const optimalAngle = Math.atan2(pc1[1], pc1[0]) * 180 / Math.PI;
        if (state.followPC) state.angle = optimalAngle;
        const theta = state.angle * Math.PI / 180;
        const direction = [Math.cos(theta), Math.sin(theta)];
        const scores = X.map(p => M.dot(p, direction));
        const total = decomposition.s.reduce((s, v) => s + v * v, 0);
        const scoreEnergy = scores.reduce((s, a) => s + a * a, 0);
        const best = total > 1e-15 ? decomposition.s[0] ** 2 / total : 0;
        const share = total > 1e-15 ? Math.min(best, Math.max(0, scoreEnergy / total)) : 0;
        state.derived = { n, mean, sd, scales, X, decomposition, pc1, pc2, direction, scores, best, share, optimalAngle };
      }

      function line(c, x1, y1, x2, y2, stroke, width = 1, dash = []) {
        c.beginPath(); c.setLineDash(dash); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); c.setLineDash([]);
      }

      function dot(c, x, y, radius, fill, stroke) {
        c.beginPath(); c.arc(x, y, radius, 0, 2 * Math.PI); c.fillStyle = fill; c.fill();
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
      }

      function drawScatter() {
        const d = state.derived, W = plot.width, H = plot.height;
        const margin = 52, cx = W / 2, cy = H / 2;
        const extent = state.dragFrame ? state.dragFrame.display.extent : Math.max(2.5, ...d.X.flat().map(Math.abs)) * 1.18;
        const unit = Math.min((W - 2 * margin) / 2, (H - 2 * margin) / 2) / extent;
        const xy = p => [cx + p[0] * unit, cy - p[1] * unit];
        state.display = { extent, unit, cx, cy, xy };
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#fbfcff'; ctx.fillRect(0, 0, W, H);
        ctx.font = '14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const step = extent > 8 ? 4 : extent > 4 ? 2 : 1;
        for (let v = -Math.floor(extent / step) * step; v <= extent; v += step) {
          const x = cx + v * unit, y = cy - v * unit;
          line(ctx, x, margin / 2, x, H - margin / 2, v === 0 ? '#bfc8d7' : '#e8edf5');
          line(ctx, margin / 2, y, W - margin / 2, y, v === 0 ? '#bfc8d7' : '#e8edf5');
          if (v !== 0) {
            ctx.fillStyle = '#7b879a'; ctx.fillText(String(v), x, cy + 18); ctx.fillText(String(v), cx - 17, y);
          }
        }
        const axisLength = extent * 1.04;
        function axis(vector, stroke, width, dash) {
          const a = xy(vector.map(v => -v * axisLength)), b = xy(vector.map(v => v * axisLength));
          line(ctx, a[0], a[1], b[0], b[1], stroke, width, dash);
          return b;
        }
        const end2 = axis(d.pc2, '#c6d0df', 1.5, [6, 6]);
        const end1 = axis(d.pc1, color.mint, 3, state.followPC ? [] : [8, 5]);
        if (!state.followPC) axis(d.direction, color.amber, 2.5, []);
        d.X.forEach((p, i) => {
          const q = d.direction.map(v => v * d.scores[i]);
          const a = xy(p), b = xy(q);
          line(ctx, a[0], a[1], b[0], b[1], '#d2dbea', 1);
          dot(ctx, b[0], b[1], 3.2, state.followPC ? '#9ed3c6' : '#eac16e');
        });
        d.X.forEach((p, i) => {
          const [x, y] = xy(p);
          const special = state.preset === 'outlier' && i === 33;
          if (i === state.selected && (state.drag >= 0 || document.activeElement === plot)) dot(ctx, x, y, 11, '#e1e6ff');
          dot(ctx, x, y, special ? 7 : 5.4, special ? color.amber : color.blue, '#fff');
        });
        ctx.fillStyle = color.mint; ctx.font = '700 15px system-ui, sans-serif'; ctx.fillText('PC1', end1[0], Math.max(18, end1[1] - 14));
        ctx.fillStyle = '#7b879a'; ctx.font = '14px system-ui, sans-serif'; ctx.fillText('PC2', end2[0], Math.max(18, end2[1] - 14));
        ctx.fillStyle = color.ink; ctx.textAlign = 'right'; ctx.fillText(state.standardize ? 'z₁' : 'x₁ − x̄₁', W - 14, cy - 14);
        ctx.textAlign = 'left'; ctx.fillText(state.standardize ? 'z₂' : 'x₂ − x̄₂', cx + 12, 16);
      }

      function drawScores() {
        const d = state.derived, c = scoreCtx, W = scoreCanvas.width, H = scoreCanvas.height;
        const max = Math.max(2.5, ...d.scores.map(Math.abs)) * 1.12;
        const left = 32, right = W - 32, mid = W / 2, cy = 78;
        const scale = (right - left) / (2 * max);
        c.clearRect(0, 0, W, H);
        c.font = '14px system-ui, sans-serif'; c.fillStyle = '#667389'; c.textAlign = 'left';
        c.fillText('Jedna koordinata za svaku točku', left, 24);
        line(c, left, cy, right, cy, '#bac6d8', 1.5);
        [-1, 0, 1].forEach(t => {
          const x = mid + t * max * scale * .8;
          line(c, x, cy - 5, x, cy + 5, '#a7b3c5', 1);
          c.fillStyle = '#6d7a90'; c.textAlign = 'center'; c.fillText(fmt(t * max * .8, 1), x, cy + 24);
        });
        // Stack nearby markers vertically, preserving each exact horizontal score.
        const levels = [];
        d.scores.map((value, i) => ({ value, i })).sort((a, b) => a.value - b.value).forEach(({ value, i }) => {
          const x = mid + value * scale;
          let level = 0;
          while (levels[level] !== undefined && x - levels[level] < 12) level++;
          levels[level] = x;
          const y = cy - 10 - level * 10;
          dot(c, x, Math.max(39, y), 4.5, state.preset === 'outlier' && i === 33 ? color.amber : color.blue, '#fff');
        });
        c.fillStyle = color.ink; c.textAlign = 'center'; c.font = '15px system-ui, sans-serif';
        c.fillText(state.followPC ? 'zᵢ = xᵢ · v₁' : 'zᵢ = xᵢ · odabrani smjer', mid, H - 19);
      }

      function updateText() {
        const d = state.derived;
        $('#pca-plot-title').textContent = state.standardize ? 'Standardizirani podaci' : 'Centrirani podaci';
        $('#pca-angle').value = String(Math.round(state.angle));
        $('#pca-angle-value').textContent = `${fmt(state.angle, 1)}°`;
        $('#pca-chosen-share').textContent = pct(d.share);
        $('#pca-best-share').textContent = pct(d.best);
        $('#pca-chosen-bar').style.width = `${100 * d.share}%`;
        $('#pca-best-bar').style.width = `${100 * d.best}%`;
        $('#pca-pc1-bar').style.width = `${100 * d.best}%`;
        $('#pca-pc2-bar').style.width = `${100 * (1 - d.best)}%`;
        $('#pca-pc1-label').textContent = `PC1 · ${pct(d.best)}`;
        $('#pca-pc2-label').textContent = `PC2 · ${pct(1 - d.best)}`;
        $('#pca-loading').textContent = `v₁ = (${fmt(d.pc1[0], 2)}, ${fmt(d.pc1[1], 2)})`;
        $('#pca-optimal').textContent = state.followPC ? 'PC1 je odabran' : 'Postavite na PC1';
        const loss = Math.max(0, d.best - d.share);
        $('#pca-status').textContent = state.followPC || loss < .0005
          ? `Projekcija na PC1 čuva ${pct(d.best)} ukupne varijance. Preostala varijanca iznosi ${pct(1 - d.best)}.`
          : `Zakrenite smjer prema PC1. Zadržani udio varijance može porasti za ${fmt(100 * loss)} postotnih bodova.`;
        let insight;
        if (state.standardize) insight = `<strong>Svaka varijabla ima standardnu devijaciju 1.</strong> Nakon centriranja dijelimo stupce njihovim standardnim devijacijama. Time varijable različitih mjernih jedinica dobivaju usporedivu skalu.`;
        else if (state.preset === 'scales') insight = `<strong>Mjerna skala mijenja PCA.</strong> Prva varijabla ovdje ima veću raspršenost i jače usmjerava PC1. Uključite standardizaciju i usporedite smjer.`;
        else if (state.preset === 'outlier') insight = `<strong>Jedna udaljena točka može zakrenuti PC1.</strong> Povucite zlatnu točku prema oblaku i pratite promjenu smjera i zadržane varijance.`;
        else if (state.preset === 'round') insight = `<strong>Gotovo kružan oblak ima sličnu varijancu u svim smjerovima.</strong> Tada prva komponenta sažima približno polovinu varijance, a male promjene mogu osjetno zakrenuti njezin smjer.`;
        else insight = `<strong>PCA bira smjer najveće varijance.</strong> Promijenite kut projekcije. Na PC1 točke se najviše raspršuju duž osi, a zbroj kvadrata udaljenosti do osi je najmanji.`;
        $('#pca-insight').innerHTML = insight;
      }

      function render() { derive(); drawScatter(); drawScores(); updateText(); }

      function pointerPosition(event) {
        const rect = plot.getBoundingClientRect();
        return [(event.clientX - rect.left) * plot.width / rect.width, (event.clientY - rect.top) * plot.height / rect.height];
      }
      plot.addEventListener('pointerdown', event => {
        const p = pointerPosition(event), d = state.display;
        let nearest = -1, distance = 25;
        state.derived.X.forEach((q, i) => {
          const pixel = d.xy(q), diff = Math.hypot(pixel[0] - p[0], pixel[1] - p[1]);
          if (diff < distance) { distance = diff; nearest = i; }
        });
        if (nearest >= 0) {
          event.preventDefault(); state.drag = nearest; state.selected = nearest;
          state.dragFrame = { display: { ...state.display }, mean: state.derived.mean.slice(), scales: state.derived.scales.slice() };
          plot.setPointerCapture(event.pointerId); plot.focus({ preventScroll: true }); drawScatter();
        }
      });
      plot.addEventListener('pointermove', event => {
        if (state.drag < 0) return;
        event.preventDefault();
        const p = pointerPosition(event), display = state.dragFrame.display, d = state.dragFrame;
        const x = Math.max(-display.extent, Math.min(display.extent, (p[0] - display.cx) / display.unit));
        const y = Math.max(-display.extent, Math.min(display.extent, (display.cy - p[1]) / display.unit));
        state.points[state.drag] = [x * d.scales[0] + d.mean[0], y * d.scales[1] + d.mean[1]];
        render();
      });
      function endDrag(event) {
        if (state.drag >= 0) {
          state.drag = -1; state.dragFrame = null;
          if (plot.hasPointerCapture(event.pointerId)) plot.releasePointerCapture(event.pointerId);
          drawScatter();
        }
      }
      plot.addEventListener('pointerup', endDrag); plot.addEventListener('pointercancel', endDrag);
      plot.addEventListener('keydown', event => {
        const key = event.key.toLowerCase();
        if (!['arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) return;
        event.preventDefault();
        if (key === 'arrowleft' || key === 'arrowright') {
          state.selected = (state.selected + state.points.length + (key === 'arrowright' ? 1 : -1)) % state.points.length;
          drawScatter();
        } else {
          const d = state.derived, step = state.display.extent * .04;
          const delta = { w: [0, 1], a: [-1, 0], s: [0, -1], d: [1, 0] }[key];
          state.points[state.selected][0] += delta[0] * step * d.scales[0];
          state.points[state.selected][1] += delta[1] * step * d.scales[1];
          render();
        }
      });
      plot.addEventListener('focus', drawScatter); plot.addEventListener('blur', drawScatter);
      $('#pca-preset').addEventListener('change', event => { state.preset = event.target.value; createData(state.preset); render(); });
      $('#pca-standardize').addEventListener('change', event => { state.standardize = event.target.checked; state.followPC = true; render(); });
      $('#pca-angle').addEventListener('input', event => { state.angle = Number(event.target.value); state.followPC = false; render(); });
      $('#pca-optimal').addEventListener('click', () => { state.followPC = true; render(); });
      $('#pca-reset').addEventListener('click', () => { createData(state.preset); render(); });
      createData('ellipse'); render();
    }
  };
})();
