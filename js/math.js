/* SVD laboratorij — small, dependency-free numerical routines.
 * Matrices are arrays of rows. Columns of U and V are singular vectors.
 * The one-sided Jacobi algorithm works directly on A (not on A^T A).
 */
(function (root) {
  'use strict';

  const EPS = Number.EPSILON;

  function shape(A) {
    if (!A || !A.length || !A[0] || !A[0].length) {
      throw new Error('Matrica mora imati barem jedan redak i jedan stupac.');
    }
    const m = A.length, n = A[0].length;
    for (let i = 0; i < m; i++) {
      if (!A[i] || A[i].length !== n) throw new Error('Redci matrice moraju biti jednake duljine.');
      for (let j = 0; j < n; j++) {
        if (!Number.isFinite(A[i][j])) throw new Error('Elementi matrice moraju biti konačni brojevi.');
      }
    }
    return [m, n];
  }

  function zeros(m, n) { return Array.from({ length: m }, () => Array(n).fill(0)); }

  function transpose(A) {
    const m = A.length, n = A[0].length;
    return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => A[i][j]));
  }

  function dot(a, b) {
    if (a.length !== b.length) throw new Error('Vektori moraju biti jednake duljine.');
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function matVec(A, x) {
    if (A[0].length !== x.length) throw new Error('Dimenzije matrice i vektora nisu usklađene.');
    return A.map(row => dot(row, x));
  }

  function multiply(A, B) {
    const m = A.length, p = A[0].length, n = B[0].length;
    if (B.length !== p) throw new Error('Dimenzije matrica nisu usklađene.');
    const C = zeros(m, n);
    for (let i = 0; i < m; i++) {
      for (let k = 0; k < p; k++) {
        const aik = A[i][k];
        for (let j = 0; j < n; j++) C[i][j] += aik * B[k][j];
      }
    }
    return C;
  }

  // Scaled sum of squares avoids avoidable overflow/underflow.
  function normF(A) {
    let scale = 0, sum = 1;
    for (const row of A) {
      for (const value of row) {
        const a = Math.abs(value);
        if (a === 0) continue;
        if (a > scale) { sum = 1 + sum * (scale / a) ** 2; scale = a; }
        else sum += (a / scale) ** 2;
      }
    }
    return scale === 0 ? 0 : scale * Math.sqrt(sum);
  }

  function orthogonalCompletion(columns, size) {
    // Two Gram–Schmidt passes keep the zero-singular-value columns orthogonal.
    const out = new Float64Array(size);
    let best = null, bestNorm = -1;
    for (let axis = 0; axis < size; axis++) {
      out.fill(0); out[axis] = 1;
      for (let pass = 0; pass < 2; pass++) {
        for (const col of columns) {
          let projection = 0;
          for (let i = 0; i < size; i++) projection += out[i] * col[i];
          for (let i = 0; i < size; i++) out[i] -= projection * col[i];
        }
      }
      let n2 = 0;
      for (let i = 0; i < size; i++) n2 += out[i] * out[i];
      if (n2 > bestNorm) { bestNorm = n2; best = out.slice(); }
      if (n2 > 0.25) break;
    }
    const n = Math.sqrt(bestNorm);
    for (let i = 0; i < size; i++) best[i] /= n;
    return best;
  }

  function svd(A, options) {
    const [m, n] = shape(A);
    if (m < n) {
      const d = svd(transpose(A), options);
      return { U: d.V, V: d.U, s: d.s, rank: d.rank, sweeps: d.sweeps, converged: d.converged };
    }
    const tolerance = options && options.tolerance !== undefined ? options.tolerance : 1e-12;
    const maxSweeps = options && options.maxSweeps !== undefined ? options.maxSweeps : 100;
    if (!(tolerance > 0) || !(maxSweeps > 0)) throw new Error('Neispravne postavke SVD-a.');

    let scale = 0;
    for (const row of A) for (const a of row) scale = Math.max(scale, Math.abs(a));
    const B = Array.from({ length: n }, (_, j) => Float64Array.from(A, row => scale ? row[j] / scale : 0));
    const R = Array.from({ length: n }, (_, j) => Float64Array.from({ length: n }, (_, i) => i === j ? 1 : 0));

    let sweeps = 0, converged = scale === 0 || n === 1;
    if (!converged) {
      for (; sweeps < maxSweeps; sweeps++) {
        let changed = false;
        for (let p = 0; p < n - 1; p++) {
          const bp = B[p], rp = R[p];
          for (let q = p + 1; q < n; q++) {
            const bq = B[q], rq = R[q];
            let alpha = 0, beta = 0, gamma = 0;
            for (let i = 0; i < m; i++) {
              alpha += bp[i] * bp[i]; beta += bq[i] * bq[i]; gamma += bp[i] * bq[i];
            }
            if (alpha === 0 || beta === 0 || Math.abs(gamma) <= tolerance * Math.sqrt(alpha) * Math.sqrt(beta)) continue;
            const zeta = (beta - alpha) / (2 * gamma);
            // This form remains stable for very different column norms.
            const t = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.hypot(1, zeta));
            const c = 1 / Math.hypot(1, t), s = c * t;
            if (s === 0) continue;
            for (let i = 0; i < m; i++) {
              const a = bp[i], b = bq[i];
              bp[i] = c * a - s * b; bq[i] = s * a + c * b;
            }
            for (let i = 0; i < n; i++) {
              const a = rp[i], b = rq[i];
              rp[i] = c * a - s * b; rq[i] = s * a + c * b;
            }
            changed = true;
          }
        }
        if (!changed) { converged = true; sweeps++; break; }
      }
    }
    if (!converged) throw new Error('SVD nije konvergirao. Pokušajte s manjom matricom.');

    const norms = B.map(col => Math.hypot(...col));
    const order = Array.from({ length: n }, (_, j) => j).sort((a, b) => norms[b] - norms[a]);
    const cutoff = (norms[order[0]] || 0) * Math.max(m, n) * EPS;
    const s = [], left = [], right = [];
    let rank = 0;
    for (const j of order) {
      const nonzero = norms[j] > cutoff;
      s.push(nonzero ? norms[j] * scale : 0);
      if (nonzero) {
        left.push(Float64Array.from(B[j], a => a / norms[j]));
        rank++;
      } else left.push(orthogonalCompletion(left, m));
      right.push(R[j]);
    }
    return {
      U: Array.from({ length: m }, (_, i) => left.map(col => col[i])),
      V: Array.from({ length: n }, (_, i) => right.map(col => col[i])),
      s, rank, sweeps, converged
    };
  }

  function reconstruct(d, k) {
    const count = k === undefined ? d.s.length : Math.max(0, Math.min(d.s.length, Math.floor(k)));
    const m = d.U.length, n = d.V.length, A = zeros(m, n);
    for (let t = 0; t < count; t++) {
      const sigma = d.s[t];
      if (sigma === 0) continue;
      for (let i = 0; i < m; i++) {
        const coeff = d.U[i][t] * sigma;
        for (let j = 0; j < n; j++) A[i][j] += coeff * d.V[j][t];
      }
    }
    return A;
  }

  // Symmetric Jacobi eigensolver. Eigenvectors are columns, sorted by eigenvalue.
  function eigenSym(A) {
    const [n, cols] = shape(A);
    if (n !== cols) throw new Error('Matrica mora biti kvadratna.');
    let scale = 0;
    for (const row of A) for (const a of row) scale = Math.max(scale, Math.abs(a));
    const B = A.map(row => row.map(a => scale ? a / scale : 0));
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      if (Math.abs(B[i][j] - B[j][i]) > 1e-10) throw new Error('Matrica mora biti simetrična.');
      B[i][j] = B[j][i] = (B[i][j] + B[j][i]) / 2;
    }
    const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
    let converged = n === 1 || scale === 0;
    for (let sweep = 0; sweep < 100 && !converged; sweep++) {
      let maxOff = 0;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        const apq = B[p][q];
        maxOff = Math.max(maxOff, Math.abs(apq));
        if (Math.abs(apq) < 8 * EPS) continue;
        const zeta = (B[q][q] - B[p][p]) / (2 * apq);
        const t = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.hypot(1, zeta));
        const c = 1 / Math.hypot(1, t), s = c * t;
        const app = B[p][p], aqq = B[q][q];
        B[p][p] = app - t * apq;
        B[q][q] = aqq + t * apq;
        B[p][q] = B[q][p] = 0;
        for (let i = 0; i < n; i++) {
          if (i !== p && i !== q) {
            const a = B[i][p], b = B[i][q];
            B[i][p] = B[p][i] = c * a - s * b;
            B[i][q] = B[q][i] = s * a + c * b;
          }
          const a = V[i][p], b = V[i][q];
          V[i][p] = c * a - s * b;
          V[i][q] = s * a + c * b;
        }
      }
      converged = maxOff < 8 * EPS;
    }
    if (!converged) throw new Error('Izračun svojstvenih vrijednosti nije konvergirao.');
    const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => B[j][j] - B[i][i]);
    return { values: order.map(i => B[i][i] * scale), vectors: V.map(row => order.map(j => row[j])) };
  }

  function seededRandom(seed) {
    let state = Number(seed) >>> 0;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normal(rng) {
    const random = rng || Math.random;
    const u = Math.max(Number.MIN_VALUE, random());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
  }

  root.SVDMath = Object.freeze({ svd, reconstruct, transpose, multiply, normF, dot, matVec, eigenSym, seededRandom, normal });
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SVDMath;
})(typeof globalThis !== 'undefined' ? globalThis : window);
