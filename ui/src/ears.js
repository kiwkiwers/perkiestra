/* ears: listens to a recording, finds its strokes, its partials and its tempo, and works out the numbers of a drum that sounds like it.
   nothing of the recording is kept. used by teach, by loop and by roll */
const slow = () => new Promise((r) => setTimeout(r, 0));
function peaks(x, o0, n) {
  /* partials of one stroke: frequency, loudness at the moment of the stroke, ringing time */
  const sr = 48000,
    a = o0 + Math.round(0.01 * sr),
    N = 65536,
    len = Math.min(n - Math.round(0.01 * sr), Math.round(1.3 * sr));
  if (len < 900) return [];
  const re = new Float64Array(N),
    im = new Float64Array(N);
  for (let i = 0; i < len && i < N; i++) re[i] = (x[a + i] || 0) * (0.5 + 0.5 * Math.cos((Math.PI * i) / len));
  fft(re, im);
  const H = N / 2,
    m = new Float32Array(H);
  let top = 0;
  for (let k = 0; k < H; k++) {
    m[k] = Math.hypot(re[k], im[k]);
    if (k > 45 && k < H * 0.8 && m[k] > top) top = m[k];
  }
  const c = [],
    w = Math.max(3, Math.round((2.2 * N) / len));
  for (let k = 48; k < (16000 * N) / sr; k++) {
    if (m[k] < top * 0.0016 || m[k] < m[k - 1] || m[k] < m[k + 1]) continue;
    let l = m[k],
      r = m[k],
      ok = true;
    for (let j = 1; j <= w * 2; j++) {
      l = Math.min(l, m[k - j]);
      r = Math.min(r, m[k + j]);
      if ((m[k - j] > m[k] && j < w) || (m[k + j] > m[k] && j < w)) ok = false;
    }
    if (!ok || Math.max(l, r) > m[k] * 0.75) continue;
    const y0 = Math.log(m[k - 1] + 1e-12),
      y1 = Math.log(m[k] + 1e-12),
      y2 = Math.log(m[k + 1] + 1e-12),
      d = clampN((y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1), -0.5, 0.5);
    c.push({ f: ((k + d) * sr) / N, m: m[k] * ((k * sr) / N) ** 0.25 });
  }
  c.sort((p, q) => q.m - p.m);
  const L = c.slice(0, 84).sort((p, q) => p.f - q.f),
    out = [];
  for (let i = 0; i < L.length; i++) {
    const f = L[i].f,
      gap = Math.min(i ? f - L[i - 1].f : f, i < L.length - 1 ? L[i + 1].f - f : f),
      W = Math.round(clampN(1.6 / Math.max(gap, 16), 0.018, 0.11) * sr),
      pts = [];
    for (const t of [0.008, 0.03, 0.06, 0.1, 0.16, 0.24, 0.35, 0.5, 0.72, 1]) {
      const s = o0 + Math.round(t * sr);
      if (s + W > o0 + n) break;
      let p = 0,
        q = 0,
        g = 0;
      const c1 = Math.cos((TAU2 * f) / sr),
        s1 = Math.sin((TAU2 * f) / sr);
      let u = 1,
        v = 0;
      for (let j = 0; j < W; j++) {
        const h = 0.5 - 0.5 * Math.cos((TAU2 * (j + 0.5)) / W),
          y = x[s + j] * h;
        p += y * u;
        q -= y * v;
        g += h;
        const z = u * c1 - v * s1;
        v = u * s1 + v * c1;
        u = z;
      }
      pts.push([t + W / 2 / sr, 20 * Math.log10((2 * Math.hypot(p, q)) / g + 1e-9)]);
    }
    if (!pts.length) continue;
    let hi = -200;
    for (const p of pts.slice(0, 3)) hi = Math.max(hi, p[1]);
    const fl = Math.min(...pts.map((p) => p[1]));
    const use = [];
    let on = false;
    for (const p of pts) {
      if (!on && p[1] < hi - 1.5) continue;
      on = true;
      if (p[1] < hi - 42 || (use.length > 2 && p[1] < fl + 5)) break;
      use.push(p);
    }
    let T = 0.05,
      A = hi;
    if (use.length > 1) {
      let sx = 0,
        sy = 0,
        xx = 0,
        xy = 0;
      for (const [a1, b1] of use) {
        sx += a1;
        sy += b1;
        xx += a1 * a1;
        xy += a1 * b1;
      }
      const nn = use.length,
        k = (nn * xy - sx * sy) / (nn * xx - sx * sx);
      T = clampN(k < -1 ? -60 / k : 14, 0.018, 14);
      A = Math.min(hi + 14, (sy - k * sx) / nn);
    } else T = clampN((W / sr) * 2.2, 0.02, 0.2);
    out.push([f, 10 ** (A / 20), T]);
  }
  return out;
}
const TAU2 = Math.PI * 2,
  clampN = (x, a, b) => Math.min(b, Math.max(a, x));
