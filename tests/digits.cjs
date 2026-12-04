/* Run with: node tests/digits.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../data/digits-data.js');
require('../js/digits.js');
const D = global.SVDDigitData;
const api = global.SVDDigits;
const H = JSON.parse(fs.readFileSync(path.join(__dirname, 'digits-holdout.json'), 'utf8'));
assert.equal(D.trainingCount, 1347);
assert.equal(D.testCount, 450);
assert.equal(new Set(H.trainingIndices).size, D.trainingCount);
const trainIndices = new Set(H.trainingIndices);
assert.ok(H.indices.every(i => !trainIndices.has(i)), 'Training and holdout must be disjoint');
assert.deepEqual(api.normalize(Array(64).fill(0), 8, 8), Array(64).fill(0));
assert.ok(D.samples.every(s => H.indices.includes(s.index)), 'All clickable examples are held-out');
for (const model of D.models) {
  for (let i = 0; i < D.maxRank; i++) {
    for (let j = 0; j < D.maxRank; j++) {
      const inner = model.basis[i].reduce((s, v, k) => s + v * model.basis[j][k], 0);
      assert.ok(Math.abs(inner - (i === j ? 1 : 0)) < 1e-6, 'Orthonormal singular vectors');
    }
  }
}
const X = H.raw.map(a => api.normalize(a.map(v => v / 16), 8, 8));
for (const rank of [1, 12, 24]) {
  const predictions = X.map(x => api.classify(x, rank).prediction);
  const correct = predictions.filter((p, i) => p === H.labels[i]).length;
  assert.equal(correct, D.evaluation[rank - 1].correct, `Held-out accuracy for k=${rank}`);
  if (rank === D.defaultRank) assert.deepEqual(predictions, H.expected, 'JS and NumPy predictions agree');
  console.log(`k=${rank}: ${correct}/${H.labels.length}`);
}
// Upsampling with exact integer blocks gives the same area-normalized input,
// matching the sample rendering path of the actual drawing canvas.
for (const sample of D.samples.slice(0, 3)) {
  const pixels = sample.pixels.map(v => v / 16);
  const large = Array.from({length: 80 * 80}, (_, i) => pixels[Math.floor(Math.floor(i / 80) / 10) * 8 + Math.floor((i % 80) / 10)]);
  const smallNorm = api.normalize(pixels, 8, 8), largeNorm = api.normalize(large, 80, 80);
  assert.ok(smallNorm.every((v, i) => Math.abs(v - largeNorm[i]) < 1e-10), 'Pad and dataset resampling agree');
}
// The projection residual decreases as more orthonormal patterns are kept.
for (const rank of [1, 2, 4, 8, 12, 24]) {
  const c = api.classify(X[0], rank);
  const full = api.classify(X[0], 24);
  assert.ok(c.results.every((r, i) => r.residual >= full.results[i].residual - 1e-9));
}
console.log('Digit model, normalization, held-out split and projection checks passed.');
