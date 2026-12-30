/* part of app.js: the workshop. a drum made of materials, sizes and ways of playing, its picture, and the bench it is played on */

/* ---------- how a drum looks: flat shapes, from the side. lines and curves in centimetres, the middle of the skin is 0 0 ---------- */
const SHAPED = {
  barrel: (w, d) => [["M", -w / 2, 0], ["Q", -w * 0.66, d / 2, -w * 0.44, d], ["L", w * 0.44, d], ["Q", w * 0.66, d / 2, w / 2, 0], ["Z"]],
  tube: (w, d) => [["M", -w / 2, 0], ["L", -w / 2, d], ["L", w / 2, d], ["L", w / 2, 0], ["Z"]],
  frame: (w, d) => [["M", -w / 2, 0], ["L", -w / 2, d], ["L", w / 2, d], ["L", w / 2, 0], ["Z"]],
  kettle: (w, d) => [["M", -w / 2, 0], ["C", -w / 2, d * 0.62, -w * 0.3, d, 0, d], ["C", w * 0.3, d, w / 2, d * 0.62, w / 2, 0], ["Z"]],
  goblet: (w, d) => [
    ["M", -w / 2, 0],
    ["C", -w / 2, d * 0.3, -w * 0.21, d * 0.36, -w * 0.21, d * 0.52],
    ["C", -w * 0.21, d * 0.72, -w * 0.33, d * 0.86, -w * 0.34, d],
    ["L", w * 0.34, d],
    ["C", w * 0.33, d * 0.86, w * 0.21, d * 0.72, w * 0.21, d * 0.52],
    ["C", w * 0.21, d * 0.36, w / 2, d * 0.3, w / 2, 0],
    ["Z"],
  ],
  glass: (w, d) => [
    ["M", -w / 2, 0],
    ["C", -w / 2, d * 0.3, -w * 0.2, d * 0.32, -w * 0.2, d / 2],
    ["C", -w * 0.2, d * 0.68, -w / 2, d * 0.7, -w / 2, d],
    ["L", w / 2, d],
    ["C", w / 2, d * 0.7, w * 0.2, d * 0.68, w * 0.2, d / 2],
    ["C", w * 0.2, d * 0.32, w / 2, d * 0.3, w / 2, 0],
    ["Z"],
  ],
  box: (w, d) => [["M", -w / 2, 0], ["L", -w / 2, d], ["L", w / 2, d], ["L", w / 2, 0], ["Z"]],
  bell: (w, d) => [["M", -w * 0.28, 0], ["L", -w / 2, d], ["L", w / 2, d], ["L", w * 0.28, 0], ["Z"]],
  gourd: (w, d) => [
    ["M", 0, 0],
    ["C", w * 0.72, 0, w * 0.6, d * 0.52, w * 0.1, d * 0.52],
    ["L", w * 0.09, d],
    ["L", -w * 0.09, d],
    ["L", -w * 0.1, d * 0.52],
    ["C", -w * 0.6, d * 0.52, -w * 0.72, 0, 0, 0],
    ["Z"],
  ],
  gong: (w) => [
    ["M", -w / 2, w / 2],
    ["C", -w / 2, w * 0.776, -w * 0.276, w, 0, w],
    ["C", w * 0.276, w, w / 2, w * 0.776, w / 2, w / 2],
    ["C", w / 2, w * 0.224, w * 0.276, 0, 0, 0],
    ["C", -w * 0.276, 0, -w / 2, w * 0.224, -w / 2, w / 2],
    ["Z"],
  ],
};
const tall = (r) => (r.shape === "gong" ? r.w : r.d),
  wide = (r) => (r.shape === "barrel" ? r.w * 1.1 : r.w);
/* how far from the middle the shell is at a depth, 0 to 1 */
const halfAt = (r, y) => {
  const w = r.w;
  if (r.shape === "barrel") return w * (0.5 * (1 - y) ** 2 + 2 * 0.66 * y * (1 - y) + 0.44 * y * y);
  if (r.shape === "kettle") return (w / 2) * Math.sqrt(Math.max(0, 1 - y ** 2.4));
  if (r.shape === "goblet") return y < 0.5 ? w * (0.5 - 0.29 * lim((y / 0.5) ** 1.5, 0, 1)) : w * (0.21 + 0.13 * ((y - 0.5) / 0.5) ** 1.4);
  if (r.shape === "glass") return w * (0.2 + 0.3 * Math.abs(2 * y - 1) ** 1.3);
  if (r.shape === "bell") return w * (0.28 + 0.22 * y);
  return w / 2;
};
const trace = (g, L, X, Y) => {
  g.beginPath();
  for (const [c, ...p] of L) {
    const q = p.map((v, i) => (i & 1 ? Y(v) : X(v)));
    if (c === "M") g.moveTo(...q);
    if (c === "L") g.lineTo(...q);
    if (c === "Q") g.quadraticCurveTo(...q);
    if (c === "C") g.bezierCurveTo(...q);
    if (c === "Z") g.closePath();
  }
};
/* the same as a small picture beside a name */
const ICONS = new Map();
function icon(id) {
  const box = el("span", "ic"),
    r = recipeOf(id);
  const key = r ? JSON.stringify([r.shape, r.w, r.d, r.shell, r.skin, r.two, r.jingles]) : id;
  if (!ICONS.has(key))
    ICONS.set(
      key,
      r
        ? svgOf(r)
        : D[id]?.how === "t"
          ? '<svg viewBox="0 0 22 18"><rect x="4" y="7" width="2" height="5" fill="#bc834f"/><rect x="8" y="3" width="2" height="12" fill="#bc834f"/><rect x="12" y="6" width="2" height="7" fill="#bc834f"/><rect x="16" y="8" width="2" height="3" fill="#bc834f"/></svg>'
          : '<svg viewBox="0 0 22 18"><rect x="5" y="4" width="5" height="10" fill="#9a9ea1"/><rect x="12" y="4" width="5" height="10" fill="#9a9ea1"/></svg>',
    );
  box.innerHTML = ICONS.get(key);
  return box;
}
function svgOf(r) {
  const k = Math.min(19 / wide(r), 14.5 / tall(r)),
    /* small drums look small, large ones large, within what still can be seen */
    z = lim(0.62 + 0.2 * Math.log2(Math.max(r.w, tall(r)) / 22), 0.55, 1),
    s = k * z,
    y0 = 16.5 - tall(r) * s,
    f = (v) => v.toFixed(1),
    path = SHAPED[r.shape](r.w, r.d)
      .map(([c, ...p]) => c + p.map((v, i) => f(i & 1 ? y0 + v * s : 11 + v * s)).join(" "))
      .join("");
  let o = `<path d="${path}" fill="${SHELLS[r.shell][4]}"/>`;
  if (HASSKIN.has(r.shape)) {
    const w = r.w * s + 1.4;
    o += `<rect x="${f(11 - w / 2)}" y="${f(y0 - 1.3)}" width="${f(w)}" height="2" fill="${SKINS[r.skin][4]}"/>`;
    if (r.two && r.shape !== "frame")
      o += `<rect x="${f(11 - (halfAt(r, 1) * s + 0.6))}" y="${f(16.5 - 0.6)}" width="${f(2 * halfAt(r, 1) * s + 1.2)}" height="1.6" fill="${SKINS[r.skin][4]}"/>`;
    if (r.jingles && r.jingles !== "none")
      o += [-0.28, 0, 0.28].map((x) => `<circle cx="${f(11 + x * r.w * s)}" cy="${f(y0 + (r.d * s) / 2 + 0.6)}" r="1.1" fill="#eeeeec"/>`).join("");
  }
  if (r.shape === "gong") o += `<circle cx="11" cy="${f(y0 + (r.w * s) / 2)}" r="${f(r.w * s * 0.14)}" fill="#2c2f32" opacity=".45"/>`;
  if (r.shape === "box") o += `<circle cx="11" cy="${f(y0 + r.d * s * 0.4)}" r="${f(r.w * s * 0.16)}" fill="#2c2f32"/>`;
  return `<svg viewBox="0 0 22 18">${o}</svg>`;
}