/* where strokes begin */
function strokesIn(x0, sr = 48000) {
  const PAD = 4800,
    x = new Float32Array(x0.length + PAD);
  x.set(x0, PAD);
  const W = 1024,
    H = 192,
    re = new Float64Array(W),
    im = new Float64Array(W),
    n = Math.max(0, Math.floor((x.length - W) / H)),
    B = [];
  let was = null;
  const flux = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < W; k++) {
      re[k] = x[i * H + k] * (0.5 - 0.5 * Math.cos((TAU2 * k) / W));
      im[k] = 0;
    }
    fft(re, im);
    const b = new Float32Array(24);
    for (let q = 0; q < 24; q++) {
      const lo = Math.floor((W * (40 * 2 ** (q * 0.36))) / sr),
        hi = Math.max(lo + 1, Math.floor((W * (40 * 2 ** ((q + 1) * 0.36))) / sr));
      let s = 0;
      for (let k = lo; k < hi && k < W / 2; k++) s += re[k] * re[k] + im[k] * im[k];
      b[q] = Math.log10(1 + s * 300);
    }
    let f = 0;
    if (was) for (let q = 0; q < 24; q++) f += Math.max(0, b[q] - was[q]);
    flux.push(f);
    was = b;
  }
  const mx = Math.max(...flux, 1e-9),
    out = [];
  for (let i = 2; i < n - 2; i++) {
    let m = 0,
      c = 0;
    for (let j = Math.max(0, i - 28); j < Math.min(n, i + 12); j++) {
      m += flux[j];
      c++;
    }
    m /= c;
    if (flux[i] > m * 1.7 + 0.06 * mx && flux[i] >= flux[i - 1] && flux[i] > flux[i + 1]) {
      const t = i * H;
      if (out.length && t - out.at(-1).t < 0.045 * sr) {
        if (flux[i] > out.at(-1).f) {
          out.at(-1).t = t;
          out.at(-1).f = flux[i];
        }
      } else out.push({ t, f: flux[i] });
    }
  }
  for (const o of out) {
    let a = Math.max(0, o.t - 256),
      b = Math.min(x.length, o.t + W + 256),
      m = 0;
    for (let i = a; i < b; i++) m = Math.max(m, Math.abs(x[i]));
    let i = a;
    let lv = 0;
    for (let j = Math.max(0, a - 480); j < a; j++) lv = Math.max(lv, Math.abs(x[j]));
    while (i < b && Math.abs(x[i]) < Math.max(0.09 * m, Math.min(0.8 * m, lv * 1.15))) i++;
    o.t = Math.max(0, i - 60);
    o.pk = m;
  }
  for (const o of out) o.t = Math.max(0, o.t - PAD);
  return out.filter((o, i) => !i || o.t - out[i - 1].t > 0.03 * sr);
}
function level(x, a, b) {
  let m = 0;
  const W = 480;
  for (let i = a; i + W <= b; i += 240) {
    let s = 0;
    for (let j = i; j < i + W; j++) s += x[j] * x[j];
    m = Math.max(m, s / W);
  }
  return Math.sqrt(m);
}
/* teach: recordings (one to three strokes of the same drum) in, a drum of the table out */
async function teach(rec, name, E, tries = 420, tick = () => {}, stop = () => false) {
  const bodies = [],
    strokes = [],
    tm = [],
    rnd = ((s) => () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    })(11);
  let res = 0,
    rt = 0.15,
    fits = 0;
  const roles = [
    ["D", "T", "c"],
    ["T", "S", "k"],
    ["S", "k", "c"],
  ];
  for (let q = 0; q < Math.min(3, rec.length); q++) {
    let x = rec[q];
    let pk = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    if (pk < 1e-5) continue;
    const on = onset(x);
    x = x.slice(on, on + Math.round(2.6 * 48000));
    const y = new Float32Array(Math.max(x.length, 52000));
    for (let i = 0; i < x.length; i++) y[i] = x[i] / pk;
    const L = peaks(y, 96, x.length - 96);
    await slow();
    const target = heard(y, 48000, 0);
    const lowest = (L.filter((p) => p[1] > 0.05 * Math.max(...L.map((z) => z[1]), 1e-9))[0] || [120])[0],
      long = Math.max(...L.map((p) => p[2]), 0.1);
    const V = [
      [0.12, 7, 1],
      [0.01, 3, 1],
      [250, 9000, 1],
      [0.02, 40, 1],
      [0.02, 1.2, 1],
      [-0.08, 0.16],
      [0.6, 1.7, 1],
      [-0.55, 0.55],
    ];
    const make = (u) => {
      const v = u.map((z, i) => (V[i][2] ? V[i][0] * (V[i][1] / V[i][0]) ** z : V[i][0] + z * (V[i][1] - V[i][0]))),
        [ct, noise, nf, rs, r1, bend, ts, tl] = v,
        list = L.map(([f, a, T]) => {
          const w = 1 / (1 + (f * ct * 0.0011) ** 2);
          return [f, (a / Math.max(0.05, w)) * (f / lowest) ** tl, T * ts];
        });
      return {
        body: { kind: 2, f0: lowest, n: 96, load: 0, T0: 1, fd: 1, pd: 1, q0: 1, tilt: 0, bend, split: 0, dens: 0, fmax: 20000, width: 0.2, cavG: 0 },
        st: { body: 0, r: 0.5, scat: 0.1, ct, noise, nf, gain: 1 },
        res: rs,
        rt: r1,
        list,
      };
    };
    const play = (c) => E.one(c);
    const cost = (u) => {
      const c = make(u);
      return apart(target, heard(play(c), 48000, 0));
    };
    const o = cmaes([0.35, 0.45, 0.5, 0.5, 0.35, 0.33, 0.5, 0.5], 0.25, rnd);
    let k = 0,
      t0 = performance.now();
    while (k < tries) {
      o.step(cost);
      k += o.lam;
      if (performance.now() - t0 > 14) {
        tick((q + Math.min(1, k / tries)) / rec.length);
        await slow();
        t0 = performance.now();
        if (stop()) return null;
      }
    }
    const c = make(o.best.x);
    fits += o.best.f;
    const j = bodies.length;
    tm.push(c.list.map((p) => p.map((v) => +v.toPrecision(4))));
    bodies.push({ ...c.body, f0: +lowest.toFixed(2) });
    res = Math.max(res, c.res);
    rt = Math.max(rt * (j ? 1 : 0), c.rt);
    const r3 = (v) => +v.toPrecision(3),
      S = { ...c.st, body: j, ct: r3(c.st.ct), noise: r3(c.st.noise), nf: r3(c.st.nf) },
      nm = ["stroke", "second", "third"][j];
    strokes.push({ ...S, n: nm, role: roles[j][0], rate: 10 });
    if (rec.length === 1) {
      strokes.push(
        { ...S, n: "edge", role: "T", r: 0.9, ct: r3(S.ct * 0.6), nf: r3(Math.min(9000, S.nf * 1.5)), gain: 0.8, rate: 12 },
        { ...S, n: "fingers", role: "k", r: 0.8, ct: r3(S.ct * 0.75), fing: 3, fsp: 0.8, gain: 0.6, rate: 13 },
        { ...S, n: "muted", role: "c", choke: 0.72, hold: 260, gain: 0.8 },
      );
    }
  }
  if (!bodies.length) return null;
  return {
    n: name,
    of: "yours",
    how: "t",
    is: "taught from a recording. nothing of the recording is inside, only what was learned from it",
    lv: 1,
    res: +res.toPrecision(3),
    rt: +rt.toPrecision(3),
    b: bodies,
    s: strokes,
    tm,
    fit: +(fits / bodies.length).toFixed(1),
  };
}
/* loop: which strokes belong together, how fast it is, and where each one falls */
function sortStrokes(x, on, most = 5) {
  const F = on.map((o, i) => {
      const end = Math.min(x.length, i < on.length - 1 ? on[i + 1].t : x.length),
        y = new Float32Array(52000);
      for (let j = 0; j < Math.min(8160, end - o.t); j++) y[j] = x[o.t + j];
      const h = heard(y, 48000, 0),
        z = new Float32Array(4000);
      for (let j = 0; j < 1700; j++) z[576 + j] = x[o.t - 1760 + j] || 0;
      const was = i ? heard(z, 48000, 0)[1] : null;
      let m = 1e-12;
      const v = [];
      for (let t = 0; t < 3; t++)
        for (let k = 0; k < h[t].length; k += 2) {
          let e = h[t][k] + (h[t][k + 1] || 0);
          if (was) e = Math.max(e * 0.02, e - [0.9, 0.8, 0.5][t] * (was[k] + (was[k + 1] || 0)));
          m = Math.max(m, e);
          v.push(e);
        }
      return v.map((e) => Math.max(-36, 10 * Math.log10(e / m + 1e-9)));
    }),
    dist = (a, b) => {
      let s = 0;
      for (let i = 0; i < a.length; i++) s += Math.min(20, Math.abs(a[i] - b[i])) * (i < a.length / 3 ? 1.2 : i < (a.length * 2) / 3 ? 1 : 0.5);
      return s / a.length;
    };
  const G = on.map((_, i) => [i]),
    D = on.map((_, i) => on.map((_, j) => dist(F[i], F[j])));
  const link = (a, b) => {
    let s = 0;
    for (const i of a) for (const j of b) s += D[i][j];
    return s / a.length / b.length;
  };
  while (G.length > 1) {
    let b = 1e9,
      p = 0,
      q = 0;
    for (let i = 0; i < G.length; i++)
      for (let j = 0; j < i; j++) {
        const d = link(G[i], G[j]);
        if (d < b) {
          b = d;
          p = j;
          q = i;
        }
      }
    if (b > 4.6 && G.length <= most) break;
    G[p] = G[p].concat(G[q]);
    G.splice(q, 1);
  }
  return G.sort((a, b) => b.length - a.length);
}
function tempoOf(x, on, sr = 48000) {
  const dur = x.length / sr;
  let best = { s: -1e9, bpm: 120, n: 4 };
  const t = on.map((o) => (o.t - on[0].t) / sr),
    w = on.map((o) => Math.sqrt(o.pk));
  for (let n = 1; n <= 64; n++) {
    const bpm = (n * 60) / dur;
    if (bpm < 62 || bpm > 190) continue;
    for (const g of [4, 3]) {
      let s = 0,
        ws = 0;
      t.forEach((a, i) => {
        const p = ((a * bpm) / 60) * g,
          e = ((Math.abs(p - Math.round(p)) / g) * 60) / bpm;
        s += w[i] * Math.exp(-((e / 0.018) ** 2));
        ws += w[i];
      });
      s =
        s / ws -
        ((0.05 * g) / 4) * (bpm / 110) -
        0.1 * Math.abs(Math.log2(bpm / 108)) -
        ([1, 2, 3, 4, 6, 8, 12, 16, 24, 32].includes(n) ? 0 : 0.12) -
        (g === 3 ? 0.06 : 0);
      if (s > best.s) best = { s, bpm, n, g };
    }
  }
  return best;
}
/* loudness of the loudest moment, weighted as the ear does (BS.1770) */
function loudest(L, R) {
  const f = (x) => {
      const y = new Float32Array(x.length);
      let a = 0,
        b = 0,
        c = 0,
        d = 0;
      for (let i = 0; i < x.length; i++) {
        const o = 1.53512485958697 * x[i] - 2.69169618940638 * a + 1.19839281085285 * b + 1.69065929318241 * c - 0.73248077421585 * d;
        b = a;
        a = x[i];
        d = c;
        c = o;
        y[i] = o;
      }
      a = b = c = d = 0;
      for (let i = 0; i < y.length; i++) {
        const v = y[i],
          o = v - 2 * a + b + 1.99004745483398 * c - 0.99007225036621 * d;
        b = a;
        a = v;
        d = c;
        c = o;
        y[i] = o;
      }
      return y;
    },
    l = f(L),
    r = f(R);
  const top = (W) => {
    let s = 0,
      m = 0;
    for (let i = 0; i < l.length; i++) {
      s += l[i] ** 2 + r[i] ** 2;
      if (i >= W) s -= l[i - W] ** 2 + r[i - W] ** 2;
      if (s > m) m = s;
    }
    return 10 * Math.log10(m / W + 1e-12);
  };
  return Math.max(top(2880), top(19200) + 3);
}
if (typeof module !== "undefined") module.exports = { loudest, teach, peaks, strokesIn, sortStrokes, tempoOf, level };
