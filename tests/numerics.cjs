'use strict';
const assert = require('node:assert/strict');
const M = require('../js/math.js');
const rng = M.seededRandom(2026);
const randomMatrix = (m, n) => Array.from({length: m}, () => Array.from({length: n}, () => M.normal(rng)));
const difference = (A, B) => A.map((r, i) => r.map((a, j) => a - B[i][j]));

function orthogonality(Q) {
  const gram = M.multiply(M.transpose(Q), Q);
  return Math.max(...gram.flatMap((r, i) => r.map((a, j) => Math.abs(a - Number(i === j)))));
}

function checkSVD(label, A, relativeTolerance = 3e-11) {
  const d = M.svd(A);
  const error = M.normF(difference(A, M.reconstruct(d))) / (M.normF(A) || 1);
  assert(error < relativeTolerance, `${label}: reconstruction error ${error}`);
  assert(orthogonality(d.U) < 2e-10, `${label}: U orthogonality`);
  assert(orthogonality(d.V) < 2e-10, `${label}: V orthogonality`);
  assert.equal(d.U.length, A.length);
  assert.equal(d.V.length, A[0].length);
  assert.equal(d.s.length, Math.min(A.length, A[0].length));
  for (let j = 1; j < d.s.length; j++) assert(d.s[j - 1] >= d.s[j] && d.s[j] >= 0);
  for (const k of [0, 1, Math.floor(d.s.length / 2), d.s.length]) {
    const actual = M.normF(difference(A, M.reconstruct(d, k)));
    const expected = Math.hypot(...d.s.slice(k));
    assert(Math.abs(actual - expected) / (M.normF(A) || 1) < relativeTolerance,
      `${label}: rank-${k} residual ${actual} != tail energy ${expected}`);
  }
  console.log(`${label}: error=${error.toExponential(2)}, sweeps=${d.sweeps}, rank=${d.rank}`);
  return d;
}

checkSVD('tall 19×7', randomMatrix(19, 7));
checkSVD('wide 7×19', randomMatrix(7, 19));
checkSVD('square 15×15', randomMatrix(15, 15));
checkSVD('zero 9×6', Array.from({length: 9}, () => Array(6).fill(0)));
checkSVD('zero wide 6×9', Array.from({length: 6}, () => Array(9).fill(0)));
checkSVD('rank-one', [[1, 2, 3], [2, 4, 6], [3, 6, 9], [4, 8, 12]]);
const lowrank = M.multiply(randomMatrix(23, 3), randomMatrix(3, 15));
assert.equal(checkSVD('rank-three 23×15', lowrank).rank, 3);
checkSVD('singleton', [[-5]]);
checkSVD('row', [[3, -4, 2, 0]]);
checkSVD('column', [[3], [-4], [2], [0]]);
checkSVD('small scale', randomMatrix(13, 8).map(r => r.map(a => a * 1e-180)));
checkSVD('large scale', randomMatrix(13, 8).map(r => r.map(a => a * 1e180)));
const ill = [[1, 1e-6, 0], [0, 1e-8, 0], [0, 0, 1e-12]];
const di = checkSVD('separated singular values', ill);
assert(Math.abs(di.s[2] / 1e-12 - 1) < 1e-10);

const C = [[4, 1.2, -0.5], [1.2, 2, 0.8], [-0.5, 0.8, 3]];
const eig = M.eigenSym(C);
assert(orthogonality(eig.vectors) < 1e-12);
for (let k = 0; k < 3; k++) {
  const v = eig.vectors.map(row => row[k]);
  const cv = M.matVec(C, v);
  assert(Math.hypot(...cv.map((x, i) => x - eig.values[k] * v[i])) < 1e-12);
}
assert.deepEqual(M.eigenSym([[0, 0], [0, 0]]).values, [0, 0]);
assert.deepEqual(M.eigenSym([[5]]).values, [5]);
assert.throws(() => M.svd([[1, 2], [3]]));
assert.throws(() => M.svd([[NaN]]));
assert.throws(() => M.eigenSym([[1, 2], [3, 4]]));

const image = randomMatrix(96, 96);
const before = performance.now();
checkSVD('96×96 performance', image);
console.log(`96×96 decomposition and verification: ${(performance.now() - before).toFixed(0)} ms`);
console.log('All numerical checks passed.');
