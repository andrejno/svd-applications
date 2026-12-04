/* Class-specific affine SVD subspaces. No network, server or learned black box. */
(function (global) {
  'use strict';
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const fmt = (n, digits = 2) => n.toLocaleString('hr-HR', {minimumFractionDigits: digits, maximumFractionDigits: digits});

  function normalize(pixels, width, height) {
    let x0 = width, x1 = -1, y0 = height, y1 = -1, count = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixels[y * width + x] > 0.08) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y); count++;
        }
      }
    }
    if (count < 2) return Array(64).fill(0);
    x1++; y1++;
    const scale = Math.min(8 / (y1 - y0), 7 / (x1 - x0));
    const dx = (8 - (x1 - x0) * scale) / 2;
    const dy = (8 - (y1 - y0) * scale) / 2;
    const result = Array(64).fill(0);
    for (let oy = 0; oy < 8; oy++) {
      for (let ox = 0; ox < 8; ox++) {
        const sy0 = Math.max(y0, (oy - dy) / scale + y0);
        const sy1 = Math.min(y1, (oy + 1 - dy) / scale + y0);
        const sx0 = Math.max(x0, (ox - dx) / scale + x0);
        const sx1 = Math.min(x1, (ox + 1 - dx) / scale + x0);
        if (sy1 <= sy0 || sx1 <= sx0) continue;
        let acc = 0;
        for (let iy = Math.floor(sy0); iy < Math.ceil(sy1); iy++) {
          const yy = Math.max(0, Math.min(sy1, iy + 1) - Math.max(sy0, iy));
          for (let ix = Math.floor(sx0); ix < Math.ceil(sx1); ix++) {
            const xx = Math.max(0, Math.min(sx1, ix + 1) - Math.max(sx0, ix));
            acc += pixels[iy * width + ix] * yy * xx;
          }
        }
        result[oy * 8 + ox] = acc * scale * scale;
      }
    }
    return result;
  }

  function classify(vector, rank) {
    const results = global.SVDDigitData.models.map((model, digit) => {
      const centered = vector.map((value, i) => value - model.mean[i]);
      const projection = model.mean.slice();
      const coefficients = model.basis.slice(0, rank).map(b => dot(centered, b));
      coefficients.forEach((value, j) => {
        for (let i = 0; i < 64; i++) projection[i] += value * model.basis[j][i];
      });
      const residual = Math.sqrt(vector.reduce((s, value, i) => s + (value - projection[i]) ** 2, 0));
      return {digit, residual, projection, coefficients};
    });
    const order = results.slice().sort((a, b) => a.residual - b.residual);
    return {results, order, prediction: order[0].digit};
  }

  function paintImage(canvas, pixels, signed = false) {
    const ctx = canvas.getContext('2d');
    const cell = canvas.width / 8;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const max = signed ? Math.max(...pixels.map(Math.abs), 0.001) : 1;
    pixels.forEach((value, i) => {
      if (signed) {
        const a = Math.min(1, Math.abs(value) / max);
        ctx.fillStyle = value >= 0 ? `rgba(111,82,211,${a})` : `rgba(22,146,137,${a})`;
      } else {
        const v = Math.max(0, Math.min(1, value));
        ctx.fillStyle = `rgb(${Math.round(250 - 149 * v)},${Math.round(249 - 178 * v)},${Math.round(255 - 74 * v)})`;
      }
      ctx.fillRect((i % 8) * cell, Math.floor(i / 8) * cell, cell, cell);
    });
    ctx.strokeStyle = '#ffffff52'; ctx.lineWidth = 0.75;
    for (let i = 1; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(canvas.width, i * cell); ctx.stroke();
    }
  }

  function mount(host) {
    const data = global.SVDDigitData;
    host.innerHTML = `
      <style>
        .digits-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:22px;align-items:start}
        .digits-pad-area{position:relative;width:min(100%,280px);margin:0 auto 16px;aspect-ratio:1;border:1px solid #dfe1e9;border-radius:14px;background:#fcfcfe;overflow:hidden}
        .digits-pad-area:focus-within{outline:3px solid #b9a8f4;outline-offset:3px}
        .digits-pad{display:block;width:100%;height:auto;touch-action:none;cursor:crosshair;background-image:linear-gradient(#e9e9f150 1px,transparent 1px),linear-gradient(90deg,#e9e9f150 1px,transparent 1px);background-size:35px 35px}
        .digits-pad-hint{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none;color:#767489;font-size:14px;line-height:1.6}
        .digits-pad-hint strong{font-size:58px;font-weight:400;color:#d0c8e3;letter-spacing:8px;margin-bottom:12px}
        .digits-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0 18px}
        .digits-examples{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:10px 0}
        .digits-example{min-width:0;min-height:38px;padding:8px 0;border:1px solid #e1dfeb;border-radius:7px;background:white;color:#352f51;font-size:16px;cursor:pointer}
        .digits-example:hover,.digits-example:focus-visible{background:#efebfc;border-color:#9381ca}
        .digits-result-top{display:flex;align-items:center;gap:24px;padding-bottom:18px;border-bottom:1px solid #eeeaf5;margin-bottom:18px}
        .digits-big-result{font-size:84px;font-weight:650;line-height:1;color:#6b50b8;width:82px;flex-shrink:0;text-align:center;font-variant-numeric:tabular-nums}
        .digits-result-copy{min-width:0}.digits-result-copy p{margin:4px 0;font-size:14px;line-height:1.6;overflow-wrap:anywhere}
        .digits-result-copy strong{font-size:18px}
        .digits-residuals{display:grid;gap:5px}
        .digits-residual-row{display:grid;grid-template-columns:20px 1fr 48px;align-items:center;gap:10px;width:100%;border:1px solid transparent;border-radius:6px;padding:5px 7px;background:transparent;cursor:pointer;color:#635d73;font:inherit;font-size:14px;text-align:left}
        .digits-residual-row[aria-pressed=true]{background:#f3f0fc;border-color:#ded5f5}
        .digits-residual-row.winner{font-weight:700;color:#5f42ab}
        .digits-residual-track{height:9px;background:#f0eef5;border-radius:4px;overflow:hidden}
        .digits-residual-fill{height:100%;background:#c9c2da;border-radius:4px;transition:width .15s}
        .digits-residual-row.winner .digits-residual-fill{background:#7854ca}
        .digits-residual-value{text-align:right;font-variant-numeric:tabular-nums}
        .digits-process{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:22px}
        .digits-process-item{padding:18px 12px;border:1px solid #e9e5f1;border-radius:12px;text-align:center;background:#fff}
        .digits-process-item canvas{width:112px;max-width:100%;height:auto;border-radius:5px;margin:10px auto;display:block}
        .digits-process-item strong{display:block;font-size:14px;color:#40374f}
        .digits-process-item small{display:block;font-size:13px;line-height:1.5;color:#777080}
        .digits-basis-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:12px}
        .digits-basis-row canvas{width:72px;height:72px;border:1px solid #e9e5f1;border-radius:6px;background:#faf9fd}
        .digits-math{font-family:Georgia,'Times New Roman',serif;font-size:20px;text-align:center;overflow-x:auto;white-space:nowrap;margin:20px 0;padding:18px;background:#f6f3fc;border-radius:10px}
        .digits-caption{font-size:14px;color:#716b7d;line-height:1.6}
        .digits-method{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
        .digits-method h3{font-size:16px;margin:0 0 6px}.digits-method p{font-size:14px;line-height:1.65;margin:0;color:#70697c}
        .digits-method article{border-top:2px solid #d4c7f1;padding-top:14px}
        .digits-validation{font-size:13px!important;line-height:1.6;color:#777080;margin:14px 0 0}
        @media(max-width:1100px){.digits-workspace{grid-template-columns:1fr}.digits-process{gap:8px}.digits-method{grid-template-columns:1fr}.digits-pad-area{width:280px;max-width:100%}}
        @media(max-width:560px){.digits-workspace{gap:16px}.digits-result-top{gap:14px}.digits-big-result{font-size:68px;width:62px}.digits-result-copy strong{font-size:16px}.digits-process{grid-template-columns:1fr;gap:12px}.digits-process-item{display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:16px;align-items:center;text-align:left;padding:14px}.digits-process-item canvas{grid-column:1;grid-row:1/3;width:96px;margin:0}.digits-process-item strong{grid-column:2;grid-row:1;align-self:end;margin-bottom:7px}.digits-process-item small{grid-column:2;grid-row:2;align-self:start}.digits-math{font-size:18px}.digits-basis-row canvas{width:64px;height:64px}}
      </style>
      <div class="controls">
        <div class="control" style="width:100%">
          <label for="digit-rank">Dimenzija potprostora za svaku znamenku <strong id="digit-rank-label">k = ${data.defaultRank}</strong></label>
          <input id="digit-rank" type="range" min="1" max="${data.maxRank}" value="${data.defaultRank}" aria-describedby="digit-rank-hint">
          <p id="digit-rank-hint" class="digits-caption">Veći k dopušta više načina pisanja svake znamenke. Istražite kada se odluka mijenja.</p>
        </div>
      </div>
      <div class="digits-workspace">
        <section class="panel">
          <div class="panel-header"><h3>Napišite znamenku</h3><span class="badge">0–9</span></div>
          <div class="panel-body">
            <div class="digits-pad-area">
              <canvas id="digit-pad" class="digits-pad" width="280" height="280" role="img" aria-label="Podloga za crtanje jedne znamenke mišem ili prstom. Za rad tipkovnicom odaberite primjer znamenke ispod podloge."></canvas>
              <div id="digit-hint" class="digits-pad-hint"><strong>0 1 2</strong>Napišite jednu veliku znamenku<br>mišem ili prstom.</div>
            </div>
            <div class="digits-actions"><button id="digit-clear" class="btn" type="button">Očistite</button><button id="digit-recognize" class="btn btn-primary" type="button">Prepoznajte</button></div>
            <label for="digit-pen" class="digits-caption">Debljina poteza</label>
            <input id="digit-pen" type="range" min="14" max="34" value="24" aria-label="Debljina poteza pri pisanju">
            <p class="digits-caption" style="margin-bottom:0">Ili isprobajte izdvojenu sliku iz skupa podataka:</p>
            <div class="digits-examples">${Array.from({length:10},(_,i)=>`<button class="digits-example" type="button" data-digit-example="${i}" aria-label="Učitajte primjer znamenke ${i}">${i}</button>`).join('')}</div>
            <p class="digits-caption" id="digit-example-status">Ponovnim odabirom znamenke mijenjate primjer.</p>
          </div>
        </section>
        <section class="panel">
          <div class="panel-header"><h3>Koji oblik najbolje odgovara?</h3></div>
          <div class="panel-body">
            <div class="digits-result-top" aria-live="polite" aria-atomic="true">
              <div id="digit-result" class="digits-big-result">?</div>
              <div class="digits-result-copy"><strong id="digit-result-title">Čekam vaš crtež</strong><p id="digit-result-description">Usporedit ćemo ga s deset<br>potprostora naučenih SVD-om.</p></div>
            </div>
            <p class="digits-caption" style="margin-top:0">Udaljenost od potprostora · manja vrijednost znači bolje podudaranje</p>
            <div id="digit-residuals" class="digits-residuals">${Array.from({length:10},(_,i)=>`<button type="button" class="digits-residual-row" data-digit-model="${i}" aria-pressed="false" aria-label="Prikažite projekciju na potprostor znamenke ${i}"><span>${i}</span><span class="digits-residual-track"><span class="digits-residual-fill" style="display:block;width:0%"></span></span><span class="digits-residual-value">—</span></button>`).join('')}</div>
            <p class="digits-validation" id="digit-validation"></p>
          </div>
        </section>
      </div>
      <div class="digits-process">
        <div class="digits-process-item"><strong>Ulaz: 8 × 8 piksela</strong><canvas id="digit-input-grid" width="160" height="160" role="img" aria-label="Normalizirani crtež u mreži 8 puta 8 piksela"></canvas><small>64 vrijednosti postaju vektor x.</small></div>
        <div class="digits-process-item"><strong id="digit-mean-title">Prosječna slika znamenke</strong><canvas id="digit-mean-grid" width="160" height="160" role="img" aria-label="Prosječna slika odabrane znamenke iz skupa za učenje"></canvas><small>Središte potprostora μ.</small></div>
        <div class="digits-process-item"><strong id="digit-projection-title">SVD rekonstrukcija</strong><canvas id="digit-projection-grid" width="160" height="160" role="img" aria-label="Projekcija crteža na odabrani potprostor"></canvas><small>Najbliža slika unutar potprostora.</small></div>
      </div>
      <div class="digits-math" aria-label="Rekonstruirani x jednak je mi plus U k U k transponirano puta x minus mi">x̂<sub>c</sub> = μ<sub>c</sub> + U<sub>c,k</sub>U<sub>c,k</sub><sup>T</sup>(x − μ<sub>c</sub>)</div>
      <details class="panel" style="padding:18px 22px">
        <summary style="cursor:pointer;font-weight:600">Pogledajte prve SVD obrasce odabrane znamenke</summary>
        <div class="digits-basis-row"><canvas id="digit-basis-0" width="96" height="96" role="img" aria-label="Prvi singularni vektor odabrane znamenke"></canvas><canvas id="digit-basis-1" width="96" height="96" role="img" aria-label="Drugi singularni vektor odabrane znamenke"></canvas><canvas id="digit-basis-2" width="96" height="96" role="img" aria-label="Treći singularni vektor odabrane znamenke"></canvas><p class="digits-caption" style="flex:1;min-width:180px">Svaki obrazac opisuje jednu promjenu oblika oko prosječne slike. Ljubičasta označuje pozitivan, a zelena negativan doprinos.</p></div>
      </details>
      <div class="digits-method">
        <article><h3>Pripremite slike</h3><p>Za svaku znamenku složite slike u stupce matrice i oduzmite prosječnu sliku. Svaki stupac ima 64 vrijednosti.</p></article>
        <article><h3>Naučite potprostore</h3><p>SVD izdvaja glavne obrasce pisanja. Prvih k lijevih singularnih vektora daje bazu za svaku znamenku.</p></article>
        <article><h3>Usporedite projekcije</h3><p>Novi crtež projicirajte na svih deset potprostora. Odaberite znamenku s najmanjom udaljenošću ‖x − x̂<sub>c</sub>‖₂.</p></article>
      </div>
      <p class="insight" style="margin-top:22px"><strong>Istražite:</strong> nacrtajte slične znamenke, primjerice 3 i 8. Mijenjajte k i usporedite dvije najmanje udaljenosti.</p>
      <p class="digits-validation">Izvor: <a href="https://doi.org/10.24432/C50P49" target="_blank" rel="noopener">Alpaydin i Kaynak, UCI (1998)</a>, CC BY 4.0. Učenje: ${data.trainingCount.toLocaleString('hr-HR')} slika. Provjera: ${data.testCount} izdvojenih slika. Slike za provjeru odvojene su prije učenja, uz stratificiranu podjelu i sjeme 42. Crteži se obrađuju u vašem pregledniku.</p>
    `;
    const $ = sel => host.querySelector(sel);
    const pad = $('#digit-pad');
    const ctx = pad.getContext('2d', {willReadFrequently: true});
    const rank = $('#digit-rank');
    const hint = $('#digit-hint');
    let drawing = false;
    let hasInk = false;
    let activeVector = null;
    let classification = null;
    let selected = 0;
    let sampleActive = false;
    const sampleCounters = Array(10).fill(0);
    const empty = Array(64).fill(0);

    function updateValidation() {
      const e = data.evaluation[Number(rank.value) - 1];
      $('#digit-validation').textContent = `Provjera pri k = ${e.rank}: ${e.correct}/${e.total} točno prepoznatih izdvojenih slika (${fmt(100 * e.correct / e.total, 1)} %).`;
      $('#digit-rank-label').textContent = `k = ${rank.value}`;
    }
    function updateProjection() {
      paintImage($('#digit-mean-grid'), data.models[selected].mean);
      paintImage($('#digit-projection-grid'), classification ? classification.results[selected].projection : empty);
      $('#digit-mean-title').textContent = `Prosječna slika: ${selected}`;
      $('#digit-projection-title').textContent = `Projekcija na potprostor: ${selected}`;
      for (let b = 0; b < 3; b++) paintImage($(`#digit-basis-${b}`), data.models[selected].basis[b], true);
      host.querySelectorAll('[data-digit-model]').forEach(row => row.setAttribute('aria-pressed', Number(row.dataset.digitModel) === selected ? 'true' : 'false'));
    }
    function renderResult(pickWinner = true) {
      if (!activeVector) return;
      classification = classify(activeVector, Number(rank.value));
      if (pickWinner) selected = classification.prediction;
      const best = classification.order[0], second = classification.order[1];
      $('#digit-result').textContent = String(best.digit);
      $('#digit-result-title').textContent = `Prepoznata znamenka: ${best.digit}`;
      $('#digit-result-description').innerHTML = `Najmanja udaljenost: ${fmt(best.residual)}.<br>Sljedeći kandidat: ${second.digit} (${fmt(second.residual)}).`;
      const max = Math.max(...classification.results.map(v => v.residual), 0.001);
      host.querySelectorAll('[data-digit-model]').forEach(row => {
        const result = classification.results[Number(row.dataset.digitModel)];
        row.classList.toggle('winner', result.digit === best.digit);
        row.querySelector('.digits-residual-fill').style.width = `${100 * result.residual / max}%`;
        row.querySelector('.digits-residual-value').textContent = fmt(result.residual);
        row.setAttribute('aria-label', `Znamenka ${result.digit}, udaljenost ${fmt(result.residual)}. Prikažite projekciju.`);
      });
      paintImage($('#digit-input-grid'), activeVector);
      updateProjection();
    }
    function recognize() {
      if (!hasInk) {
        $('#digit-result-title').textContent = 'Najprije napišite znamenku';
        $('#digit-result-description').textContent = 'Možete odabrati i primjer ispod podloge.';
        return;
      }
      if (!sampleActive) {
        const rgba = ctx.getImageData(0, 0, pad.width, pad.height).data;
        const pixels = Array.from({length: pad.width * pad.height}, (_, i) => rgba[i * 4 + 3] / 255);
        activeVector = normalize(pixels, pad.width, pad.height);
      }
      renderResult();
    }
    function clear() {
      drawing = false; hasInk = false; sampleActive = false; activeVector = null; classification = null;
      ctx.clearRect(0, 0, pad.width, pad.height);
      hint.style.display = 'grid';
      $('#digit-result').textContent = '?';
      $('#digit-result-title').textContent = 'Čekam vaš crtež';
      $('#digit-result-description').innerHTML = 'Usporedit ćemo ga s deset<br>potprostora naučenih SVD-om.';
      $('#digit-example-status').textContent = 'Ponovnim odabirom znamenke mijenjate primjer.';
      host.querySelectorAll('[data-digit-model]').forEach(row => {
        row.classList.remove('winner'); row.querySelector('.digits-residual-fill').style.width = '0%';
        row.querySelector('.digits-residual-value').textContent = '—';
      });
      paintImage($('#digit-input-grid'), empty);
      updateProjection();
    }
    function pointer(e) {
      const box = pad.getBoundingClientRect();
      return [(e.clientX - box.left) * pad.width / box.width, (e.clientY - box.top) * pad.height / box.height];
    }
    pad.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      if (sampleActive) clear();
      drawing = true; hasInk = true; hint.style.display = 'none';
      pad.setPointerCapture(e.pointerId);
      const p = pointer(e);
      ctx.lineWidth = Number($('#digit-pen').value); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#6846ad'; ctx.fillStyle = '#6846ad';
      ctx.beginPath(); ctx.arc(p[0], p[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(...p);
      $('#digit-example-status').textContent = 'Vaš crtež. Dodajte poteze ili ponovno očistite podlogu.';
    });
    pad.addEventListener('pointermove', e => {
      if (!drawing) return;
      e.preventDefault();
      ctx.lineTo(...pointer(e)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...pointer(e));
    });
    const finish = e => {
      if (!drawing) return;
      drawing = false;
      if (pad.hasPointerCapture(e.pointerId)) pad.releasePointerCapture(e.pointerId);
      recognize();
    };
    pad.addEventListener('pointerup', finish);
    pad.addEventListener('pointercancel', finish);
    $('#digit-clear').addEventListener('click', clear);
    $('#digit-recognize').addEventListener('click', recognize);
    rank.addEventListener('input', () => {updateValidation(); if (activeVector) renderResult();});
    host.querySelectorAll('[data-digit-model]').forEach(row => row.addEventListener('click', () => {selected = Number(row.dataset.digitModel); updateProjection();}));
    host.querySelectorAll('[data-digit-example]').forEach(button => button.addEventListener('click', () => {
      const digit = Number(button.dataset.digitExample);
      const choices = data.samples.filter(sample => sample.label === digit);
      const sample = choices[sampleCounters[digit]++ % choices.length];
      clear(); sampleActive = true; hasInk = true; hint.style.display = 'none';
      const pixels = sample.pixels.map(v => v / 16);
      pixels.forEach((v, i) => {
        ctx.fillStyle = `rgba(104,70,173,${v})`;
        ctx.fillRect((i % 8) * 35, Math.floor(i / 8) * 35, 35, 35);
      });
      activeVector = normalize(pixels, 8, 8);
      $('#digit-example-status').textContent = `Izdvojena slika znamenke ${digit}, primjer ${(sampleCounters[digit] - 1) % choices.length + 1} od ${choices.length}.`;
      renderResult();
    }));
    updateValidation();
    paintImage($('#digit-input-grid'), empty);
    updateProjection();
    return () => {drawing = false;};
  }

  global.SVDModules = global.SVDModules || {};
  global.SVDModules.digits = {mount};
  // Public pure functions permit independent numerical checks without a browser.
  global.SVDDigits = {normalize, classify};
})(typeof window !== 'undefined' ? window : globalThis);