/* ---------- the sheet of the drum on the bench ---------- */
/* from: the drum it began as, or nothing. r: the recipe. st: how it is played. n: how many play */
const blankSheet = () => ({
  from: null,
  name: "",
  r: { ...EASY },
  st: [
    { with: "flat hand", at: 0.15, hand: "rings" },
    { with: "fingers", at: 0.8, hand: "rings" },
    { with: "sharp hand", at: 0.9, hand: "rings" },
    { with: "fingers", at: 0.6, hand: "muted" },
  ],
  n: 1,
});
const openable = (id) => !!recipeOf(id) && D[id].how !== "t";
function sheetOf(id) {
  const w = D[id].w;
  if (w) return { ...clone(w), src: id, n: S.work?.n || 1, sel: 0 };
  return { from: id, src: id, name: "", r: clone(recipeOf(id)), st: strokesOf(id), n: S.work?.n || 1, sel: 0 };
}
const W1 = () => (S.work ??= sheetOf("djembe"));
Object.defineProperty(D, "__w", { value: null, writable: true, configurable: true, enumerable: false });
let onBench = null; // which drum lies there: "__w", or one from the stage
const benchCol = "#bc834f",
  benchKeys = () => bench.on === 2,
  benchSeat = () =>
    S.page === "make" ? { ...newSeat("__w", 1, 0, 3.4), seed: 21 } : { ...clone(S.seats[S.sel]), a: 0, d: 3.4, h: 0, mute: false, solo: false },
  benchStrokes = () => (S.page === "make" ? D.__w || { s: [{ n: "", role: "D" }] } : { s: strokes(S.sel) }).s;
/* what the bench plays: this one drum, with as many players as wanted, in the place the stage is in. nothing else of the stage colours it */
function layBench() {
  if (bench.on !== 2) return;
  const s = { ...benchSeat(), o: 0, n: W1().n, vol: 2 },
    still = S.page === "make" ? { ...S.p, ...BASE, place: S.p.place, decay: S.p.decay, tone: S.p.tone, mix: S.p.mix, rattle: 0.45 } : S.p,
    t = asIf(
      {
        ...EMPTY,
        seats: [s],
        sel: 0,
        p: { ...still, size: 0.5 },
      },
      () => ({
        q: numbersNow(),
        piece: pieces(),
      }),
    );
  /* its keys: one octave everywhere, so that any clip and any keyboard finds it */
  const o = octave(s.id === "__w" ? D.__w.s : D[s.stroke || s.id].s),
    keys = [];
  for (let n = 0; n < 128; n++) keys.push(o[n % 12].k, -1, -1, -1, -1, -1, -1, -1);
  t.piece[9] = keys;
  lay(t);
}
const sameDrum = (a, b) =>
  JSON.stringify([a.r, a.st.map((q) => [q.with, q.at, q.hand, q.base])]) === JSON.stringify([b.r, b.st.map((q) => [q.with, q.at, q.hand, q.base])]);
/* as loud as the others, roughly and at once. the exact way is slower and comes when it is kept */
function levelBench() {
  /* opened and not changed: it has been measured already */
  const W = W1();
  if (W.from && D[W.from] && !D[W.from].w && LEVELS[W.from] && sameDrum(W, sheetOf(W.from))) {
    LEVELS.__w = LEVELS[W.from];
    GAINS.__w = [...(GAINS[W.from] || D.__w.s.map(() => 1))];
    return;
  }
  LEVELS.__w = 1;
  GAINS.__w = D.__w.s.map(() => 1);
  const T = { D: 0, T: -1.5, S: -1, k: -6, c: -5, W: -4.5, B: -4, H: 0, X: -1, j: -8 },
    d = D.__w,
    one = (i) =>
      loudest(...hearing({ par: CALM, seats: [{ spec: spec({ id: "__w" }), d: 4, tau: taus({ id: "__w" }, 0) }] }, 16384, [[0, 0, i, 0.75]]));
  for (let it = 0; it < 2; it++)
    for (let i = 0; i < d.s.length; i++) {
      const l = one(i);
      if (!(l > -100)) continue;
      const by = 10 ** (lim((-14 + (i ? (T[d.s[i].role] ?? -2) : 0) - l) * (i ? 0.9 : 1), -30, 30) / 20);
      if (i || d.s[0].gain < 0.06) GAINS.__w[i] = lim(GAINS.__w[i] * by, 0.02, 60);
      else LEVELS.__w *= by;
    }
}
for (const T of [LEVELS, GAINS, PAIRS, SYN])
  Object.defineProperty(T, "__w", { value: undefined, writable: true, configurable: true, enumerable: false });
/* the sheet changed: another drum. exact: also make it as loud as it should be, and let it be heard */
let brewT = 0;
function brewed(hear = true) {
  D.__w = brew(W1());
  PAIRS.__w = PAIRS[W1().from] || undefined;
  SYN.__w = SYN[W1().from] || undefined;
  levelBench();
  layBench();
  drawKeys();
  wake();
  if (hear && !(S.playing && state >= 2)) {
    clearTimeout(brewT);
    brewT = setTimeout(() => benchHit(lim(W1().sel || 0, 0, D.__w.s.length - 1), 0.8), 90);
  }
}
const benchHit = (k, v) => {
  start();
  toBench({ hit: [0, k, byHand(v), S.orn < 4 ? S.orn : 0, 0] });
};
function benchDown(k, v) {
  if (S.page === "make" && k < W1().st.length) {
    W1().sel = k;
    PAGEUI.make?.();
  }
  if (S.orn === 4) toBench({ rollOn: [0, k, byHand(v)] });
  else if (S.orn === 5) {
    if (rolling.has("b" + k)) {
      rolling.delete("b" + k);
      toBench({ rollOff: [0, k] });
    } else {
      rolling.set("b" + k, 1);
      toBench({ rollOn: [0, k, byHand(v)] });
    }
  } else benchHit(k, v);
}
const benchUp = (k) => {
  if (S.orn === 4) toBench({ rollOff: [0, k] });
};
/* into the workshop and out of it. while it is open only the bench is heard */
function benchTo(p) {
  const g = groupOf(p)?.[0] === "workshop" ? 2 : 0;
  if (g) hushTaste();
  const was = bench.on;
  $("bench").hidden = !g;
  $("stage").hidden = !!g;
  $("srow").hidden = !!g;
  $("brow").hidden = !g;
  /* the sheet needs the room, and the big ones belong to the stage. size too, on the other two pages */
  $("right").classList.toggle("sheet", p === "make");
  document.querySelector('#macros [data-k="size"]').classList.toggle("off", !!g);
  if (!g) {
    if (was === 2) {
      bench.on = 0;
      rolling.clear();
      toBench({ on: 0 });
      say("the stage is heard again");
      drawKeys();
      sendAll();
    }
    return;
  }
  bench.on = 2;
  if (p === "make" && (!D.__w || onBench !== "__w")) {
    D.__w = brew(W1());
    levelBench();
  }
  onBench = p === "make" ? "__w" : "stage";
  layBench();
  if (was !== 2) toBench({ on: 2, bpm: S.bpm, way: S.orn });
  drawKeys();
  benchUI();
  say("only the bench is heard while the workshop is open. the stage waits");
}
/* another drum was chosen, or the one on the stage was changed */
function benchFollow() {
  if (bench.on === 2) {
    if (S.page !== "make") layBench();
    drawKeys();
    benchUI();
  }
}
extraUI.push(benchFollow);
/* the preset on the bench, and whether it is still what it was. src: which drum was opened */
const workName = () => {
  const w = W1(),
    d = w.src && D[w.src];
  return d ? d.n + (sameSheet(w, sheetOf(w.src)) ? "" : " *") : (w.name || "new drum") + " *";
};
function benchUI() {
  const w = W1();
  $("bname").textContent = S.page === "make" ? workName() : seatName(S.seats[S.sel]) + ", from the stage";
  if ($("wname")) $("wname").textContent = workName();
  $("bcnt").textContent = w.n + (w.n === 1 ? " player" : " players");
}
for (const [id, d] of [
  ["bless", -1],
  ["bmore", 1],
])
  $(id).onclick = () => {
    const w = W1();
    w.n = lim(w.n + d, 1, 12);
    layBench();
    benchUI();
    wake();
    if (!(S.playing && state >= 2)) setTimeout(() => benchHit(w.sel || 0, 0.8), 90);
    touched();
  };
