/* Three local SVD experiments. All demonstration data are created for this lesson. */
(function () {
  'use strict';
  const modules = window.SVDModules = window.SVDModules || {};
  const nf = new Intl.NumberFormat('hr-HR', { maximumFractionDigits: 2 });
  const f = (x, digits) => Number.isFinite(x) ? (digits == null ? nf.format(x) : x.toLocaleString('hr-HR', { minimumFractionDigits: digits, maximumFractionDigits: digits })) : '—';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i], 0);
  const norm = a => Math.sqrt(dot(a,a));
  const math = () => window.SVDMath;
  const sum = a => a.reduce((s,x) => s+x,0);
  const fmtAxis = x => Math.abs(x) >= 10000 || (Math.abs(x)>0 && Math.abs(x)<0.001) ? x.toExponential(1).replace('.',',') : f(x, Math.abs(x)<10 ? 1 : 0);
  const commonStyle = `<style>
    .applab {--ap-purple:#7052d4;--ap-teal:#1f9986;--ap-orange:#d27b42;--ap-ink:#28304a;--ap-line:#e4e6ed;color:var(--text,#28304a)}
    .applab .ap-grid{display:grid;grid-template-columns:minmax(0,1.34fr) minmax(0,1fr);gap:20px;align-items:start}
    .applab .ap-grid-equal{grid-template-columns:repeat(2,minmax(0,1fr))}
    .applab .ap-grid-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .applab .ap-panel{border:1px solid var(--ap-line);border-radius:16px;background:#fff;overflow:hidden;min-width:0}
    .applab .ap-head{padding:18px 20px 14px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:1px solid #eef0f5}
    .applab .ap-head h3{margin:0;font-size:1.04rem;line-height:1.4;font-weight:650}
    .applab .ap-head p{margin:5px 0 0;font-size:.875rem;line-height:1.5;color:#687086}
    .applab .ap-body{padding:20px;min-width:0}
    .applab .ap-tag{flex:none;padding:4px 8px;border-radius:6px;color:#625395;background:#f2effb;font-size:.75rem;line-height:1.5}
    .applab .ap-controls{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:end;padding:18px 20px;margin-bottom:20px;border:1px solid var(--ap-line);border-radius:14px;background:#fff}
    .applab .ap-control{flex:1;min-width:160px}
    .applab .ap-control label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.875rem;color:#41485e;margin-bottom:10px;font-weight:550}
    .applab .ap-control output{font-variant-numeric:tabular-nums;color:#6548bd;font-size:.94rem}
    .applab .ap-control input[type=range]{width:100%;accent-color:var(--ap-purple)}
    .applab .ap-control input[type=text],.applab .ap-control select{font:inherit;font-size:.94rem;box-sizing:border-box;border:1px solid #dfe1ea;border-radius:9px;padding:10px 12px;width:100%;color:#30384f;background:#fff}
    .applab button,.applab select,.applab input{font-family:inherit}
    .applab button:focus-visible,.applab input:focus-visible,.applab select:focus-visible,.applab summary:focus-visible{outline:3px solid #a68ae9;outline-offset:3px}
    .applab .ap-button{border:1px solid #dedde8;background:#fff;color:#4b4763;border-radius:8px;font-size:.875rem;font-weight:550;padding:9px 13px;cursor:pointer;line-height:1.3}
    .applab .ap-button:hover{background:#f5f2fc;border-color:#c5b5e8}
    .applab .ap-button[aria-pressed=true]{color:#fff;background:var(--ap-purple);border-color:var(--ap-purple)}
    .applab .ap-buttons{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
    .applab .ap-caption{font-size:.875rem;line-height:1.6;color:#687086;margin:10px 0 0}
    .applab .ap-small{font-size:.8125rem;color:#687086;line-height:1.5}
    .applab .ap-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0}
    .applab .ap-stat{padding:16px 18px;border:1px solid var(--ap-line);border-radius:12px;background:#fff}
    .applab .ap-stat strong{display:block;color:#55429c;font-size:1.55rem;font-weight:650;line-height:1.3;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    .applab .ap-stat span{display:block;margin-top:5px;font-size:.8125rem;color:#687086;line-height:1.4}
    .applab .ap-method{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:24px 0 0}
    .applab .ap-step{padding:18px;border-radius:12px;background:#f5f6fa;border:1px solid #eceef5}
    .applab .ap-symbol{display:flex;align-items:center;justify-content:center;height:40px;width:68px;margin-bottom:13px;border:1px solid #e0d9f4;border-radius:8px;background:#fff;color:#7052bd;font-family:Georgia,serif;font-size:1.2rem}
    .applab .ap-step h4{margin:0 0 7px;font-size:.94rem;color:#333b54}
    .applab .ap-step p{margin:0;font-size:.875rem;line-height:1.65;color:#697187}
    .applab .ap-formula{text-align:center;background:#f4f1fb;border-radius:12px;padding:18px 12px;font-family:Georgia,'Times New Roman',serif;color:#5d469e;font-size:1.2rem;line-height:1.9;overflow-x:auto;margin:20px 0}
    .applab .ap-formula small{display:block;font-family:inherit;color:#746b87;font-size:.875rem;line-height:1.5}
    .applab .ap-insight{display:flex;gap:12px;background:#edf7f4;color:#35665b;border:1px solid #d9ede5;border-radius:12px;padding:15px 18px;font-size:.94rem;line-height:1.6;margin:20px 0}
    .applab .ap-insight strong{font-weight:650}
    .applab .ap-legend{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;font-size:.8125rem;color:#687086;line-height:1.6;margin:12px 0 0}
    .applab .ap-legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
    .applab .ap-chart{display:block;width:100%;height:auto;overflow:visible}
    .applab .ap-table-scroll{overflow:auto;max-width:100%;scrollbar-width:thin}
    .applab .ap-ratings{border-collapse:separate;border-spacing:5px;width:100%;min-width:540px;font-size:.875rem;table-layout:fixed}
    .applab .ap-ratings th{font-size:.8125rem;font-weight:550;text-align:center;padding:5px 1px;color:#667086;line-height:1.3}
    .applab .ap-ratings th:first-child{width:63px;text-align:left}
    .applab .ap-ratings td{height:34px;text-align:center;border-radius:6px;color:#574177;font-size:.875rem;font-variant-numeric:tabular-nums;position:relative}
    .applab .ap-ratings td.ap-missing{border:1px dashed #c9c0da;background:#faf8fd!important;color:#9989b3}
    .applab .ap-ratings tr.ap-you th{color:#7052bd;font-weight:700}
    .applab .ap-ratings select{width:100%;min-width:0;font:inherit;color:#7052bd;border:1px solid #d4c8ee;border-radius:6px;height:37px;padding:4px 7px;background:#f4effe;cursor:pointer}
    .applab .ap-reco{display:grid;grid-template-columns:30px minmax(0,1fr) 44px;gap:12px;align-items:center;margin:0 0 17px}
    .applab .ap-reco-icon{width:30px;height:40px;border-radius:5px;background:linear-gradient(145deg,#ede5ff,#b9a2df);display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.2rem}
    .applab .ap-reco h4{font-size:.94rem;margin:0 0 5px;color:#343a51}
    .applab .ap-reco p{font-size:.8125rem;color:#8790a0;margin:0 0 8px}
    .applab .ap-bar-track{height:5px;background:#eeedf4;border-radius:6px;overflow:hidden}
    .applab .ap-bar{height:100%;border-radius:6px;background:#9b83d7;transition:width .2s ease}
    .applab .ap-reco-score{font-variant-numeric:tabular-nums;font-size:1.15rem;font-weight:650;color:#7052bd;text-align:right}
    .applab .ap-subhead{font-size:.875rem;margin:23px 0 12px;font-weight:600;color:#525d74}
    .applab .ap-empty{padding:24px 12px;border-radius:10px;background:#f7f6fb;text-align:center;color:#777088;font-size:.94rem;line-height:1.7}
    .applab .ap-search-field{display:flex;gap:8px;align-items:center}
    .applab .ap-search-field input{min-width:0}
    .applab .ap-search-results{display:grid;gap:13px}
    .applab .ap-search-result{border-bottom:1px solid #edf0f5;padding:0 0 13px}
    .applab .ap-search-result:last-child{border-bottom:0;padding-bottom:0}
    .applab .ap-result-title{display:flex;gap:8px;align-items:center;font-size:.94rem;font-weight:600;color:#384157}
    .applab .ap-doc-id{font-size:.75rem;background:#f1eef8;color:#8a79a7;border-radius:4px;padding:3px 5px;font-weight:500;flex:none}
    .applab .ap-result-words{font-size:.8125rem;color:#7a8497;line-height:1.5;margin:5px 0 8px}
    .applab .ap-result-measure{display:grid;grid-template-columns:48px minmax(0,1fr) 50px;gap:9px;align-items:center;font-size:.75rem;color:#8e96a7;margin:5px 0}
    .applab .ap-result-measure .ap-bar-track{height:6px}
    .applab .ap-latent{color:#4b7f73;font-size:.75rem;margin-top:6px}
    .applab .ap-heatmap{border-collapse:separate;border-spacing:3px;width:100%;min-width:360px;font-size:.8125rem}
    .applab .ap-heatmap td{position:relative;height:14px;min-width:17px;border-radius:2px;text-align:center}
    .applab .ap-heatmap th{font-size:.75rem;font-weight:500;color:#858ca0;text-align:center;height:22px;padding:0 2px}
    .applab .ap-heatmap th:first-child{text-align:right;font-size:.8125rem;color:#647085;padding-right:8px;width:90px}
    .applab details{border:1px solid #e6e8f0;border-radius:10px;padding:12px 15px;margin-top:16px;font-size:.875rem;background:#fff}
    .applab summary{cursor:pointer;font-weight:550;color:#535d75}
    .applab .ap-document-list{display:grid;gap:10px;margin:16px 0 3px;padding:0;list-style:none}
    .applab .ap-document-list li{font-size:.875rem;line-height:1.6;color:#768095}
    .applab .ap-document-list strong{color:#434c65;font-weight:550}
    .applab .ap-mini-coefs{display:grid;gap:7px;margin:10px 0 0}
    .applab .ap-mini-coef{display:grid;grid-template-columns:24px 1fr 45px;gap:8px;align-items:center;font-size:.8125rem;color:#7e7691}
    .applab .ap-mini-axis{position:relative;height:9px;background:#efedf5;border-radius:3px;overflow:hidden}
    .applab .ap-mini-axis:before{content:'';position:absolute;left:50%;height:100%;border-left:1px solid #c1b6d5}
    .applab .ap-mini-axis b{display:block;position:absolute;height:100%;border-radius:3px;background:#a692cd}
    .applab .ap-nowrap{white-space:nowrap}
    .applab .ap-spaced{margin-top:20px}
    .applab [hidden]{display:none!important}
    @media(max-width:1020px){.applab .ap-grid{grid-template-columns:minmax(0,1fr)}.applab .ap-grid-three{grid-template-columns:minmax(0,1fr)}.applab .ap-grid-three .ap-chart{max-height:240px}}
    @media(max-width:650px){.applab .ap-method,.applab .ap-stats{grid-template-columns:minmax(0,1fr)}.applab .ap-head,.applab .ap-body{padding:16px}.applab .ap-controls{padding:16px;gap:20px}.applab .ap-stat{display:flex;align-items:center;gap:16px}.applab .ap-stat strong{min-width:92px;font-size:1.35rem}.applab .ap-step{padding:16px}.applab .ap-symbol{float:left;margin-right:13px;margin-bottom:30px;width:48px}.applab .ap-formula{font-size:1rem}.applab .ap-control{min-width:145px}}
    @media(prefers-reduced-motion:reduce){.applab *{transition:none!important}}
  </style>`;
  function panel(title, subtitle, content, tag) {
    return `<section class="ap-panel"><div class="ap-head"><div><h3>${title}</h3>${subtitle ? `<p>${subtitle}</p>` : ''}</div>${tag ? `<span class="ap-tag">${tag}</span>` : ''}</div><div class="ap-body">${content}</div></section>`;
  }
  function steps(items) {
    return `<div class="ap-method">${items.map(item => `<div class="ap-step"><div class="ap-symbol" aria-hidden="true">${item[0]}</div><h4>${item[1]}</h4><p>${item[2]}</p></div>`).join('')}</div>`;
  }
  function lineChart(series, opts = {}) {
    const w=opts.width || 480,h=opts.height || 255,l=51,r=18,t=20,b=39;
    let min=Infinity,max=-Infinity;
    series.forEach(s => s.values.forEach(v=>{if(Number.isFinite(v)){min=Math.min(min,v);max=Math.max(max,v);}}));
    if(opts.yMin != null) min=opts.yMin;
    if(opts.yMax != null) max=opts.yMax;
    if(!Number.isFinite(min) || !Number.isFinite(max)) {min=0;max=1;}
    if(max-min<1e-8){max+=.5;min-=.5;}
    const pad=(max-min)*.09; if(opts.yMin==null)min-=pad;if(opts.yMax==null)max+=pad;
    const px=i=>l+i*(w-l-r)/((series[0].values.length||2)-1), py=v=>t+(max-v)*(h-t-b)/(max-min);
    let svg=`<svg class="ap-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label||'Linijski graf')}"><title>${esc(opts.label||'Linijski graf')}</title>`;
    for(let i=0;i<5;i++){const value=min+(max-min)*i/4,y=py(value);svg+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="#e9ecf3"/><text x="${l-10}" y="${y+4}" font-family="inherit" font-size="11" fill="#8a92a4" text-anchor="end">${fmtAxis(value)}</text>`;}
    for(let i=0;i<3;i++){let x=l+(w-l-r)*i/2;svg+=`<text x="${x}" y="${h-16}" font-family="inherit" font-size="11" fill="#8a92a4" text-anchor="middle">${f(i/2,1)}</text>`;}
    svg+=`<line x1="${l}" x2="${w-r}" y1="${h-b}" y2="${h-b}" stroke="#cfd5e2"/>`;
    series.forEach(s=>{
      if(s.dots){s.values.forEach((v,i)=>{svg+=`<circle cx="${px(i)}" cy="${py(v)}" r="3" fill="${s.color}" opacity=".8"/>`;});}
      if(!s.dots || s.line){svg+=`<polyline fill="none" stroke="${s.color}" stroke-width="${s.width||2.5}" ${s.dash?'stroke-dasharray="5 5"':''} points="${s.values.map((v,i)=>`${px(i).toFixed(2)},${py(v).toFixed(2)}`).join(' ')}"/>`;}
    });
    svg+=`<text x="${w-r}" y="${h-1}" font-family="inherit" font-size="11" fill="#969caf" text-anchor="end">${esc(opts.xLabel||'poloha')}</text></svg>`;
    return svg;
  }
  function scatterChart(points, selected, title) {
    const w=440,h=240,l=38,r=20,t=20,b=38;
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const xp=Math.max(.4,(xmax-xmin)*.2),yp=Math.max(.4,(ymax-ymin)*.25);xmin-=xp;xmax+=xp;ymin-=yp;ymax+=yp;
    const px=x=>l+(x-xmin)/(xmax-xmin)*(w-l-r),py=y=>t+(ymax-y)/(ymax-ymin)*(h-t-b);
    let svg=`<svg class="ap-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`;
    for(let i=0;i<5;i++){const xx=l+(w-l-r)*i/4,yy=t+(h-t-b)*i/4;svg+=`<line x1="${xx}" x2="${xx}" y1="${t}" y2="${h-b}" stroke="#f0f1f6"/><line x1="${l}" x2="${w-r}" y1="${yy}" y2="${yy}" stroke="#f0f1f6"/>`;}
    if(ymin<0&&ymax>0)svg+=`<line x1="${l}" x2="${w-r}" y1="${py(0)}" y2="${py(0)}" stroke="#d5dae5" stroke-dasharray="3 4"/>`;
    if(xmin<0&&xmax>0)svg+=`<line x1="${px(0)}" x2="${px(0)}" y1="${t}" y2="${h-b}" stroke="#d5dae5" stroke-dasharray="3 4"/>`;
    points.forEach((p,i)=>{const active=i===selected;let dx=i%2?7:-7,dy=i%3===0?-10:14;svg+=`<circle cx="${px(p.x)}" cy="${py(p.y)}" r="${active?7:5}" fill="${active?'#ce874e':'#8a72c6'}" stroke="${active?'#f7e7d8':'#fff'}" stroke-width="${active?4:2}"/><text x="${px(p.x)+dx}" y="${py(p.y)+dy}" font-size="12" font-family="inherit" fill="${active?'#b77338':'#786d91'}" text-anchor="${dx>0?'start':'end'}">${esc(p.name)}</text>`;});
    svg+=`<text x="${w-r}" y="${h-10}" fill="#9098a9" font-family="inherit" font-size="11" text-anchor="end">obrazac 1</text><text x="${l}" y="12" fill="#9098a9" font-family="inherit" font-size="11">obrazac 2</text></svg>`;
    return svg;
  }

  // Iterative SVD completion: only known entries are restored as observations.
  function completeRatings(ratings,k,iterations=100) {
    const m=ratings.length,n=ratings[0].length;
    const all=ratings.flat().filter(x=>x!=null),globalMean=all.length?sum(all)/all.length:3;
    const means=ratings.map(row=>{const a=row.filter(x=>x!=null);return a.length?sum(a)/a.length:globalMean;});
    const centered=ratings.map((row,i)=>row.map(v=>v==null?0:v-means[i]));
    let X=centered.map(row=>row.slice()),low=X,iterationsUsed=0;
    for(let t=0;t<iterations;t++){
      const d=math().svd(X);low=math().reconstruct(d,k);let delta=0;
      const next=X.map((row,i)=>row.map((v,j)=>{
        if(ratings[i][j]!=null)return centered[i][j];
        const proposed=clamp(low[i][j]+means[i],1,5)-means[i];
        const x=.7*proposed+.3*v;delta+=(x-v)*(x-v);return x;
      }));
      X=next;iterationsUsed=t+1;if(delta<1e-11)break;
    }
    const predictions=X.map((row,i)=>row.map(v=>clamp(v+means[i],1,5)));
    let err=0,count=0;
    ratings.forEach((row,i)=>row.forEach((v,j)=>{if(v!=null){err+=(clamp(low[i][j]+means[i],1,5)-v)**2;count++;}}));
    const d=math().svd(X);
    return {predictions,d,means,iterationsUsed,rmse:Math.sqrt(err/Math.max(1,count))};
  }

  modules.recommendations={mount(host){
    const films=[['Orbita','znanstvena fantastika'],['Mars','znanstvena fantastika'],['Robot','znanstvena fantastika'],['Izgubljeni grad','pustolovina'],['Tiha uvala','drama'],['Susjedi','komedija'],['Ljetni susret','romantični film'],['Pisma','drama']];
    const names=['Ana','Borna','Cvita','Dino','Ema','Filip','Vi'];
    const base=[[5,4,5,null,1,2,null,2],[4,null,5,4,2,1,2,null],[1,2,null,2,5,4,5,null],[2,1,2,null,4,5,null,5],[4,5,null,5,2,null,2,1],[2,null,1,2,4,5,4,null]];
    const presets={space:[5,null,4,null,1,null,null,null],stories:[1,null,2,null,5,null,null,null],mixed:[4,null,2,null,null,5,null,3]};
    let myRatings=presets.space.slice(),k=2;
    host.innerHTML=`${commonStyle}<div class="applab" id="ap-recommendations">
      <div class="ap-controls"><div class="ap-control"><label for="ap-rec-rank">Broj obrazaca <output id="ap-rec-k">k = 2</output></label><input id="ap-rec-rank" type="range" min="1" max="4" step="1" value="2" aria-label="Broj obrazaca za preporuke"></div><div class="ap-control"><label>Isprobajte ukus gledatelja</label><div class="ap-buttons"><button type="button" class="ap-button" data-rec-preset="space">Svemir</button><button type="button" class="ap-button" data-rec-preset="stories">Ljudske priče</button><button type="button" class="ap-button" data-rec-preset="mixed">Mješovito</button></div></div></div>
      <div class="ap-grid">${panel('Ocjene otkrivaju obrasce','Promijenite ocjene u posljednjem retku. Prazno polje znači da film još niste ocijenili.',`<div class="ap-table-scroll" id="ap-rec-table"></div><div class="ap-legend"><span><i style="background:#d6c6ed"></i>poznata ocjena</span><span><i style="border:1px dashed #c9c0da;background:#faf8fd"></i>procjena za prazno polje</span></div><div class="ap-buttons ap-spaced"><button type="button" class="ap-button" id="ap-rec-clear">Očistite ocjene</button><span class="ap-small">1 = slabo · 5 = izvrsno</span></div>`,'Ilustrativni podatci')}${panel('Predloženo za vas','Poredak filmova koje još niste ocijenili.',`<div id="ap-rec-list" aria-live="polite"></div><h4 class="ap-subhead">Gledatelji u prostoru obrazaca</h4><div id="ap-rec-scatter"></div><p class="ap-caption">Prikazana su najviše prva dva zadržana SVD obrasca centrirane, nadopunjene matrice.</p>`,'SVD')}</div>
      <div class="ap-stats"><div class="ap-stat"><strong id="ap-rec-observed">—</strong><span>poznatih ocjena</span></div><div class="ap-stat"><strong id="ap-rec-unknown">—</strong><span>polja za procjenu</span></div><div class="ap-stat"><strong id="ap-rec-error">—</strong><span>odstupanje modela na poznatim ocjenama (RMSE)</span></div></div>
      <div class="ap-formula">ocjena ≈ prosjek gledatelja + zbroj <i>k</i> zajedničkih obrazaca<small>Veći k dopušta više pojedinosti u ukusu gledatelja.</small></div>
      ${steps([['R','Složite matricu ocjena','Redci su gledatelji, stupci filmovi. Od poznatih ocjena oduzmemo prosjek pojedinog gledatelja.'],['UΣVᵀ','Tražite zajedničke obrasce','Nepoznata polja počinju od prosjeka. Zadržimo k SVD komponenti, ažuriramo procjene i vratimo poznate ocjene. Postupak ponavljamo.'],['★','Predložite novi film','Vratimo prosjek, procjene ograničimo na raspon 1–5 i poredamo još neocijenjene filmove.']])}
      <div class="ap-insight"><span><strong>Istražite:</strong> promijenite samo ocjenu filma „Robot”. Koji se drugi filmovi pomaknu na popisu preporuka? Zatim usporedite k = 1 i k = 4.</span></div>
    </div>`;
    const q=s=>host.querySelector(s);
    function render(){
      const ratings=base.map(row=>row.slice()).concat([myRatings.slice()]),model=completeRatings(ratings,k);
      q('#ap-rec-k').textContent=`k = ${k}`;
      let table=`<table class="ap-ratings"><caption style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Ocjene filmova. Posljednji redak dopušta unos vlastitih ocjena. Procjene su označene isprekidanim rubom.</caption><thead><tr><th scope="col">Gledatelj</th>${films.map(a=>`<th scope="col">${esc(a[0])}</th>`).join('')}</tr></thead><tbody>`;
      ratings.forEach((row,i)=>{
        table+=`<tr${i===6?' class="ap-you"':''}><th scope="row">${names[i]}</th>`;
        row.forEach((v,j)=>{
          if(i===6){table+=`<td><select aria-label="Vaša ocjena za film ${esc(films[j][0])}" data-rec-rating="${j}"><option value=""${v==null?' selected':''}>—</option>${[1,2,3,4,5].map(x=>`<option value="${x}"${v===x?' selected':''}>${x}</option>`).join('')}</select></td>`;}
          else{const val=v==null?model.predictions[i][j]:v;table+=`<td class="${v==null?'ap-missing':''}" style="background:rgba(143,106,198,${.07+val*.065})" title="${v==null?'Procijenjena':'Poznata'} ocjena: ${f(val,1)}">${f(val,v==null?1:0)}</td>`;}
        });table+='</tr>';
      });q('#ap-rec-table').innerHTML=table+'</tbody></table>';
      const rated=myRatings.filter(x=>x!=null).length;
      const suggestions=films.map((film,j)=>({film,j,value:model.predictions[6][j]})).filter(x=>myRatings[x.j]==null).sort((a,b)=>b.value-a.value);
      q('#ap-rec-list').innerHTML=rated<2?`<div class="ap-empty">Ocijenite još ${2-rated===1?'jedan film':'dva filma'} kako bi model mogao povezati vaš ukus s ostalim gledateljima.</div>`:suggestions.length? suggestions.slice(0,4).map((a,i)=>`<div class="ap-reco"><span class="ap-reco-icon" aria-hidden="true" style="background:linear-gradient(145deg,${i%2?'#e1f1e9,#89b7a3':'#e9dffc,#a28ac9'})">${i+1}</span><div><h4>${esc(a.film[0])}</h4><p>${esc(a.film[1])}</p><div class="ap-bar-track"><div class="ap-bar" style="width:${a.value/5*100}%"></div></div></div><div class="ap-reco-score">${f(a.value,1)}<div class="ap-small">od 5</div></div></div>`).join(''):'<div class="ap-empty">Ocijenili ste sve filmove. Uklonite neku ocjenu i pogledajte procjenu modela.</div>';
      const pts=names.map((name,i)=>({name,x:model.d.U[i][0]*model.d.s[0],y:k>1?model.d.U[i][1]*model.d.s[1]:0}));
      q('#ap-rec-scatter').innerHTML=scatterChart(pts,6,'Gledatelji u prostoru prva dva SVD obrasca');
      const known=ratings.flat().filter(x=>x!=null).length;
      q('#ap-rec-observed').textContent=known;q('#ap-rec-unknown').textContent=ratings.length*films.length-known;q('#ap-rec-error').textContent=f(model.rmse,2);
    }
    q('#ap-recommendations').addEventListener('change',e=>{if(e.target.matches('[data-rec-rating]')){myRatings[+e.target.dataset.recRating]=e.target.value===''?null:+e.target.value;render();}});
    q('#ap-rec-rank').addEventListener('input',e=>{k=+e.target.value;render();});
    q('#ap-recommendations').addEventListener('click',e=>{const btn=e.target.closest('[data-rec-preset]');if(btn){myRatings=presets[btn.dataset.recPreset].slice();render();}});
    q('#ap-rec-clear').addEventListener('click',()=>{myRatings=films.map(()=>null);render();});
    render();
  }};

  const corpus=[
    {title:'Svemirska misija',words:'svemir planet letjelica istraživanje',topic:0},
    {title:'Robot na Marsu',words:'planet robot istraživanje tehnologija',topic:0},
    {title:'Pametne letjelice',words:'svemir letjelica robot tehnologija',topic:0},
    {title:'Nogometna utakmica',words:'nogomet momčad lopta utakmica',topic:1},
    {title:'Trening momčadi',words:'momčad trening lopta kondicija',topic:1},
    {title:'Priprema za utakmicu',words:'nogomet trening utakmica kondicija',topic:1},
    {title:'More i obala',words:'more obala plaža ljeto',topic:2},
    {title:'Ljetni odmor',words:'plaža odmor ljeto sunce',topic:2},
    {title:'Putovanje obalom',words:'more obala odmor putovanje',topic:2}
  ];
  const aliases={planeti:'planet',planeta:'planet',planete:'planet',planetom:'planet',svemiru:'svemir',svemira:'svemir',letjelice:'letjelica',letjelicu:'letjelica',robotu:'robot',robota:'robot',roboti:'robot',istraživanja:'istraživanje',tehnologije:'tehnologija',nogometa:'nogomet',nogometu:'nogomet',momčadi:'momčad',loptu:'lopta',lopte:'lopta',utakmice:'utakmica',utakmicu:'utakmica',treninga:'trening',treningu:'trening',kondicije:'kondicija',mora:'more',moru:'more',obale:'obala',obalom:'obala',plaže:'plaža',plaži:'plaža',plažu:'plaža',ljeta:'ljeto',ljeti:'ljeto',odmora:'odmor',odmoru:'odmor',sunca:'sunce',suncu:'sunce',putovanja:'putovanje'};
  function tokens(text){return (text.toLocaleLowerCase('hr-HR').match(/[a-zčćžšđ]+/g)||[]).map(t=>aliases[t]||t);}
  function buildLSI(){
    const docs=corpus.map(d=>tokens(d.words)),terms=[...new Set(docs.flat())];
    const idf=terms.map(t=>Math.log((1+docs.length)/(1+docs.filter(d=>d.includes(t)).length))+1);
    const A=terms.map((t,i)=>docs.map(d=>d.filter(x=>x===t).length*idf[i]));
    for(let j=0;j<docs.length;j++){let length=Math.sqrt(sum(A.map(row=>row[j]**2)));for(let i=0;i<terms.length;i++)A[i][j]/=length;}
    return {A,terms,idf,docs,d:math().svd(A)};
  }
  function searchLSI(model,query,k){
    const ts=tokens(query),q=model.terms.map((t,i)=>ts.filter(x=>x===t).length*model.idf[i]);
    const length=norm(q);if(!length)return {results:[],latent:[],unknown:[...new Set(ts)]};
    for(let i=0;i<q.length;i++)q[i]/=length;
    const latent=Array.from({length:k},(_,a)=>sum(q.map((v,i)=>v*model.d.U[i][a]))),ql=norm(latent);
    const unknown=[...new Set(ts.filter(t=>!model.terms.includes(t)))];
    if(ql<1e-10)return {results:[],latent,unknown,projectedOut:true};
    const results=corpus.map((doc,j)=>{
      const z=Array.from({length:k},(_,a)=>model.d.s[a]*model.d.V[j][a]);
      const zn=norm(z),raw=sum(q.map((v,i)=>v*model.A[i][j]));
      let score=ql*zn>1e-12?clamp(dot(latent,z)/(ql*zn),-1,1):0;
      if(Math.abs(score)<1e-12)score=0;
      return {j,doc,raw,score,overlap:ts.filter(t=>model.docs[j].includes(t))};
    }).sort((a,b)=>b.score-a.score||b.raw-a.raw||a.j-b.j);
    return {results,latent,unknown};
  }
  modules.search={mount(host){
    const model=buildLSI();let k=3,query='planet',view='tfidf';
    host.innerHTML=`${commonStyle}<div class="applab" id="ap-search">
      <div class="ap-controls"><div class="ap-control" style="flex:2"><label for="ap-search-input">Što tražite?</label><div class="ap-search-field"><input id="ap-search-input" type="text" value="planet" maxlength="120" autocomplete="off" placeholder="Npr. planet, lopta ili more"><button type="button" id="ap-search-go" class="ap-button">Pretražite</button></div></div><div class="ap-control"><label for="ap-search-rank">Broj zadržanih komponenti <output id="ap-search-k">k = 3</output></label><input id="ap-search-rank" type="range" min="1" max="9" step="1" value="3" aria-label="Broj SVD komponenti za pretraživanje"></div></div>
      <div class="ap-buttons" style="margin-bottom:20px"><span class="ap-small">Brzi upiti</span>${['planet','lopta','more','robot'].map(t=>`<button type="button" class="ap-button" data-query="${t}">${t}</button>`).join('')}</div>
      <div class="ap-grid ap-grid-equal">${panel('Riječi × dokumenti','Tamnije polje znači veću težinu riječi u dokumentu.',`<div class="ap-buttons" style="margin-bottom:14px"><button type="button" class="ap-button" data-search-view="tfidf" aria-pressed="true">TF–IDF</button><button type="button" class="ap-button" data-search-view="rank" aria-pressed="false">Aproksimacija ranga k</button></div><div class="ap-table-scroll" id="ap-search-matrix"></div><div class="ap-legend"><span><i style="background:#9576cc"></i>pozitivno</span><span><i style="background:#f3f2f7"></i>nula</span><span id="ap-search-negative" hidden><i style="background:#dcaa85"></i>negativno</span></div>`,'9 dokumenata')}${panel('Dokumenti povezani s upitom','Usporedite sličnost prema riječima i sličnost nakon projekcije.',`<div id="ap-search-status" class="ap-caption" role="status" style="margin-top:0;margin-bottom:14px"></div><div id="ap-search-results" class="ap-search-results"></div><h4 class="ap-subhead">Upit u prostoru komponenti</h4><div id="ap-search-coefs" class="ap-mini-coefs"></div>`,'Latentno pretraživanje')}</div>
      <details><summary>Pogledajte sadržaj svih dokumenata</summary><ul class="ap-document-list">${corpus.map((d,i)=>`<li><strong>D${i+1} · ${esc(d.title)}</strong><br>${esc(d.words.split(' ').join(' · '))}</li>`).join('')}</ul><p class="ap-caption">Dokumenti su kratki ilustrativni skupovi ključnih riječi. Česti oblici riječi svode se na osnovni oblik prema ugrađenom rječniku.</p></details>
      <div class="ap-formula">A<sub>k</sub> = U<sub>k</sub>Σ<sub>k</sub>V<sub>k</sub><sup>T</sup> &nbsp; · &nbsp; q<sub>k</sub> = U<sub>k</sub><sup>T</sup>q<small>Dokument i upit uspoređujemo kosinusom kuta između njihovih novih vektora.</small></div>
      ${steps([['A','Izbrojite i ponderirajte riječi','TF–IDF daje veću težinu riječima koje razlikuju dokumente. Svaki stupac zatim normiramo na duljinu 1.'],['Σₖ','Sažmite zajedničke teme','SVD povezuje riječi koje se pojavljuju u sličnim dokumentima. Prvih k komponenti određuje novi prostor.'],['qₖ','Usporedite smjerove','Upit projiciramo u isti prostor. Dokumente poredamo prema kosinusnoj sličnosti s projiciranim upitom.']])}
      <div class="ap-insight"><span><strong>Istražite:</strong> uz upit „planet” i k = 3 pronađite dokument „Pametne letjelice”. Zajednički obrasci povezuju ga s upitom preko drugih svemirskih pojmova.</span></div>
    </div>`;
    const q=s=>host.querySelector(s);
    function renderMatrix(){
      const A=view==='tfidf'?model.A:math().reconstruct(model.d,k),scale=Math.max(...A.flat().map(Math.abs));
      let table=`<table class="ap-heatmap"><caption style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${view==='tfidf'?'TF–IDF matrica':'Aproksimacija matrice'} riječi i dokumenata</caption><thead><tr><th scope="col">Riječ</th>${corpus.map((d,j)=>`<th scope="col" title="${esc(d.title)}">D${j+1}</th>`).join('')}</tr></thead><tbody>`;
      A.forEach((row,i)=>{table+=`<tr><th scope="row">${esc(model.terms[i])}</th>${row.map((v,j)=>`<td style="background:${Math.abs(v)<1e-8?'#f3f2f7':v>0?`rgba(120,79,180,${.08+.75*Math.abs(v)/scale})`:`rgba(201,129,77,${.1+.65*Math.abs(v)/scale})`}" title="${esc(model.terms[i])}, D${j+1}: ${f(v,3)}"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${f(v,3)}</span></td>`).join('')}</tr>`;});
      q('#ap-search-matrix').innerHTML=table+'</tbody></table>';q('#ap-search-negative').hidden=view!=='rank';
      host.querySelectorAll('[data-search-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.searchView===view)));
    }
    function render(){
      q('#ap-search-k').textContent=`k = ${k}`;renderMatrix();
      const result=searchLSI(model,query,k);
      const known=tokens(query).filter(t=>model.terms.includes(t));
      q('#ap-search-status').textContent=result.projectedOut ? 'Odabrane komponente potiskuju smjer upita. Povećajte k kako biste uključili više tema.' : known.length ? `${[...new Set(known)].join(' · ')}${result.unknown.length ? ` · riječi izvan rječnika: ${result.unknown.join(', ')}`:''}` : query.trim()?'Upit nema riječi iz rječnika. Isprobajte planet, lopta, more ili riječ iz matrice.':'Upišite pojam koji želite istražiti.';
      q('#ap-search-results').innerHTML=result.results.length?result.results.slice(0,5).map(a=>`<div class="ap-search-result"><div class="ap-result-title"><span class="ap-doc-id">D${a.j+1}</span>${esc(a.doc.title)}</div><p class="ap-result-words">${esc(a.doc.words.split(' ').join(' · '))}</p><div class="ap-result-measure"><span>riječi</span><div class="ap-bar-track"><div class="ap-bar" style="background:#b4bdcb;width:${clamp(a.raw,0,1)*100}%"></div></div><span style="text-align:right">${f(a.raw,2)}</span></div><div class="ap-result-measure"><span>SVD</span><div class="ap-bar-track"><div class="ap-bar" style="width:${clamp(a.score,0,1)*100}%"></div></div><span style="text-align:right;color:#7052bd">${f(a.score,2)}</span></div>${a.raw<1e-8&&a.score>.05?'<div class="ap-latent">Povezan preko zajedničkog obrasca</div>':''}</div>`).join(''):`<div class="ap-empty">${result.projectedOut?'Povećajte broj komponenti kako biste zadržali smjer svojega upita.':'Rezultati će se pojaviti nakon upita s poznatom ključnom riječi.'}</div>`;
      const max=Math.max(.01,...result.latent.map(Math.abs));q('#ap-search-coefs').innerHTML=result.latent.map((c,i)=>`<div class="ap-mini-coef"><span>${i+1}.</span><div class="ap-mini-axis"><b style="left:${c>=0?50:50-50*Math.abs(c)/max}%;width:${Math.abs(c)/max*50}%;background:${c>=0?'#a38bcf':'#d7ad8a'}"></b></div><span style="text-align:right">${f(c,2)}</span></div>`).join('');
    }
    function run(){query=q('#ap-search-input').value;render();}
    q('#ap-search-go').addEventListener('click',run);q('#ap-search-input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
    q('#ap-search-rank').addEventListener('input',e=>{k=+e.target.value;query=q('#ap-search-input').value;render();});
    q('#ap-search').addEventListener('click',e=>{const preset=e.target.closest('[data-query]');if(preset){q('#ap-search-input').value=preset.dataset.query;run();}const toggle=e.target.closest('[data-search-view]');if(toggle){view=toggle.dataset.searchView;renderMatrix();}});
    render();
  }};

  function makeInverseProblem(n=40){
    const width=1.6;
    const A=Array.from({length:n},(_,i)=>{const row=Array.from({length:n},(_,j)=>Math.exp(-((i-j)**2)/(2*width*width))),s=sum(row);return row.map(v=>v/s);});
    const truth=Array.from({length:n},(_,i)=>{const x=i/(n-1);return .8*Math.exp(-(((x-.27)/.09)**2))+.55*Math.exp(-(((x-.69)/.13)**2))+((x>.47&&x<.58)?.25:0);});
    const blur=A.map(row=>dot(row,truth));
    return {A,truth,blur,d:math().svd(A)};
  }
  function normalNoise(n,seed){
    let state=seed>>>0;
    const rng=()=>{state=(1664525*state+1013904223)>>>0;return (state+.5)/4294967296;};
    return Array.from({length:n},()=>Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng()));
  }
  function solveInverse(problem,b,method,k,lambda){
    const d=problem.d,n=b.length,ub=d.s.map((s,a)=>sum(b.map((v,i)=>v*d.U[i][a])));
    const weights=d.s.map((s,a)=>method==='tsvd'?(a<k?1/s:0):s/(s*s+lambda*lambda));
    const solution=Array.from({length:n},(_,i)=>sum(weights.map((w,a)=>d.V[i][a]*w*ub[a])));
    const fit=problem.A.map(row=>dot(row,solution));
    return {solution,weights,rmse:Math.sqrt(sum(solution.map((v,i)=>(v-problem.truth[i])**2))/n),residual:norm(fit.map((v,i)=>v-b[i]))/Math.max(1e-12,norm(b))};
  }
  function spectrumSVG(d,weights){
    const w=800,h=200,l=55,r=20,t=20,b=37,barW=(w-l-r)/d.s.length;
    const lo=Math.floor(Math.log10(Math.min(...d.s))),hi=Math.ceil(Math.log10(Math.max(...d.s)));
    const py=v=>t+(hi-Math.log10(v))/(hi-lo)*(h-t-b);
    let svg=`<svg class="ap-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Spektar singularnih vrijednosti na logaritamskoj skali. Obojene komponente zadržavaju se u rekonstrukciji."><title>Spektar singularnih vrijednosti i jačina filtriranja</title>`;
    for(let p=lo;p<=hi;p++){const y=py(10**p);svg+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="#edf0f5"/><text x="${l-10}" y="${y+4}" font-size="12" fill="#9199a9" text-anchor="end" font-family="inherit">10<tspan dy="-5" font-size="9">${p}</tspan></text>`;}
    d.s.forEach((s,i)=>{const retained=clamp(weights[i]*s,0,1),y=py(s);svg+=`<rect x="${l+i*barW+barW*.16}" y="${y}" width="${barW*.68}" height="${h-b-y}" rx="2" fill="${retained>.001?`rgba(116,83,187,${.16+.75*retained})`:'#e4e6ed'}"><title>σ${i+1} = ${s.toPrecision(3)}, zadržano ${f(retained*100,1)} %</title></rect>`;});
    [0,9,19,29,39].filter(i=>i<d.s.length).forEach(i=>{svg+=`<text x="${l+(i+.5)*barW}" y="${h-17}" font-size="12" fill="#9098a9" text-anchor="middle" font-family="inherit">${i+1}</text>`;});
    return svg+`<text x="${w-r}" y="${h-2}" font-size="11" fill="#929aab" text-anchor="end" font-family="inherit">komponenta i</text></svg>`;
  }
  modules.inverse={mount(host){
    const problem=makeInverseProblem();let k=12,noiseLevel=.02,method='tsvd',lambda=10**-1.5,seed=42,noise=normalNoise(40,seed);
    host.innerHTML=`${commonStyle}<div class="applab" id="ap-inverse">
      <div class="ap-controls"><div class="ap-control"><label for="ap-inv-method">Način rekonstrukcije</label><select id="ap-inv-method"><option value="tsvd">Skraćeni SVD</option><option value="tikhonov">Tihonovljeva regularizacija</option></select></div><div class="ap-control" id="ap-inv-rank-control"><label for="ap-inv-rank">Broj komponenti <output id="ap-inv-k">k = 12</output></label><input type="range" id="ap-inv-rank" min="1" max="40" value="12" step="1" aria-label="Broj komponenti za rekonstrukciju signala"></div><div class="ap-control" id="ap-inv-lambda-control" hidden><label for="ap-inv-lambda">Jakost regularizacije <output id="ap-inv-lambda-out">λ = 0,032</output></label><input type="range" id="ap-inv-lambda" min="-5" max="0" value="-1.5" step=".1" aria-label="Logaritamska jakost Tihonovljeve regularizacije"></div><div class="ap-control"><label for="ap-inv-noise">Standardna devijacija šuma <output id="ap-inv-noise-out">0,020</output></label><input type="range" id="ap-inv-noise" min="0" max=".10" value=".02" step=".005" aria-label="Standardna devijacija dodanog šuma"></div><button type="button" class="ap-button" id="ap-inv-new-noise">Novi šum</button></div>
      <div class="ap-grid-three">${panel('Izvorni signal x','Oblik koji želimo rekonstruirati.',`<div id="ap-inv-truth"></div><div class="ap-legend"><span><i style="background:#269783"></i>izvorni signal</span></div>`)}${panel('Mjerenje b','Zamućenje i dodani šum.',`<div id="ap-inv-observation"></div><div class="ap-legend"><span><i style="background:#b4bdcc"></i>Ax</span><span><i style="background:#ce8b59"></i>opažanja</span></div>`)}${panel('Rekonstrukcija','Usporedite rezultat s izvornim signalom.',`<div id="ap-inv-solution"></div><div class="ap-legend"><span><i style="background:#269783"></i>izvorni signal</span><span><i style="background:#7755bd"></i>rekonstrukcija</span></div>`,'SVD')}</div>
      <div class="ap-stats"><div class="ap-stat"><strong id="ap-inv-rmse">—</strong><span>pogreška rekonstrukcije (RMSE)</span></div><div class="ap-stat"><strong id="ap-inv-residual">—</strong><span>relativno odstupanje od mjerenja</span></div><div class="ap-stat"><strong id="ap-inv-amplification">—</strong><span>najveći faktor pojačanja šuma</span></div></div>
      ${panel('Male singularne vrijednosti traže oprez','Pri izravnom invertiranju, smjer uz malu σᵢ dobiva veliki množitelj 1/σᵢ.',`<div id="ap-inv-spectrum"></div><div class="ap-legend"><span><i style="background:#8764c2"></i>zadržani dio komponente</span><span><i style="background:#e4e6ed"></i>potisnuti dio</span><span>Okomita je os logaritamska.</span></div>`)}
      <div class="ap-formula" id="ap-inv-formula"></div>
      ${steps([['b = Ax','Opišite nastanak mjerenja','Matrica A zamućuje signal. Svako opažanje nastaje kao ponderirani prosjek susjednih vrijednosti uz dodani šum.'],['UΣVᵀ','Prepoznajte osjetljive smjerove','SVD razdvaja smjerove koje mjerenje dobro prenosi i one koje snažno prigušuje. Dijeljenje malom σᵢ pojačava šum.'],['x̂','Kontrolirajte inverziju','Skraćeni SVD odbacuje osjetljive smjerove. Tihonovljeva regularizacija postupno smanjuje njihov utjecaj.']])}
      <div class="ap-insight" id="ap-inv-insight"><span><strong>Istražite:</strong> podignite k na 40 pa ga vratite prema 12. Usporedite pristajanje mjerenjima s pogreškom rekonstruiranog signala.</span></div>
      <p class="ap-caption">U ovom pokusu izvorni je signal poznat pa možemo izračunati pogrešku rekonstrukcije. Okomita se skala svakog grafa prilagođava prikazanim vrijednostima.</p>
    </div>`;
    const q=s=>host.querySelector(s);
    q('#ap-inv-truth').innerHTML=lineChart([{values:problem.truth,color:'#269783'}],{width:400,height:245,label:'Izvorni signal prije zamućenja'});
    function render(){
      const b=problem.blur.map((v,i)=>v+noiseLevel*noise[i]),out=solveInverse(problem,b,method,k,lambda);
      q('#ap-inv-k').textContent=`k = ${k}`;q('#ap-inv-noise-out').textContent=f(noiseLevel,3);q('#ap-inv-lambda-out').textContent=`λ = ${lambda<.001?lambda.toExponential(1).replace('.',','):f(lambda,3)}`;
      q('#ap-inv-rank-control').hidden=method!=='tsvd';q('#ap-inv-lambda-control').hidden=method==='tsvd';
      q('#ap-inv-observation').innerHTML=lineChart([{values:problem.blur,color:'#b4bdcc',width:2},{values:b,color:'#ce8b59',dots:true}],{width:400,height:245,label:'Zamućen signal i mjerenja s dodanim šumom'});
      q('#ap-inv-solution').innerHTML=lineChart([{values:problem.truth,color:'#269783',dash:true,width:2},{values:out.solution,color:'#7755bd',width:2.5}],{width:400,height:245,label:`Rekonstruirani i izvorni signal, ${method==='tsvd'?`rang ${k}`:`lambda ${lambda}`}`});
      q('#ap-inv-rmse').textContent=out.rmse>=100?f(out.rmse,1):f(out.rmse,3);q('#ap-inv-residual').textContent=`${f(out.residual*100,out.residual<.001?3:1)} %`;q('#ap-inv-amplification').textContent=`${f(Math.max(...out.weights),1)} ×`;
      q('#ap-inv-spectrum').innerHTML=spectrumSVG(problem.d,out.weights);
      q('#ap-inv-formula').innerHTML=method==='tsvd'?'<span class="ap-nowrap">x̂<sub>k</sub> = ∑<sub>i=1</sub><sup>k</sup> [(u<sub>i</sub><sup>T</sup>b) / σ<sub>i</sub>] v<sub>i</sub></span><small>Zadržavamo prvih k smjerova. Svaki koeficijent dijelimo pripadnom singularnom vrijednošću.</small>':'<span class="ap-nowrap">x̂<sub>λ</sub> = ∑<sub>i</sub> [σ<sub>i</sub> / (σ<sub>i</sub><sup>2</sup> + λ<sup>2</sup>)] (u<sub>i</sub><sup>T</sup>b) v<sub>i</sub></span><small>Rješenje minimizira ‖Ax − b‖² + λ²‖x‖². Veća λ snažnije prigušuje osjetljive smjerove.</small>';
      q('#ap-inv-insight').innerHTML=method==='tsvd'?'<span><strong>Istražite:</strong> podignite k na 40 pa ga vratite prema 12. Usporedite pristajanje mjerenjima s pogreškom rekonstruiranog signala.</span>':'<span><strong>Istražite:</strong> smanjite λ gotovo do nule, zatim je postupno povećavajte. Potražite ravnotežu između vjernog oblika signala i pojačavanja šuma.</span>';
    }
    q('#ap-inv-method').addEventListener('change',e=>{method=e.target.value;render();});
    q('#ap-inv-rank').addEventListener('input',e=>{k=+e.target.value;render();});
    q('#ap-inv-lambda').addEventListener('input',e=>{lambda=10**+e.target.value;render();});
    q('#ap-inv-noise').addEventListener('input',e=>{noiseLevel=+e.target.value;render();});
    q('#ap-inv-new-noise').addEventListener('click',()=>{noise=normalNoise(40,++seed);render();});
    render();
  }};
  window.SVDApplicationsInternals={completeRatings,buildLSI,searchLSI,makeInverseProblem,solveInverse,normalNoise};
})();
