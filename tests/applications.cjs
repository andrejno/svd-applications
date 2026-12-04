/* Numerical regression checks for the three application modules.
 * Run from any directory: node tests/applications.cjs
 */
'use strict';
const assert = require('node:assert/strict');
global.window = global;
require('../js/math.js');
require('../js/applications.js');
const {completeRatings, buildLSI, searchLSI, makeInverseProblem, solveInverse, normalNoise} = SVDApplicationsInternals;
let checks = 0;
function test(name, fn) { fn(); checks++; console.log('PASS', name); }
function finite(values) { assert(values.flat(Infinity).every(Number.isFinite)); }
function close(a,b,tol=1e-10) { assert(Math.abs(a-b) <= tol, `${a} differs from ${b}`); }
const base = [
  [5,4,5,null,1,2,null,2], [4,null,5,4,2,1,2,null],
  [1,2,null,2,5,4,5,null], [2,1,2,null,4,5,null,5],
  [4,5,null,5,2,null,2,1], [2,null,1,2,4,5,4,null]
];
test('Ratings retain observations and predict only within the rating scale at every selectable rank', () => {
  const R = [...base, [5,null,4,null,1,null,null,null]];
  const original = JSON.stringify(R);
  for (const k of [1,2,3,4]) {
    const model = completeRatings(R,k);
    finite(model.predictions);
    assert(Number.isFinite(model.rmse));
    R.forEach((row,i) => row.forEach((v,j) => {
      assert(model.predictions[i][j] >= 1 && model.predictions[i][j] <= 5);
      if (v !== null) close(model.predictions[i][j],v);
    }));
  }
  assert.equal(JSON.stringify(R), original, 'The observations were mutated');
});
test('Ratings handle no personal ratings, one rating, every film rated, and an empty observation set', () => {
  for (const personal of [Array(8).fill(null), [5,null,null,null,null,null,null,null], [1,2,3,4,5,4,3,2]]) {
    for (const k of [1,4]) finite(completeRatings([...base,personal],k).predictions);
  }
  const empty = completeRatings(Array.from({length:3}, () => Array(4).fill(null)),2);
  empty.predictions.flat().forEach(x => close(x,3));
  close(empty.rmse,0);
});
test('Changing personal taste changes the predicted unobserved films', () => {
  const space=completeRatings([...base,[5,null,4,null,1,null,null,null]],2).predictions[6];
  const drama=completeRatings([...base,[1,null,2,null,5,null,null,null]],2).predictions[6];
  assert(space[1] > drama[1]+1, 'Science-fiction preference should raise the unobserved Mars rating');
  assert(drama[7] > space[7]+1, 'Drama preference should raise the unobserved Pisma rating');
});
const lsi=buildLSI();
test('LSI produces actual latent retrieval without literal word overlap', () => {
  const results=searchLSI(lsi,'planet',3).results;
  const expanded=results.find(x => x.doc.title === 'Pametne letjelice');
  close(expanded.raw,0);
  assert(expanded.score > .99);
  assert(results.slice(0,3).includes(expanded));
});
test('Empty, numeric, punctuation-only, and unknown queries have no invented results', () => {
  for (const query of ['', '   ', '123456', '?!...', 'nepoznato']) {
    const result=searchLSI(lsi,query,3);
    assert.equal(result.results.length,0);
    finite(result.latent);
  }
});
test('Query normalization and partially unknown queries preserve known evidence', () => {
  const plain=searchLSI(lsi,'planet',3),inflected=searchLSI(lsi,'PLANETI',3),mixed=searchLSI(lsi,'planet nepoznato',3);
  assert.deepEqual(plain.results.map(x=>x.score),inflected.results.map(x=>x.score));
  assert.deepEqual(plain.results.map(x=>x.score),mixed.results.map(x=>x.score));
  assert.deepEqual(mixed.unknown,['nepoznato']);
  assert(searchLSI(lsi,'plaži',3).results[0].doc.topic === 2);
});
test('A query removed by rank truncation returns an explicit empty-projection state', () => {
  const result=searchLSI(lsi,'more',1);
  assert.equal(result.projectedOut,true);
  assert.equal(result.results.length,0);
  assert(searchLSI(lsi,'more',3).results[0].doc.topic === 2);
});
test('All search rank extremes yield finite bounded cosine scores', () => {
  for(const k of [1,2,3,9]) for(const query of ['planet','lopta','more','robot planet lopta']) {
    const result=searchLSI(lsi,query,k);
    result.results.forEach(x => { assert(Number.isFinite(x.score)); assert(x.score>=-1 && x.score<=1); });
    finite(result.latent);
  }
});
const problem=makeInverseProblem(), noise=normalNoise(40,42);
const measured=problem.blur.map((v,i)=>v+.02*noise[i]);
test('Noiseless full-rank inversion recovers the known signal', () => {
  const result=solveInverse(problem,problem.blur,'tsvd',40,.03);
  assert(result.rmse<1e-7);
  assert(result.residual<1e-9);
});
test('Full inversion fits noisy measurements but strongly amplifies noise', () => {
  const regular=solveInverse(problem,measured,'tsvd',12,.03);
  const full=solveInverse(problem,measured,'tsvd',40,.03);
  assert(regular.rmse<.05);
  assert(full.rmse>regular.rmse*100);
  assert(full.residual<1e-8);
  let previous=Infinity;
  for(const k of [1,6,12,20,40]) {
    const result=solveInverse(problem,measured,'tsvd',k,.03);
    assert(result.residual<=previous+1e-10, 'TSVD measurement residual must decrease as directions are added');
    previous=result.residual;
  }
});
test('Noise and regularization slider endpoints remain finite', () => {
  for(const amount of [0,.10]) {
    const b=problem.blur.map((v,i)=>v+amount*noise[i]);
    for(const k of [1,40]) {
      const out=solveInverse(problem,b,'tsvd',k,.03);
      finite([out.solution,out.weights,out.rmse,out.residual]);
    }
    for(const lambda of [1e-5,1]) {
      const out=solveInverse(problem,b,'tikhonov',12,lambda);
      finite([out.solution,out.weights,out.rmse,out.residual]);
    }
  }
});
test('Increasing Tikhonov regularization reduces every inverse weight', () => {
  const weak=solveInverse(problem,measured,'tikhonov',12,.001);
  const strong=solveInverse(problem,measured,'tikhonov',12,.1);
  weak.weights.forEach((w,i) => assert(strong.weights[i]<=w));
  assert(strong.solution.reduce((s,x)=>s+x*x,0)<weak.solution.reduce((s,x)=>s+x*x,0));
});
console.log(`All ${checks} application regression checks passed.`);