/* what the engine says about the bench */
const seen = { hits: [], grains: [], last: null };
function benchHeard(m, t) {
  if (m.ev)
    for (let i = 0; i < m.ev.length; i += 6) {
      const e = { t, p: m.ev[i + 1], h: m.ev[i + 2], st: m.ev[i + 3], v: m.ev[i + 4] };
      seen.hits.push(e);
      seen.last = e;
      for (const g of seen.grains) {
        g.vy -= 40 + 220 * e.v * Math.random();
        g.vx += (Math.random() - 0.5) * 120 * e.v;
      }
    }
  while (seen.hits.length && t - seen.hits[0].t > 1600) seen.hits.shift();
}

/* ---------- the picture on the bench ---------- */
let geoB = null;
function drawBench(t) {
  if (bench.on !== 2) return false;
  const f = fit($("bench"));
  if (!f) return false;
  const { g, w: W, h: H } = f,
    make = S.page === "make",
    w = W1(),
    seat = make ? null : S.seats[S.sel],
    r = make ? { ...EASY, ...w.r } : recipeOf(seat.skin || seat.id),
    st = benchStrokes(),
    /* the last strokes shake it. one player is drawn large, all of them as squares */
    hits = seen.hits.map((e) => ({ ...e, a: (t - e.t) / 1000 })),
    big = hits.filter((e) => !e.p),
    shake = big.reduce((a, e) => a + e.v * Math.exp(-e.a * 7) * Math.sin(e.a * 90), 0);
  let busy = hits.length > 0;
  g.textBaseline = "alphabetic";
  const sideW = W * 0.6,
    top = 74,
    bot = H - 58;
  geoB = { W, H, make };
  if (!r) {
    g.fillStyle = "#74797d";
    g.fillText("no picture: it was taught from a recording", 0, H / 2);
  } else {
    const k = Math.min((sideW - 78) / wide(r), (bot - top) / tall(r)),
      cx = 44 + (sideW - 44) / 2,
      y0 = top + (bot - top - tall(r) * k) / 2,
      X = (x) => cx + x * k,
      Y = (y) => y0 + y * k,
      shellC = SHELLS[r.shell][4],
      skinned = HASSKIN.has(r.shape),
      skinC = skinned ? SKINS[r.skin][4] : shellC;
    Object.assign(geoB, { k, cx, y0, r });
    trace(g, SHAPED[r.shape](r.w, r.d), X, Y);
    g.fillStyle = shellC;
    g.fill();
    if (skinned) {
      /* the wall, as thick as it is: an edge of light on both sides */
      g.save();
      trace(g, SHAPED[r.shape](r.w, r.d), X, Y);
      g.clip();
      g.strokeStyle = "rgba(255,255,255,.16)";
      g.lineWidth = 2 * lim((r.wall / 10) * k, 1, 26);
      trace(g, SHAPED[r.shape](r.w, r.d), X, Y);
      g.stroke();
      g.restore();
      /* cords: tight ones are straight and many, slack ones hang */
      if (r.shape !== "frame") {
        const n = 4 + Math.round(8 * r.tight),
          low = r.shape === "kettle" ? 0.55 : r.shape === "goblet" ? 0.36 : r.two ? 1 : 0.42,
          sag = (1 - r.tight) ** 1.5 * 13;
        g.strokeStyle = "rgba(44,47,50,.55)";
        g.lineWidth = 1 + 0.7 * r.tight;
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) / n,
            b = (i + (i & 1 ? 0 : 1)) / n,
            xa = X((2 * a - 1) * halfAt(r, 0)),
            xb = X((2 * b - 1) * halfAt(r, low));
          g.moveTo(xa, Y(0));
          if (r.shape === "glass") {
            const mx = X((2 * a - 1) * halfAt(r, 0.5) * (1.6 - 0.5 * r.tight));
            g.quadraticCurveTo(mx, Y(r.d * 0.5) + sag, xb, Y(low * r.d));
          } else g.quadraticCurveTo((xa + xb) / 2 + (a - 0.5) * sag, (Y(0) + Y(low * r.d)) / 2 + sag, xb, Y(low * r.d));
        }
        g.stroke();
      }
      /* jingles in the frame, or hanging from the rim */
      if (r.jingles !== "none" && r.jingles) {
        const n = Math.max(2, Math.round(3 + 5 * r.jn)),
          sz = { pairs: 5.5, rings: 4, iron: 5, "small bells": 3.6 }[r.jingles],
          yy = r.shape === "frame" ? Y(r.d * 0.5) : Y(0) + 13;
        for (let i = 0; i < n; i++) {
          const x = X(((i + 0.5) / n - 0.5) * r.w * 0.86),
            j = shake * 5 * Math.sin(i * 2.4 + t * 0.05);
          g.fillStyle = i & 1 ? "#d6d9da" : "#eeeeec";
          if (r.jingles === "iron") {
            g.beginPath();
            g.moveTo(x, yy - sz + j);
            g.lineTo(x + sz * 0.8, yy + sz + j);
            g.lineTo(x - sz * 0.8, yy + sz + j);
            g.fill();
          } else {
            g.beginPath();
            g.arc(x + j * 0.6, yy + j, sz, 0, 7);
            g.fill();
            if (r.jingles === "rings") {
              g.fillStyle = shellC;
              g.beginPath();
              g.arc(x + j * 0.6, yy + j, sz * 0.5, 0, 7);
              g.fill();
            }
          }
        }
      }
      const hw = halfAt(r, 0) * k + 4,
        th = lim(2.5 + r.thick * 2.2, 3, 9);
      /* the skin on the other side, with wires under it */
      if (r.two) {
        const hb = halfAt(r, 1) * k + 4,
          yb = Y(r.d);
        g.strokeStyle = skinC;
        g.lineWidth = th * 0.85;
        g.beginPath();
        g.moveTo(cx - hb, yb);
        g.quadraticCurveTo(cx, yb + shake * 16, cx + hb, yb);
        g.stroke();
        if (r.wires > 0.01) {
          g.strokeStyle = "#d6d9da";
          g.lineWidth = 1;
          const n = Math.round(2 + 6 * r.wires);
          g.beginPath();
          for (let i = 0; i < n; i++) {
            const y = yb + th + 3 + i * 2.6 + Math.abs(shake) * (3 + i);
            g.moveTo(cx - hb * 0.8, y);
            g.lineTo(cx + hb * 0.8, y);
          }
          g.stroke();
        }
      } else if (r.wires > 0.01) {
        g.strokeStyle = "#d6d9da";
        g.lineWidth = 1;
        g.beginPath();
        for (let i = 0; i < Math.round(1 + 3 * r.wires); i++) {
          const y = Y(0) + th + 2 + i * 2.6 + Math.abs(shake) * (2 + i);
          g.moveTo(cx - hw * 0.8, y);
          g.lineTo(cx + hw * 0.8, y);
        }
        g.stroke();
      }
      /* the skin you strike: it moves as far as it was struck, in the shape it was struck into */
      const e = big.at(-1),
        at = e && st[e.st] ? lim((make ? w.st[e.st]?.at : (st[e.st].r ?? 0.5)) ?? 0.5, 0, 1) : 0,
        bow = shake * 24;
      g.strokeStyle = skinC;
      g.lineWidth = th;
      g.beginPath();
      g.moveTo(cx - hw, Y(0) - th / 2);
      if (at > 0.5) g.bezierCurveTo(cx - hw * 0.35, Y(0) - th / 2 + bow, cx + hw * 0.35, Y(0) - th / 2 - bow, cx + hw, Y(0) - th / 2);
      else g.quadraticCurveTo(cx, Y(0) - th / 2 + bow, cx + hw, Y(0) - th / 2);
      g.stroke();
      if (r.paste > 0.02) {
        const p = hw * (0.2 + 0.32 * r.paste);
        g.fillStyle = "#25282a";
        g.fillRect(cx - p, Y(0) - th - 2 - r.paste * 3 + bow * 0.5 * (at > 0.5 ? 0 : 1), 2 * p, 3 + r.paste * 3);
      }
      if (r.cloth > 0.02) {
        g.fillStyle = "#5c96c9";
        g.fillRect(cx + hw * 0.3, Y(0) - th - 4 - 5 * r.cloth, hw * (0.15 + 0.5 * r.cloth), 4 + 5 * r.cloth);
      }
      geoB.head = Y(0);
      geoB.hw = hw;
    } else if (r.shape === "box") {
      g.fillStyle = "rgba(255,255,255,.12)";
      g.fillRect(X(-r.w / 2) + shake * 4, Y(0) + 3, r.w * k, r.d * k - 6);
      g.fillStyle = "#2c2f32";
      g.beginPath();
      g.arc(cx, Y(r.d * 0.36), lim(r.w * 0.17 * k, 4, 60), 0, 7);
      g.fill();
    } else if (r.shape === "gong") {
      g.fillStyle = "rgba(44,47,50,.28)";
      g.beginPath();
      g.arc(cx, Y(r.w / 2), r.w * 0.17 * k * (1 + 0.12 * lim(r.d / 5, 0, 2)), 0, 7);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,.22)";
      g.lineWidth = lim(r.wall * 1.6, 1, 9);
      g.beginPath();
      g.arc(cx, Y(r.w / 2), (r.w / 2) * k - g.lineWidth / 2, 0, 7);
      g.stroke();
      /* it hangs on two cords */
      g.strokeStyle = "#74797d";
      g.lineWidth = 1;
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(cx + s * r.w * 0.2 * k, Y(r.w * 0.05));
        g.lineTo(cx + s * r.w * 0.28 * k, Math.max(0, Y(0) - 16));
      }
      g.stroke();
    } else if (r.shape === "bell") {
      g.fillStyle = "#25282a";
      g.fillRect(cx - halfAt(r, 1) * k, Y(r.d) - 4, 2 * halfAt(r, 1) * k, 4);
    }
    /* what is loose in it lies at the bottom, and jumps */
    const many = Math.round((r.grains || 0) * 46);
    while (seen.grains.length > many) seen.grains.pop();
    while (seen.grains.length < many) seen.grains.push({ x: (Math.random() - 0.5) * 1.6, y: Math.random() * 0.3, vx: 0, vy: 0 });
    if (many) {
      const floor = r.shape === "gourd" ? 0.5 : r.shape === "kettle" ? 0.86 : 0.97,
        dt = 1 / 60;
      let moving = false;
      g.fillStyle = "#2c2f32";
      for (const q of seen.grains) {
        q.vy += 900 * dt;
        q.y += (q.vy * dt) / Math.max(40, r.d * k);
        q.x += (q.vx * dt) / 60;
        q.vx *= 0.96;
        if (q.y < 0.05) ((q.y = 0.05), (q.vy = Math.abs(q.vy) * 0.3));
        if (q.y > floor) {
          q.y = floor;
          q.vy = Math.abs(q.vy) > 60 ? -q.vy * 0.35 : 0;
        }
        if (Math.abs(q.x) > 0.94) ((q.x = Math.sign(q.x) * 0.94), (q.vx *= -0.5));
        moving ||= Math.abs(q.vy) > 20 || Math.abs(q.vx) > 3;
        const hx = r.shape === "gourd" ? r.w * 0.44 * Math.sqrt(Math.max(0.1, 1 - (q.y / 0.52 - 0.5) ** 2 * 3.4)) : halfAt(r, q.y) * 0.9;
        g.fillRect(X(q.x * hx) - 1.3, Y(q.y * r.d) - 1.3 - (q.x * 7919 - Math.floor(q.x * 7919)) * 5 * (r.grains || 0), 2.6, 2.6);
      }
      busy ||= moving;
    }
    /* how large it is */
    if (make) {
      g.fillStyle = "#5a5f63";
      const yl = Y(0) - (skinned ? 26 : r.shape === "gong" ? 24 : 16),
        xl = X(-wide(r) / 2) - 18;
      for (let x = X(-r.w / 2); x < X(r.w / 2); x += 6) g.fillRect(x, yl, 2, 1);
      if (r.shape !== "gong") for (let y = Y(0); y < Y(r.d); y += 6) g.fillRect(xl, y, 1, 2);
      g.fillStyle = "#9a9ea1";
      const a = Math.round(r.w) + " cm",
        b = Math.round(r.d) + "";
      g.fillText(a, cx - g.measureText(a).width / 2, yl - 5);
      if (r.shape !== "gong") g.fillText(b, Math.max(0, xl - g.measureText(b).width - 5), (Y(0) + Y(r.d)) / 2 + 4);
      geoB.edge = [X(r.w / 2), Y(0)];
      geoB.foot = [cx, Y(tall(r))];
    }
    /* from above: where it is struck */
    const R1 = Math.min(66, (W - sideW) / 2 - 16),
      rx = sideW + (W - sideW) / 2 + 2,
      ry = top + 74;
    Object.assign(geoB, { R1, rx, ry });
    g.fillStyle = shellC;
    if (r.shape === "box" || r.shape === "bell") {
      const a = r.shape === "box" ? lim(r.w / r.d, 0.4, 1) : 0.7;
      g.fillRect(rx - R1 * a - 5, ry - R1 - 5, 2 * R1 * a + 10, 2 * R1 + 10);
      g.fillStyle = "rgba(255,255,255,.14)";
      g.fillRect(rx - R1 * a, ry - R1, 2 * R1 * a, 2 * R1);
    } else {
      g.beginPath();
      g.arc(rx, ry, R1 + 6, 0, 7);
      g.fill();
      g.fillStyle = skinC;
      g.beginPath();
      g.arc(rx, ry, R1, 0, 7);
      g.fill();
      if (r.paste > 0.02) {
        g.fillStyle = "#25282a";
        g.beginPath();
        g.arc(rx, ry, R1 * (0.2 + 0.32 * r.paste), 0, 7);
        g.fill();
      }
    }
    g.strokeStyle = "rgba(44,47,50,.4)";
    g.setLineDash([2, 5]);
    g.lineWidth = 1;
    for (const q of [1 / 3, 2 / 3]) {
      g.beginPath();
      g.arc(rx, ry, R1 * q, 0, 7);
      g.stroke();
    }
    g.setLineDash([]);
    /* every stroke sends a ring from where it was */
    for (const e of big) {
      const [px, py] = strokeSpot(e.st, w, st, make),
        q = e.a / 0.55;
      if (q >= 1) continue;
      g.strokeStyle = `rgba(255,255,255,${(0.75 * (1 - q) * e.v).toFixed(3)})`;
      g.lineWidth = 2;
      g.save();
      g.beginPath();
      g.arc(rx, ry, R1 + 6, 0, 7);
      g.clip();
      g.beginPath();
      g.arc(px, py, 6 + q * R1 * 1.4, 0, 7);
      g.stroke();
      g.restore();
    }
    st.forEach((q, i) => {
      const [px, py] = strokeSpot(i, w, st, make),
        on = make && i === (w.sel || 0),
        e = big.findLast((h) => h.st === i),
        z = 8 + (e ? 3 * e.v * Math.exp(-e.a * 9) : 0);
      g.fillStyle = on ? "#eeeeec" : "#2c2f32";
      g.fillRect(px - z, py - z, 2 * z, 2 * z);
      g.fillStyle = on ? "#2c2f32" : "#eeeeec";
      const n = LET[i] || "";
      g.fillText(n, px - g.measureText(n).width / 2, py + 4.5);
    });
    /* what it is called when it rings */
    const b0 = make ? D.__w.b[0] : skinOf(seat).b[0],
      f0 = b0.f0 * (make ? 1 : pitchOf(seat)),
      a = f0 > 27 && f0 < 5000 ? noteOf(f0).replace(/ [+−].*/, "") + ", " + Math.round(f0) + " hz" : Math.round(f0) + " hz",
      c = "rings " + (b0.T0 < 1 ? b0.T0.toFixed(2) : b0.T0.toFixed(1)) + " s";
    g.fillStyle = "#d8dad9";
    g.fillText(a, rx - g.measureText(a).width / 2, ry + R1 + 27);
    g.fillStyle = "#74797d";
    g.fillText(c, rx - g.measureText(c).width / 2, ry + R1 + 44);
  }
  /* everybody who plays it */
  const n = w.n;
  for (let i = 0; i < n; i++) {
    const e = hits.findLast((h) => h.p === i),
      q = e ? Math.max(0, 1 - e.a / (0.26 + 0.24 * e.v)) : 0,
      x = 44 + (sideW - 44) / 2 + (i - (n - 1) / 2) * 17,
      z = 4.5 + q * 3.2 * (e?.v || 0),
      y = H - 16 - (i & 1) * 3;
    g.fillStyle = benchCol;
    g.fillRect(x - z, y - z, 2 * z, 2 * z);
    if (q > 0) {
      g.fillStyle = `rgba(255,255,255,${(q * 0.75).toFixed(3)})`;
      g.fillRect(x - z, y - z, 2 * z, 2 * z);
      const hx = x + (e.h ? -1 : 1) * (9 + q * 2);
      g.fillRect(hx - 1.5, y - 6 * q - 1.5, 3, 3);
    }
  }
  const l = seen.last;
  if (l && t - l.t < 2600 && st[l.st]) {
    $("nowb").textContent = st[l.st].n;
    $("nowb").style.color = benchCol;
    $("nows").textContent = (l.h ? "left" : "right") + " hand, " + ["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff"][Math.min(7, (l.v * 7.3) | 0)];
    busy = true;
  } else {
    $("nowb").textContent = "\u00a0";
    $("nows").textContent = "";
  }
  return busy;
}
/* the numbered places seen from above. those on the rim and the shell sit outside */
function strokeSpot(i, w, st, make) {
  const G = geoB,
    at = make ? (w.st[i]?.at ?? 0.5) : (st[i]?.r ?? 0.5),
    a = make && w.st[i]?.a !== undefined ? w.st[i].a : -Math.PI / 2 + 2.39996 * i + 0.5,
    d = G.R1 * (at > 1.12 ? 1.2 : at > 0.96 ? 1.03 : at);
  return [G.rx + Math.cos(a) * d, G.ry + Math.sin(a) * d];
}
/* pull at the picture: the edge makes it wider, the foot deeper, the squares go where they strike */
{
  const c = $("bench");
  let h = null;
  const under = (e) => {
    const r = R(c),
      x = PX(e) - r.left,
      y = PY(e) - r.top,
      G = geoB;
    if (!G?.r) return null;
    if (G.R1) {
      const st = benchStrokes();
      for (let i = st.length - 1; i >= 0; i--) {
        const [px, py] = strokeSpot(i, W1(), st, G.make);
        if (Math.abs(x - px) < 11 && Math.abs(y - py) < 11) return { what: "stroke", i, x, y };
      }
      if (Math.hypot(x - G.rx, y - G.ry) < G.R1 + 8) return { what: "skin", x, y, at: Math.hypot(x - G.rx, y - G.ry) / G.R1 };
    }
    if (!G.make) return null;
    if (G.foot && G.r.shape !== "gong" && Math.abs(y - G.foot[1]) < 12 && Math.abs(x - G.cx) < (G.r.w / 2) * G.k + 6)
      return { what: "deep", x, y, v: G.r.d };
    if (Math.abs(Math.abs(x - G.cx) - (G.r.w / 2) * G.k) < 14 && y > G.y0 - 16 && y < G.y0 + tall(G.r) * G.k) return { what: "wide", x, y, v: G.r.w };
    if (Math.abs(x - G.cx) < (G.r.w / 2) * G.k && y > G.y0 && y < G.y0 + tall(G.r) * G.k) return { what: "shell", x, y };
    return null;
  };
  c.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    h = under(e);
    if (!h) return;
    c.setPointerCapture(e.pointerId);
    h.moved = false;
    const w = W1();
    if (h.what === "stroke") {
      if (S.page === "make") w.sel = h.i;
      benchHit(h.i, 0.75);
      PAGEUI.make?.();
    } else if (h.what === "skin") {
      /* the nearest stroke to that place */
      const st = benchStrokes(),
        at = (i) => (S.page === "make" ? w.st[i].at : (st[i].r ?? 0.5));
      let b = 0;
      st.forEach((_, i) => (b = Math.abs(at(i) - h.at) < Math.abs(at(b) - h.at) ? i : b));
      benchHit(b, 0.75);
    }
  });
  c.addEventListener("pointermove", (e) => {
    if (!h) {
      const u = under(e);
      c.style.cursor = !u ? "default" : { stroke: "grab", skin: "pointer", deep: "ns-resize", wide: "ew-resize", shell: "default" }[u.what];
      if (u)
        say(
          {
            stroke:
              benchStrokes()[u.i]?.n + (S.page === "make" ? ". drag it to where it should strike, also onto the rim or outside on the shell" : ""),
            skin: "strike it here",
            deep: "pull it deeper, or make it flat",
            wide: "pull it wider or narrower. wide is low",
            shell: sayRecipe(geoB.r),
          }[u.what],
        );
      return;
    }
    if (S.page !== "make") return;
    const r = R(c),
      x = PX(e) - r.left,
      y = PY(e) - r.top,
      w = W1(),
      G = geoB;
    if (!h.moved && Math.hypot(x - h.x, y - h.y) < 4) return;
    if (!h.moved && h.what === "stroke") c.style.cursor = "grabbing";
    h.moved = true;
    if (h.what === "stroke") {
      const q = w.st[h.i],
        d = Math.hypot(x - G.rx, y - G.ry) / G.R1;
      q.at = d > 1.14 ? 1.25 : d > 0.98 ? 1 : +d.toFixed(2);
      q.a = Math.atan2(y - G.ry, x - G.rx);
      if (!q.kept) delete q.n;
      say(autoName(q));
    } else if (h.what === "wide") {
      const k = h.k || (h.k = G.k);
      w.r.w = lim(Math.round(h.v + ((2 * (x - h.x)) / k) * Math.sign(h.x - G.cx)), 6, 180);
      say(Math.round(w.r.w) + " cm across");
    } else if (h.what === "deep") {
      const k = h.k || (h.k = G.k);
      w.r.d = lim(Math.round(h.v + (y - h.y) / k), 2, 160);
      say(Math.round(w.r.d) + " cm deep");
    }
    PAGEUI.make?.(true);
    wake();
  });
  const up = () => {
    if (h?.moved && S.page === "make") {
      if (h.what === "stroke") W1().sel = h.i;
      brewed();
      PAGEUI.make?.();
      touched();
    }
    h = null;
  };
  c.addEventListener("pointerup", up);
  c.addEventListener("pointercancel", up);
}

