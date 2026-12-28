/* a small CMA-ES: finds the numbers of a drum by trying, keeping what came closest, and learning which way to go. x lives in 0..1 */
function cmaes(x0, sig, rnd) {
  const n = x0.length,
    lam = 4 + Math.floor(3 * Math.log(n)),
    mu = lam >> 1,
    w = [];
  let sw = 0;
  for (let i = 0; i < mu; i++) {
    w[i] = Math.log(mu + 0.5) - Math.log(i + 1);
    sw += w[i];
  }
  let s2 = 0;
  for (let i = 0; i < mu; i++) {
    w[i] /= sw;
    s2 += w[i] * w[i];
  }
  const me = 1 / s2,
    cc = (4 + me / n) / (n + 4 + (2 * me) / n),
    cs = (me + 2) / (n + me + 5),
    c1 = 2 / ((n + 1.3) ** 2 + me),
    cm = Math.min(1 - c1, (2 * (me - 2 + 1 / me)) / ((n + 2) ** 2 + me)),
    ds = 1 + 2 * Math.max(0, Math.sqrt((me - 1) / (n + 1)) - 1) + cs,
    chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  let m = x0.slice(),
    pc = Array(n).fill(0),
    ps = Array(n).fill(0),
    C = [...Array(n)].map((_, i) => Array.from({ length: n }, (_, j) => +(i === j))),
    A = C.map((r) => r.slice()),
    gen = 0,
    best = { f: 1e9, x: x0.slice() };
  const gs = () => {
    let u = 0;
    while (!u) u = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * rnd());
  };
  const chol = () => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= i; j++) {
        let s = C[i][j];
        for (let k = 0; k < j; k++) s -= A[i][k] * A[j][k];
        A[i][j] = i === j ? Math.sqrt(Math.max(1e-12, s)) : s / A[j][j];
      }
  };
  return {
    best,
    lam,
    step(cost) {
      const P = [];
      for (let k = 0; k < lam; k++) {
        const z = Array.from({ length: n }, gs),
          y = z.map((_, i) => {
            let s = 0;
            for (let j = 0; j <= i; j++) s += A[i][j] * z[j];
            return s;
          }),
          x = y.map((v, i) => m[i] + sig * v);
        let pen = 0;
        const xc = x.map((v) => {
          const c = Math.min(1, Math.max(0, v));
          pen += (v - c) ** 2;
          return c;
        });
        P.push({ y, z, x: xc, f: cost(xc) + pen * 4 });
      }
      P.sort((a, b) => a.f - b.f);
      if (P[0].f < best.f) {
        best.f = P[0].f;
        best.x = P[0].x.slice();
      }
      const yw = Array(n).fill(0),
        zw = Array(n).fill(0);
      for (let i = 0; i < mu; i++)
        for (let j = 0; j < n; j++) {
          yw[j] += w[i] * P[i].y[j];
          zw[j] += w[i] * P[i].z[j];
        }
      for (let j = 0; j < n; j++) m[j] += sig * yw[j];
      let l = 0;
      for (let j = 0; j < n; j++) {
        ps[j] = (1 - cs) * ps[j] + Math.sqrt(cs * (2 - cs) * me) * zw[j];
        l += ps[j] ** 2;
      }
      l = Math.sqrt(l);
      const h = l / Math.sqrt(1 - (1 - cs) ** (2 * (gen + 1))) / chi < 1.4 + 2 / (n + 1) ? 1 : 0;
      for (let j = 0; j < n; j++) pc[j] = (1 - cc) * pc[j] + h * Math.sqrt(cc * (2 - cc) * me) * yw[j];
      for (let i = 0; i < n; i++)
        for (let j = 0; j <= i; j++) {
          let s = 0;
          for (let k = 0; k < mu; k++) s += w[k] * P[k].y[i] * P[k].y[j];
          C[i][j] = C[j][i] = (1 - c1 - cm) * C[i][j] + c1 * pc[i] * pc[j] + cm * s;
        }
      sig = Math.min(0.6, sig * Math.exp((cs / ds) * (l / chi - 1)));
      gen++;
      chol();
      return best;
    },
  };
}
/* how far one stroke is from another, as the ear sorts it: energy in third octaves, in five stretches of time, in dB */
const EAR = {};
function fft(re, im) {
  const n = re.length;
  if (!EAR[n]) {
    const c = new Float64Array(n / 2),
      s = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      c[i] = Math.cos((6.283185307179586 * i) / n);
      s[i] = -Math.sin((6.283185307179586 * i) / n);
    }
    EAR[n] = [c, s];
  }
  const [c, s] = EAR[n];
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let L = 2; L <= n; L <<= 1) {
    const h = L >> 1,
      k = n / L;
    for (let i = 0; i < n; i += L)
      for (let j = 0, q = 0; j < h; j++, q += k) {
        const a = i + j,
          b = a + h,
          x = re[b] * c[q] - im[b] * s[q],
          y = re[b] * s[q] + im[b] * c[q];
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
}
const SPANS = [
    [0, 0.012],
    [0.012, 0.05],
    [0.05, 0.17],
    [0.17, 0.45],
    [0.45, 1],
  ],
  EDGE = [];
for (let f = 44.5; f < 17000; f *= 2 ** (1 / 3)) EDGE.push(f);
function onset(x, sr = 48000) {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  let i = 0;
  while (i < x.length && Math.abs(x[i]) < 0.05 * m) i++;
  return Math.max(0, i - Math.round(0.002 * sr));
}
function heard(x, sr = 48000, from = onset(x, sr)) {
  const o = [];
  for (const [a, b] of SPANS) {
    const i0 = from + Math.round(a * sr),
      n = Math.round((b - a) * sr),
      N = 1 << Math.max(11, Math.ceil(Math.log2(n))),
      re = new Float64Array(N),
      im = new Float64Array(N),
      tp = Math.min(n >> 2, 240);
    for (let i = 0; i < n; i++) {
      const w = i < tp ? 0.5 - 0.5 * Math.cos((Math.PI * i) / tp) : i > n - tp ? 0.5 - 0.5 * Math.cos((Math.PI * (n - i)) / tp) : 1;
      re[i] = (x[i0 + i] || 0) * (a === 0 && i < tp ? 1 : w);
    }
    fft(re, im);
    const r = [];
    for (let k = 0; k < EDGE.length - 1; k++) {
      let l = (EDGE[k] * N) / sr,
        h = (EDGE[k + 1] * N) / sr,
        s = 0;
      const lo = Math.floor(l),
        hi = Math.min(N / 2, Math.ceil(h));
      for (let q = lo; q <= hi; q++) {
        const u = Math.max(0, Math.min(h, q + 0.5) - Math.max(l, q - 0.5));
        if (u > 0) s += u * (re[q] * re[q] + im[q] * im[q]);
      }
      r.push(s / N / n);
    }
    o.push(r);
  }
  return o;
}
const WT = [1, 1.1, 1, 0.7, 0.4];
function apart(A, B) {
  let ma = 1e-15,
    mb = 1e-15,
    sa = 0,
    sb = 0;
  A.forEach((r, t) =>
    r.forEach((v, k) => {
      sa += v * (SPANS[t][1] - SPANS[t][0]);
      sb += B[t][k] * (SPANS[t][1] - SPANS[t][0]);
    }),
  );
  const g = sa / (sb + 1e-20);
  for (const r of A) for (const v of r) ma = Math.max(ma, v);
  let d = 0,
    w = 0;
  const fl = ma * 1e-5;
  A.forEach((r, t) =>
    r.forEach((v, k) => {
      const a = 10 * Math.log10(v + fl),
        b = 10 * Math.log10(B[t][k] * g + fl),
        near = Math.max(a, b) - 10 * Math.log10(ma),
        q = WT[t] * Math.max(0, 1 + near / 48) * (k < 2 ? 0.6 : 1);
      d += q * Math.min(30, Math.abs(a - b));
      w += q;
    }),
  );
  return d / w;
}
if (typeof module !== "undefined") module.exports = { cmaes, heard, apart, onset, fft };
