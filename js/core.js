/* Shared presentation helpers. All computation stays in the browser. */
(() => {
  'use strict';
  window.SVDModules = window.SVDModules || {};
  const colors = {blue:'#4361ee',mint:'#13856d',amber:'#d79a2b',ink:'#18233d',muted:'#8290a7',line:'#e7ecf4',red:'#d76870'};
  const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=(n,d=1)=>Number.isFinite(n)?n.toLocaleString('hr-HR',{maximumFractionDigits:d,minimumFractionDigits:d}):'—';
  function steps(items){return '<section class="method"><h3 class="section-title">Kako SVD rješava zadatak?</h3><div class="method-grid">'+items.map((s,i)=>`<article class="step"><span class="step-label">${i+1}</span><h4>${s.title}</h4>${s.visual?`<span class="step-visual">${s.visual}</span>`:''}<p>${s.text}</p></article>`).join('')+'</div></section>';}
  function challenge(question, options, correctIndex, explanation){return `<section class="quiz" data-correct="${correctIndex}"><span class="eyebrow">PROVJERITE INTUICIJU</span><h3>${question}</h3><div class="quiz-options">${options.map((s,i)=>`<button data-option="${i}">${s}</button>`).join('')}</div><div class="quiz-feedback" aria-live="polite" data-explanation="${esc(explanation)}"></div></section>`;}
  function wireQuizzes(host){host.querySelectorAll('.quiz').forEach(q=>q.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{q.querySelectorAll('button').forEach(x=>{x.className='';x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');const ok=+b.dataset.option===+q.dataset.correct;b.classList.add(ok?'correct':'incorrect');q.querySelector('.quiz-feedback').textContent=(ok?'Tako je. ':'Pokušajte ponovno. ')+(ok?q.querySelector('.quiz-feedback').dataset.explanation:'Promatrajte što se mijenja u pokusu.');}));}
  function gray(canvas,A,opts={}){
    const h=A.length,w=A[0].length;canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h);
    let mx=opts.max||255;
    if(opts.signed)mx=Math.max(...A.flat().map(Math.abs))||1;
    for(let i=0;i<h;i++)for(let j=0;j<w;j++){
      const z=A[i][j],k=4*(i*w+j);
      if(opts.signed){const t=Math.max(-1,Math.min(1,z/mx));const a=Math.abs(t);const c=t>=0?[67,97,238]:[216,154,43];for(let q=0;q<3;q++)im.data[k+q]=Math.round(247*(1-a)+c[q]*a);}
      else if(opts.heat){const v=Math.min(1,Math.abs(z)/mx);im.data[k]=Math.round(245*(1-v)+67*v);im.data[k+1]=Math.round(247*(1-v)+97*v);im.data[k+2]=Math.round(252*(1-v)+238*v);}
      else{const v=Math.max(0,Math.min(255,z*255/mx));im.data[k]=im.data[k+1]=im.data[k+2]=v;}
      im.data[k+3]=255;
    }ctx.putImageData(im,0,0);
  }
  function spectrum(canvas,s,k,log=true){
    const w=900,h=120;canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.clearRect(0,0,w,h);
    const pad=8,bottom=100,top=10,n=s.length,bw=(w-2*pad)/n,max=log?Math.log1p(s[0]):s[0];
    for(let i=0;i<n;i++){const val=log?Math.log1p(Math.max(0,s[i])):s[i],bh=(bottom-top)*val/(max||1);c.fillStyle=i<k?colors.blue:'#dfe5f1';c.fillRect(pad+i*bw,bottom-bh,Math.max(1,bw-2),bh);}
    c.strokeStyle=colors.line;c.beginPath();c.moveTo(pad,bottom+.5);c.lineTo(w-pad,bottom+.5);c.stroke();
    c.font='13px system-ui';c.fillStyle=colors.muted;c.textAlign='left';c.fillText('1',pad,h-3);c.textAlign='right';c.fillText(String(n),w-pad,h-3);
  }
  function mse(A,B){let s=0;for(let i=0;i<A.length;i++)for(let j=0;j<A[0].length;j++)s+=(A[i][j]-B[i][j])**2;return s/(A.length*A[0].length);}
  function svgPlot(series,opts={}){
    const w=760,h=opts.height||280,pl=48,pr=18,pt=22,pb=37;
    const vals=series.flatMap(s=>s.values);let ymin=opts.ymin??Math.min(...vals),ymax=opts.ymax??Math.max(...vals);if(ymax-ymin<1e-8){ymin-=1;ymax+=1;}const range=ymax-ymin;ymin-=.08*range;ymax+=.08*range;
    const n=Math.max(...series.map(s=>s.values.length)),X=i=>pl+(w-pl-pr)*i/(n-1),Y=y=>pt+(h-pt-pb)*(ymax-y)/(ymax-ymin);
    let out=`<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label||'Usporedba signala')}">`;
    for(let j=0;j<5;j++){const v=ymin+(ymax-ymin)*j/4,y=Y(v);out+=`<line x1="${pl}" x2="${w-pr}" y1="${y}" y2="${y}" stroke="${colors.line}"/><text x="${pl-9}" y="${y+4}" font-size="11" fill="${colors.muted}" text-anchor="end">${fmt(v,1)}</text>`;}
    for(let j=0;j<=4;j++){const ix=Math.round((n-1)*j/4),x=X(ix);out+=`<text x="${x}" y="${h-10}" font-size="11" fill="${colors.muted}" text-anchor="middle">${ix+1}</text>`;}
    for(const s of series){const path=s.values.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');out+=`<path d="${path}" fill="none" stroke="${s.color||colors.blue}" stroke-width="${s.width||2.5}" ${s.dash?'stroke-dasharray="6 5"':''} opacity="${s.opacity||1}" stroke-linejoin="round"/>`;}
    out+='</svg>';return out;
  }
  function heatmap(A,{cell=24,labelsX=[],labelsY=[],signed=false,title='Matrica'}={}){
    const m=A.length,n=A[0].length,l=labelsY.length?70:5,t=labelsX.length?30:5,w=l+n*cell+5,h=t+m*cell+5,max=Math.max(...A.flat().map(Math.abs),1e-15);let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">`;
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){let v=A[i][j]/max;const color=signed&&v<0?[216,154,43]:[67,97,238];v=Math.abs(v);const fill=color.map(x=>Math.round(247*(1-v)+x*v));s+=`<rect x="${l+j*cell}" y="${t+i*cell}" width="${cell-2}" height="${cell-2}" rx="2" fill="rgb(${fill.join(',')})"><title>${i+1}, ${j+1}: ${fmt(A[i][j],2)}</title></rect>`;}
    labelsY.forEach((v,i)=>s+=`<text x="${l-7}" y="${t+(i+.65)*cell}" text-anchor="end" font-size="11" fill="${colors.muted}">${esc(v)}</text>`);
    labelsX.forEach((v,j)=>s+=`<text x="${l+(j+.45)*cell}" y="18" text-anchor="middle" font-size="11" fill="${colors.muted}">${esc(v)}</text>`);return s+'</svg>';
  }
  function debounce(fn,ms=90){let t;return(...args)=>{clearTimeout(t);t=setTimeout(()=>fn(...args),ms);};}
  window.SVDUI={colors,esc,fmt,steps,challenge,wireQuizzes,gray,spectrum,mse,svgPlot,heatmap,debounce,formula:(html)=>`<div class="formula">${html}</div>`,insight:(text)=>`<div class="insight">${text}</div>`};
})();