/* ---------- the page: what it is made of, and how it is played ---------- */
{
  const P0 = $("make"),
    colm = (n) => {
      const d = el("div", "wc");
      P0.append(d);
      if (n) d.append(el("p", "hd", n));
      return d;
    },
    ups = [],
    r = () => W1().r;
  /* anything about the drum itself changed. while a bar is pulled only the picture follows, the sound comes when you let go */
  let pulled = false;
  const changed = (live) => {
    if (live) {
      pulled = true;
      wake();
      return;
    }
    pulled = false;
    brewed();
    PAGEUI.make();
    touched();
  };
  document.addEventListener("pointerup", () => {
    if (pulled) changed();
  });
  document.addEventListener("keyup", () => {
    if (pulled) changed();
  });
  const pick = (box, list, get, set, help, cls = "") => {
      const w = el("div", "wp " + cls);
      const bs = list.map((n) => {
        const b = el("button", "", n);
        if (help[n]) b.dataset.i = help[n];
        b.onclick = () => {
          set(n);
          changed();
        };
        w.append(b);
        return b;
      });
      box.append(w);
      ups.push(() => bs.forEach((b) => b.classList.toggle("on", b.textContent === get())));
      return w;
    },
    bar = (box, name, lo, hi, get, set, text, help, lg, home) => {
      const from = (v) => lim(lg ? Math.log(v / lo) / Math.log(hi / lo) : (v - lo) / (hi - lo), 0, 1),
        to = (x) => (lg ? lo * (hi / lo) ** x : lo + x * (hi - lo));
      const up = hbar(
        box,
        name,
        "--c7",
        () => from(get()),
        (x) => {
          set(to(x));
          changed(true);
        },
        () => text(get()),
        help,
        home === undefined ? undefined : from(home),
      );
      CTL.get(box.lastChild).bench = true;
      ups.push(up);
      return box.lastChild;
    };
  const hz = (t) => t;
  void hz;
  /* 1: the body */
  const A = colm("shape");
  const words = Object.fromEntries(Object.keys(SHAPES).map((k) => [SHAPES[k][0], k])),
    sayShape = Object.fromEntries(Object.values(SHAPES));
  pick(
    A,
    Object.keys(words),
    () => SHAPES[r().shape][0],
    (n) => {
      const was = r().shape,
        k = words[n],
        q = r();
      q.shape = k;
      /* sizes that make sense for it */
      if (k === "frame" && q.d > 16) q.d = 9;
      if (was === "frame" && k !== "frame" && q.d < 14) q.d = Math.round(q.w * 0.9);
      if (k === "gong")
        Object.assign(q, {
          d: 4,
          shell: ["brass", "bronze", "iron", "copper", "glass"].includes(q.shell) ? q.shell : "bronze",
          wall: q.wall > 6 ? 1.6 : q.wall,
          w: Math.max(24, q.w),
        });
      if (k === "bell")
        Object.assign(q, {
          shell: ["brass", "bronze", "iron", "copper"].includes(q.shell) ? q.shell : "iron",
          wall: Math.min(3, q.wall),
          w: Math.min(20, q.w),
          d: Math.min(26, Math.max(10, q.d)),
        });
      if (k === "gourd") Object.assign(q, { shell: "gourd", wall: 4, w: Math.min(26, q.w), d: 24, grains: q.grains || 0.6 });
      if (k === "box") Object.assign(q, { shell: q.shell === "gourd" ? "hard wood" : q.shell, wall: Math.min(8, q.wall) });
      if (HASSKIN.has(k) && !HASSKIN.has(was))
        Object.assign(q, {
          shell: "soft wood",
          wall: 10,
          w: Math.max(18, q.w),
          d: k === "frame" ? 8 : Math.max(18, q.d),
          skin: q.skin || "goat",
          grains: 0,
        });
      if (k === "kettle" || k === "goblet") q.two = 0;
      if (k === "glass") q.two = 1;
      if (k === "gourd" && !W1().st.some((s) => s.with === "shaking")) W1().st.unshift({ with: "shaking", at: 0.5, hand: "rings" });
    },
    sayShape,
    "duo",
  );
  bar(
    A,
    "diameter",
    6,
    180,
    () => r().w,
    (v) => (r().w = Math.round(v)),
    (v) => Math.round(v) + " cm",
    "how wide it is. wide is low",
    true,
  );
  bar(
    A,
    "depth",
    2,
    160,
    () => r().d,
    (v) => (r().d = Math.round(v)),
    (v) => Math.round(v) + " cm",
    "how deep it is. it decides what the air inside does",
    true,
  );
  /* 2: skin */
  const Bx = colm("skin");
  const skins = pick(
    Bx,
    Object.keys(SKINS),
    () => r().skin,
    (n) => {
      r().skin = n;
      r().thick = SKINS[n][3];
    },
    Object.fromEntries(Object.entries(SKINS).map(([k, v]) => [k, v[5]])),
    "duo",
  );
  const forSkin = [skins];
  forSkin.push(
    bar(
      Bx,
      "thickness",
      0.1,
      4,
      () => r().thick,
      (v) => (r().thick = +v.toFixed(2)),
      (v) => v.toFixed(v < 1 ? 2 : 1) + " mm",
      "a thick skin is lower and duller, and wants a stick",
      true,
    ),
    bar(
      Bx,
      "tension",
      0,
      1,
      () => r().tight,
      (v) => (r().tight = +v.toFixed(3)),
      (v) => ["slack", "loose", "firm", "tight", "very tight"][Math.min(4, (v * 5) | 0)] + " " + Math.round(v * 100),
      "how hard it is pulled. tight is high and dry, slack is low and bends when you hit it",
    ),
    bar(
      Bx,
      "paste",
      0,
      1,
      () => r().paste || 0,
      (v) => (r().paste = v < 0.03 ? 0 : +v.toFixed(2)),
      (v) => (v ? pc(v) : "none"),
      "a round patch of paste in the middle, as on tabla. it makes the skin sing on one note",
      false,
      0,
    ),
    bar(
      Bx,
      "damping",
      0,
      1,
      () => r().cloth || 0,
      (v) => (r().cloth = v < 0.03 ? 0 : +v.toFixed(2)),
      (v) => (v ? pc(v) : "none"),
      "a cloth on the skin. it rings shorter and darker",
      false,
      0,
    ),
  );
  const two = pick(
    Bx,
    ["open below", "two skins"],
    () => (r().two ? "two skins" : "open below"),
    (n) => (r().two = n === "two skins" ? 1 : 0),
    { "open below": "the air comes out at the other end", "two skins": "a second skin on the other side, a little tighter. it answers" },
  );
  forSkin.push(two);
  const none = el("p", "hd2", "this one has no skin: it is the body itself that rings");
  Bx.append(none);
  /* 3: shell */
  const C = colm("shell");
  pick(
    C,
    Object.keys(SHELLS),
    () => r().shell,
    (n) => {
      const m = ["brass", "bronze", "iron", "copper"].includes(n),
        was = ["brass", "bronze", "iron", "copper"].includes(r().shell);
      r().shell = n;
      if (m && !was && r().wall > 4) r().wall = HASSKIN.has(r().shape) ? 1.2 : 1.6;
      if (!m && was && r().wall < 3) r().wall = n === "glass" ? 4 : r().shape === "box" ? 4 : 9;
    },
    Object.fromEntries(Object.entries(SHELLS).map(([k, v]) => [k, v[5]])),
    "duo",
  );
  bar(
    C,
    "wall",
    0.4,
    60,
    () => r().wall,
    (v) => (r().wall = +v.toFixed(1)),
    (v) => v.toFixed(v < 10 ? 1 : 0) + " mm",
    "how thick it is. thin bodies ring along, thick ones keep quiet",
    true,
  );
  bar(
    C,
    "wires",
    0,
    1,
    () => r().wires || 0,
    (v) => (r().wires = v < 0.03 ? 0 : +v.toFixed(2)),
    (v) => (v ? pc(v) : "none"),
    "wires or gut lying on the skin. they buzz",
    false,
    0,
  );
  bar(
    C,
    "beads",
    0,
    1,
    () => r().grains || 0,
    (v) => (r().grains = v < 0.03 ? 0 : +v.toFixed(2)),
    (v) => (v ? pc(v) : "none"),
    "sand, seeds or shot. they fly when it is struck and fall again",
    false,
    0,
  );
  bar(
    C,
    "jingles",
    0,
    4,
    () => ALLJ.indexOf(r().jingles || "none"),
    (v) => (r().jingles = ALLJ[Math.round(v)]),
    (v) => ["nothing", "jingles", "rings", "iron", "bells"][Math.round(v)],
    "what hangs on it: pairs of jingles, rings, pieces of iron, small bells",
  );
  const jnb = bar(
    C,
    "how many",
    0,
    1,
    () => r().jn ?? 0.6,
    (v) => (r().jn = +v.toFixed(2)),
    (v) => pc(v),
    "how much of that",
  );
  /* 4: strokes */
  const E = colm("strokes");
  E.classList.add("wide");
  const list = el("div", "wst");
  E.append(list);
  const ed = el("div", "wed");
  E.append(ed);
  const cur = () => W1().st[W1().sel || 0] || W1().st[0];
  const strokeUI = () => {
    const w = W1();
    list.replaceChildren();
    w.st.forEach((q, i) => {
      const b = el("button", i === (w.sel || 0) ? "on" : "");
      b.append(el("i", "", LET[i] || ""), el("span", "nm", q.n || autoName(q)));
      b.dataset.i = "choose it and hear it. it is also on the keyboard";
      b.onclick = () => {
        w.sel = i;
        PAGEUI.make();
        benchHit(i, 0.78);
        wake();
      };
      if (w.st.length > 1)
        b.append(
          cross(() => {
            w.st.splice(i, 1);
            w.sel = Math.min(w.sel || 0, w.st.length - 1);
            changed();
          }, "take this stroke away"),
        );
      list.append(b);
    });
    if (w.st.length < 10) {
      const b = el("button", "add", "+ another stroke");
      b.dataset.i = "one more way of playing it, up to ten";
      b.onclick = () => {
        w.st.push({ ...clone(cur()), n: undefined, kept: undefined, role: undefined, base: undefined });
        w.sel = w.st.length - 1;
        changed();
      };
      list.append(b);
    }
  };
  const says = { with: TOOLSAY, hand: HANDS };
  for (const [k, L, t] of [
    ["with", Object.keys(TOOLS), "stick"],
    ["hand", Object.keys(HANDS), "then"],
  ]) {
    const row = el("div", "wr");
    row.append(el("span", "hd", t));
    ed.append(row);
    pick(
      row,
      L,
      () => cur()[k],
      (n) => {
        const q = cur();
        q[k] = n;
        if (!q.kept) delete q.n;
        if (q.base === undefined) delete q.role;
      },
      says[k],
      "row",
    );
  }
  bar(
    ed,
    "position",
    0,
    1.3,
    () => cur().at,
    (v) => {
      const q = cur();
      q.at = v > 1.12 ? 1.25 : v > 0.97 ? 1 : +v.toFixed(2);
      if (!q.kept) delete q.n;
    },
    (v) => (v > 1.12 ? "on the shell" : v > 0.96 ? "on the rim" : v < 0.12 ? "the middle" : v > 0.8 ? "the edge" : Math.round(v * 100) + "% out"),
    "where it is struck: the middle is low and round, the edge bright, the rim cracks, the shell knocks. or drag the squares in the picture",
  );
  /* below: where it comes from, and where it goes */
  const F = el("div", "wfoot");
  P0.append(F);
  const chip = (n, h, f, c) => {
    const b = el("button", "chip", n);
    b.dataset.i = h;
    if (c) b.style.color = `var(${c})`;
    b.onclick = () => f(b);
    F.append(b);
    return b;
  };
  /* presets: the drums that come with perkiestra and yours, in one row */
  const step2 = (d) => {
    const L = browseList("w"),
      k = L.findIndex((x) => x.id === W1().src);
    L[(k + d + L.length) % L.length]?.use();
  };
  chip("←", "the drum before this one", () => step2(-1)).id = "wprev";
  const nm = chip("", "choose a drum to work on: one that comes with perkiestra, or one of yours", () => browse("w"));
  nm.id = "wname";
  nm.setAttribute("aria-haspopup", "true");
  chip("→", "the next drum", () => step2(1)).id = "wnext";
  const sv = chip(
    "save",
    "save this drum under a name of yours. then it is in every list. the drums that come with perkiestra stay as they are",
    () => saveAs("d", sv, strip(workName()), (n) => keepDrum(n)),
    "--c1",
  );
  sv.id = "wsave";
  const gap = el("span");
  gap.style.flex = 1;
  F.append(gap);
  chip("new", "start from nothing: a plain wooden drum with a goat skin", () => {
    S.work = { ...blankSheet(), n: W1().n };
    changed();
  });
  chip(
    "random",
    "somebody else's idea of a drum. press it again for another one",
    () => {
      S.work = { ...surprise(), n: W1().n };
      changed();
    },
    "--c5",
  );
  const st = chip("add to stage", "put it among the drums of the ensemble. a new one is saved first", () => {
    const w = W1();
    if (S.seats.length >= 8) {
      say("the stage is full: remove a drum first");
      return;
    }
    if (w.src && D[w.src] && sameSheet(w, sheetOf(w.src))) toStage(w.src);
    else saveAs("d", st, strip(workName()), (n) => keepDrum(n, true));
  });
  st.id = "wstage";
  PAGEUI.make = (live) => {
    for (const f of ups) f();
    const sk = HASSKIN.has(r().shape);
    for (const x of forSkin) x.hidden = !sk;
    none.hidden = sk;
    two.hidden = !sk || ["kettle", "goblet", "glass", "frame"].includes(r().shape);
    jnb.hidden = !r().jingles || r().jingles === "none";
    benchUI();
    if (!live) strokeUI();
  };
  extraUI.push(() => {
    if (S.page === "make") {
      if (S.work && JSON.stringify(S.work) !== was0) {
        was0 = JSON.stringify(S.work);
        brewed(false);
      }
      PAGEUI.make();
    }
  });
  let was0 = "";
}
const sameSheet = (a, b) =>
  JSON.stringify([a.from, a.r, a.st.map((q) => [q.with, q.at, q.hand, q.base])]) ===
  JSON.stringify([b.from, b.r, b.st.map((q) => [q.with, q.at, q.hand, q.base])]);
function toStage(id) {
  put(newSeat(id, W1().n, 0.1, 4, asLoud()));
  dirty();
  all();
  touched();
  say(D[id].n + " is on the stage. leave the workshop to hear it with the others");
}
/* under a name, in every list. an older one with the same name gives way */
async function keepDrum(name, stage) {
  if (hard) return;
  hard = true;
  const w = clone(W1()),
    id = freeId();
  delete w.n;
  delete w.sel;
  w.name = name;
  for (const q of w.st) q.kept = true;
  D[id] = { ...brew({ ...w, st: clone(w.st) }), n: name, of: "yours", w };
  w.st.forEach((q, i) => {
    q.role = D[id].s[i].role;
    q.n = D[id].s[i].n;
  });
  LEVELS[id] = LEVELS.__w;
  GAINS[id] = [...GAINS.__w];
  say("saving " + name + ": listening to it, so that it is as loud as the others");
  await slow();
  await evenDrum(id);
  /* saved over an older one: whoever played that plays this now */
  for (const old of LEARN.filter((q) => sameName(D[q].n, name) && q !== id)) {
    LEARN.splice(LEARN.indexOf(old), 1);
    for (const s of S.seats) for (const k of ["id", "skin", "stroke", "extra"]) if (s[k] === old) s[k] = id;
    for (const k in S.morph.one || {}) if (S.morph.one[k] === old) S.morph.one[k] = id;
    favMove("d", old, id);
  }
  LEARN.push(id);
  const ok = keepLearned();
  Object.assign(S.work, { name, src: id });
  all();
  libUI();
  leUI();
  hard = false;
  benchUI();
  touched();
  say("saved as " + name + (ok === false ? " until you close the page" : ". it is in every list of drums, under yours"));
  if (stage) toStage(id);
}
/* a drum nobody asked for. sizes that can be built, and at least one stroke that is low, one that is high and one that is short */
function surprise() {
  const u = Math.random,
    of = (L) => L[(u() * L.length) | 0],
    skinny = u() < 0.8,
    shape = skinny ? of(["barrel", "tube", "tube", "kettle", "goblet", "glass", "frame", "frame"]) : of(["gong", "box", "bell", "gourd"]),
    w = Math.round(
      {
        barrel: 20 * 4 ** u(),
        tube: 18 * 5 ** u(),
        kettle: 14 * 5 ** u(),
        goblet: 18 * 2.2 ** u(),
        glass: 12 * 4 ** u(),
        frame: 20 * 3.4 ** u(),
        gong: 20 * 5 ** u(),
        box: 18 * 3 ** u(),
        bell: 6 * 3 ** u(),
        gourd: 8 * 3 ** u(),
      }[shape],
    ),
    r = { ...EASY, shape, w, d: 20 };
  r.d = Math.round(
    {
      barrel: w * (0.7 + u()),
      tube: w * (0.3 + 1.2 * u()),
      kettle: w * (0.5 + 0.5 * u()),
      goblet: w * (1.4 + 0.7 * u()),
      glass: w * (1.4 + 0.6 * u()),
      frame: 4 + 10 * u(),
      gong: 2 + 8 * u(),
      box: w * (0.7 + u()),
      bell: w * (1.2 + u()),
      gourd: w * (1.6 + u()),
    }[shape],
  );
  const metal = ["brass", "bronze", "iron", "copper"];
  r.shell = skinny
    ? of(["soft wood", "hard wood", "hard wood", "clay", "gourd", "plastic", "glass", ...metal])
    : shape === "gong"
      ? of(["bronze", "brass", "iron", "glass"])
      : shape === "bell"
        ? of(metal)
        : shape === "gourd"
          ? of(["gourd", "gourd", "plastic", "copper"])
          : of(["soft wood", "hard wood", "plastic", "clay", "iron"]);
  r.wall = metal.includes(r.shell) ? +(0.7 + 2.4 * u()).toFixed(1) : shape === "box" ? +(2.5 + 6 * u()).toFixed(1) : Math.round(5 + 18 * u());
  if (skinny) {
    r.skin = of(w > 34 ? ["goat", "calf", "cow", "cow", "plastic", "rubber"] : ["goat", "goat", "calf", "fish", "plastic", "paper", "rubber"]);
    r.thick = +(SKINS[r.skin][3] * 2 ** (u() * 1.6 - 0.8)).toFixed(2);
    r.tight = +(0.12 + 0.8 * u()).toFixed(2);
    r.two = shape === "glass" ? 1 : ["barrel", "tube"].includes(shape) && u() < 0.6 ? 1 : 0;
    if (u() < 0.22) r.paste = +(0.3 + 0.7 * u()).toFixed(2);
    if (u() < 0.18) r.cloth = +(0.15 + 0.5 * u()).toFixed(2);
    if (u() < 0.28) r.wires = +(0.15 + 0.7 * u()).toFixed(2);
    if (u() < (shape === "frame" ? 0.6 : 0.2))
      Object.assign(r, { jingles: of(["pairs", "rings", "iron", "small bells"]), jn: +(0.3 + 0.7 * u()).toFixed(2) });
    if (u() < 0.22) r.grains = +(0.2 + 0.6 * u()).toFixed(2);
  } else if (shape === "gourd") r.grains = +(0.4 + 0.6 * u()).toFixed(2);
  const heavy = skinny ? r.thick * (w / 40) > 0.8 : false,
    st = skinny
      ? [
          {
            with: of(heavy ? ["felt beater", "thick stick", "wooden mallet"] : ["flat hand", "flat hand", "wooden mallet", "felt beater"]),
            at: +(0.05 + 0.3 * u()).toFixed(2),
            hand: "rings",
          },
          {
            with: of(heavy ? ["thick stick", "thin stick", "flat hand"] : ["fingers", "thin stick", "thick stick"]),
            at: +(0.65 + 0.25 * u()).toFixed(2),
            hand: "rings",
          },
          { with: of(["sharp hand", "thin stick", "metal rod", "brush"]), at: of([0.85, 0.92, 1, 1]), hand: "rings" },
          { with: of(["fingers", "thin stick", "flat hand"]), at: +(0.3 + 0.5 * u()).toFixed(2), hand: "muted" },
        ]
      : shape === "gourd"
        ? [
            { with: "shaking", at: 0.5, hand: "rings" },
            { with: "flat hand", at: 0.5, hand: "rings" },
            { with: "fingers", at: 0.7, hand: "muted" },
          ]
        : [
            { with: of(["felt beater", "wooden mallet", "flat hand"]), at: +(0.1 + 0.3 * u()).toFixed(2), hand: "rings" },
            { with: of(["thin stick", "metal rod", "wooden mallet"]), at: +(0.6 + 0.35 * u()).toFixed(2), hand: "rings" },
            { with: of(["thin stick", "thick stick"]), at: 0.4, hand: "muted" },
          ];
  if (skinny && u() < 0.4) st.push({ with: st[0].with, at: 0.3, hand: of(["slides up", "slides down", "pressed"]) });
  if (skinny && u() < 0.4) st.push({ with: of(["thin stick", "thick stick"]), at: 1.25, hand: "rings" });
  if (skinny && u() < 0.25) st.push({ with: "rubbing finger", at: +(0.3 + 0.5 * u()).toFixed(2), hand: "rings" });
  return { from: null, name: "", r, st, sel: 0 };
}
