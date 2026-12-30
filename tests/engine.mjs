// The engine as the page has it (ui/engine.wasm), without a browser: does the player keep time, do loops hold together, does anything break?
//   node tests/engine.mjs
import fs from "fs";
const root = new URL("..", import.meta.url),
  mod = new WebAssembly.Module(fs.readFileSync(new URL("ui/engine.wasm", root))),
  M = Math;
const start = JSON.parse(fs.readFileSync(new URL("ui/default.json", root), "utf8"));
const IDS =
  "force life space character silk wool polyester layers noise ring answer handover becomes decay air distance drive crush skip spring backwards approach rolls pace together depth human volume morph - swing fills youx youy youz youturn listening play lookahead apart place pattern density"
    .split(" ")
    .map((q) => (q === "-" ? "" : q));
while (IDS.length < 48) IDS.push("");
for (let s = 1; s <= 8; s++)
  for (const k of [
    "around",
    "distance",
    "height",
    "loudness",
    "mute",
    "solo",
    "hall",
    "attack",
    "sustain",
    "coarse",
    "fine",
    "timing",
    "tone",
    "spacing",
  ])
    IDS.push("drum" + s + k);
let bad = 0;
const check = (ok, what) => {
  console.log("  " + (ok ? "ok  " : "FAIL") + "  " + what);
  if (!ok) bad++;
};
function machine(sr = 48000) {
  const e = new WebAssembly.Instance(mod, { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } }).exports;
  e.wake(sr);
  const F = () => new Float32Array(e.memory.buffer);
  const o = {
    e,
    sr,
    now: 0,
    peak: 0,
    broken: 0,
    set: (id, v) => e.set(IDS.indexOf(id), v),
    piece: (p, f) => {
      const at = e.room(p);
      if (f) F().set(f, at >> 2);
      e.piece(p, f ? f.length : 0);
    },
    // plays n samples, and hands back what was struck
    run(n, song, bpm = 120) {
      const out = [];
      o.peak = 0;
      for (let i = 0; i < n; i += 64) {
        e.render(64, song === undefined ? 0 : 1, song === undefined ? 0 : song + (i / sr / 60) * bpm, bpm);
        const a = F().subarray(e.outl() >> 2, (e.outl() >> 2) + 64);
        for (const v of a) {
          if (!(M.abs(v) < 1.01)) o.broken++;
          o.peak = M.max(o.peak, M.abs(v));
        }
        const c = e.nevents(),
          q = F().subarray(e.events() >> 2, (e.events() >> 2) + c * 6);
        for (let k = 0; k < c; k++) out.push({ s: q[k * 6], p: q[k * 6 + 1], k: q[k * 6 + 3], v: q[k * 6 + 4], t: q[k * 6 + 5] });
      }
      o.now += n / sr;
      return out;
    },
  };
  for (const [id, v] of start.q) o.set(id, v);
  start.pieces.forEach((b, i) => {
    const u = Buffer.from(b, "base64");
    o.piece(i, u.length ? new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)) : null);
  });
  return o;
}
const seatOf = (i) => {
  const u = Buffer.from(start.pieces[i], "base64");
  return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length));
};
/* a stroke: beat, drum, which stroke, how hard, little strokes before it, chance, share of the ghost notes, and which die it hangs on */
/* four quarters on the first drum, with little strokes before some of them */
const quarters = (orn = 0) => [1, 4, 1, 0, 4, ...[0, 1, 2, 3].flatMap((b) => [b, 0, 0, 0.8, orn, 1, 0, b])];

console.log("time");
{
  const m = machine();
  m.set("human", 0);
  m.piece(10, quarters());
  check(m.run(48000).length === 0, "nothing starts by itself");
  m.set("play", 1);
  check(m.run(48000).length === 0, "it waits for the song");
  const t0 = m.now,
    ev = m.run(48000 * 8, 0),
    off = ev.map((q, i) => (q.t - t0 - i * 0.5) * 1000);
  check(ev.length === 16, "sixteen quarters in eight seconds: " + ev.length);
  check(M.max(...off.map(M.abs)) < 0.05, "on the beat to " + M.max(...off.map(M.abs)).toFixed(3) + " ms when human is at zero");
  check(m.run(48000).length <= 1, "it stops with the song");
}
for (const [orn, name, n] of [
  [1, "a flam", 1],
  [2, "a drag", 2],
  [3, "a ruff", 3],
]) {
  const m = machine();
  m.set("human", 0);
  m.piece(10, quarters(orn));
  m.set("play", 1);
  m.run(9600);
  const t0 = m.now,
    ev = m.run(48000 * 4, 0).filter((q) => q.v > 0.6);
  const off = ev.map((q) => {
    const x = (q.t - t0) / 0.5;
    return M.abs(x - M.round(x)) * 500;
  });
  check(ev.length === 8 && M.max(...off) < 0.05, name + " leads into the beat, the big stroke is on it");
}
console.log("loops");
{
  const m = machine();
  m.set("human", 0.5);
  m.set("fills", 0);
  m.set("play", 1);
  let first = 0,
    same = true,
    twice = 0;
  for (let round = 0; round < 12; round++) {
    const ev = m.run(96000, 8);
    if (round === 1) first = ev.length;
    const last = {};
    for (const q of ev) {
      const id = [q.s, q.p, q.k].join();
      if (last[id] !== undefined && q.t - last[id] < 0.03 && q.v > 0.45) twice++;
      last[id] = q.t;
    }
    if (round > 1 && M.abs(ev.length - first) > first * 0.35) same = false;
  }
  check(same, "every round has about as many strokes: " + first);
  check(twice < 4, "nothing is struck twice where the loop closes: " + twice);
}
console.log("people");
{
  const m = machine();
  m.set("human", 0.5);
  m.piece(10, [1, 4, 0.25, 0, 16, ...Array.from({ length: 16 }, (_, i) => [i / 4, 0, 0, 0.7, 0, 1, 0, i]).flat()]);
  m.set("play", 1);
  const t0 = m.now,
    ev = m.run(48000 * 40, 0),
    d = ev.map((q) => {
      const x = (q.t - t0) / 0.125;
      return (x - M.round(x)) * 125;
    }),
    mean = d.reduce((a, b) => a + b, 0) / d.length,
    sd = M.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length);
  let c = 0;
  for (let i = 1; i < d.length; i++) c += (d[i] - mean) * (d[i - 1] - mean);
  c /= (d.length - 1) * sd * sd;
  console.log(`       ${sd.toFixed(1)} ms of 125, from stroke to stroke ${c.toFixed(2)}`);
  check(sd > 4 && sd < 13 && c > 0.45, "they are off like real drummers: together, not at random");
}
console.log("look ahead");
{
  const m = machine();
  m.set("human", 0);
  m.set("lookahead", 1);
  m.run(4800);
  const t0 = m.now;
  m.e.midi(144, 36, 100);
  const ev = m.run(9600);
  check(
    ev.length === 1 && M.abs(ev[0].t - t0 - 0.06) < 0.0002,
    "a note from a clip comes sixty milliseconds later: " + ((ev[0]?.t - t0) * 1000).toFixed(2),
  );
}
{
  const m = machine();
  m.set("human", 0);
  m.set("lookahead", 1);
  m.piece(10, quarters());
  m.set("play", 1);
  m.run(4800);
  const t0 = m.now,
    ev = m.run(48000 * 2, 0);
  check(
    ev.length > 3 && ev.every((q, i) => M.abs(q.t - t0 - i * 0.5 - 0.06) < 0.0002),
    "the rhythm comes just as much later, so live puts both back in place",
  );
}
console.log("changing drums while they play");
{
  const m = machine();
  m.set("play", 1);
  m.e.alone();
  const seat = seatOf;
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) {
    const f = seat(M.floor(r() * 3));
    f[0] = f[1] = f[2] = 1 + M.floor(r() * 12);
    f[3] = i;
    m.piece(M.floor(r() * 8), r() < 0.2 ? null : f);
    for (const id of IDS) if (id && r() < 0.05 && !["play", "lookahead", "apart"].includes(id)) m.set(id, r() * 3 - 1);
    m.set("volume", 0.8);
    if (r() < 0.3) m.e.midi(144, 30 + M.floor(r() * 40), 1 + M.floor(r() * 126));
    m.run(64 * (1 + M.floor(r() * 60)));
  }
  check(m.broken === 0, "three hundred changes, nothing breaks");
}
console.log("solo, hall and mute");
{
  const m = machine();
  m.set("human", 0);
  const hit = (d) => {
      m.e.strike(d, 0, 0.8, 0, 0);
      m.run(24000);
      const p = m.peak;
      m.run(48000 * 4);
      return p;
    },
    a = hit(0),
    b = hit(1);
  m.set("drum2solo", 1);
  m.run(24000);
  const c = hit(0),
    d = hit(1);
  check(
    c < a * 0.02 && d > b * 0.5,
    `solo: the others are silent, it is not: ${a.toFixed(3)} -> ${c.toFixed(4)}, ${b.toFixed(3)} -> ${d.toFixed(3)}`,
  );
  m.set("drum2solo", 0);
  m.set("drum1mute", 1);
  m.run(24000);
  check(hit(0) < a * 0.02 && hit(1) > b * 0.5, "mute: the other way round");
  m.set("drum1mute", 0);
  m.set("space", 0.9);
  m.set("place", 3);
  m.run(9600);
  const tail = (w) => {
    m.set("drum1hall", w);
    m.run(4800);
    m.e.strike(0, 0, 0.8, 0, 0);
    m.run(48000 * 2);
    m.run(24000);
    const p = m.peak;
    m.run(48000 * 9);
    return p;
  };
  const none = tail(0),
    some = tail(1),
    much = tail(2);
  check(none < some * 0.2 && much > some * 1.5, `hall of one drum: ${none.toFixed(4)}, ${some.toFixed(4)}, ${much.toFixed(4)}`);
}
console.log("four patterns");
{
  const m = machine(),
    lane = (n, v = 0.8, k = 0, chance = 1, die) => [
      1,
      4,
      4 / n,
      0,
      n,
      ...Array.from({ length: n }, (_, i) => [(i * 4) / n, 0, k, v, 0, chance, 0, die ?? i]).flat(),
    ];
  m.set("human", 0);
  m.set("life", 0);
  m.piece(10, lane(4));
  m.piece(13, lane(8));
  m.piece(14, lane(2));
  m.piece(15, null);
  m.set("play", 1);
  const n = [0, 1, 2, 3].map((p) => {
    m.set("pattern", p);
    m.run(4800, p * 8);
    return m.run(96000 - 4800, p * 8 + 0.2).length;
  });
  check(
    M.abs(n[0] - 3) <= 1 && M.abs(n[1] - 7) <= 1 && M.abs(n[2] - 1) <= 1 && n[3] === 0,
    "each plays its own, an empty one nothing: " + n.join(", "),
  );
  m.set("pattern", 0);
  m.set("play", 0);
  m.run(48000);
  check(m.run(48000).length === 0, "silence in between");
  m.e.midi(144, 13, 100);
  const a = m.run(96000).length;
  m.e.midi(144, 14, 100);
  m.run(9600);
  const b = m.run(96000 - 9600).length;
  m.e.midi(128, 14, 0);
  m.run(9600);
  const c = m.run(96000 - 9600).length;
  m.e.midi(128, 13, 0);
  m.run(24000);
  const d = m.run(96000).length;
  check(a >= 7 && b <= 2 && c >= 5 && d === 0, `held by keys, the last one counts, letting go stops: ${a}, ${b}, ${c}, ${d}`);
  const hard = (vel) => {
    m.e.midi(144, 12, vel);
    const v = m.run(96000).map((q) => q.v);
    m.e.midi(128, 12, 0);
    m.run(24000);
    return v.reduce((x, y) => x + y, 0) / v.length;
  };
  const soft = hard(40),
    full = hard(100);
  check(soft < full * 0.55, `the key's velocity is how hard it is played: ${soft.toFixed(2)}, ${full.toFixed(2)}`);
}
{
  const m = machine();
  m.set("human", 0);
  m.set("life", 0);
  m.piece(10, [1, 4, 0.5, 0, 8, ...[0.9, 0.2, 0.6, 0.3, 0.8, 0.2, 0.5, 0.35].map((v, i) => [i / 2, 0, 0, v, 0, 1, 0, i]).flat()]);
  m.set("play", 1);
  m.run(9600, 0);
  const L = [1, 0.7, 0.4, 0.1].map((d) => {
    m.set("density", d);
    m.run(4800, 16);
    return m.run(96000, 16.2).length;
  });
  check(L[0] === 8 && L[0] > L[1] && L[1] > L[2] && L[2] > L[3], "density leaves out the soft ones first: " + L.join(", "));
}
{
  /* a step that is split hangs on one die: all of it or nothing */
  const m = machine();
  m.set("human", 0);
  m.set("life", 0);
  m.piece(10, [1, 1, 0.25, 0, 4, ...[0, 1, 2, 3].map((i) => [i / 4, 0, 0, 0.8, 0, 0.5, 0, 5]).flat()]);
  m.set("play", 1);
  const per = Array(64).fill(0),
    t0 = m.now;
  for (const q of m.run(48000 * 32, 0)) per[M.floor((q.t - t0) / 0.5 + 0.01)]++;
  const some = per.filter((n) => n > 0 && n < 4).length,
    all = per.filter((n) => n === 4).length;
  check(some === 0 && all > 16 && all < 48, `chance: a split step comes whole or not at all, ${all} of 64`);
}
console.log("shape of every drum");
{
  /* loudness in the first moment and later on */
  const env = (at, su) => {
    const m = machine();
    m.set("space", 0);
    m.set("life", 0);
    m.set("drum1attack", at);
    m.set("drum1sustain", su);
    m.run(9600);
    m.e.strike(0, 0, 0.8, 0, 0);
    m.run(64);
    let a = 0,
      b = 0;
    for (let i = 0; i < 40; i++) {
      const p = (m.run(256), m.peak);
      if (i < 3) a = M.max(a, p);
      if (i > 24) b = M.max(b, p);
    }
    return [a, b].map((v) => 20 * M.log10(v));
  };
  const [a0, b0] = env(0, 0),
    [a1, b1] = env(1, 0),
    [a2, b2] = env(-1, 0),
    [a3, b3] = env(0, 1),
    [a4, b4] = env(0, -1),
    f = (x) => x.toFixed(1);
  check(
    a1 > a0 + 4 && a2 < a0 - 5 && M.abs(b1 - b0) < 2.5 && M.abs(b2 - b0) < 2.5,
    `attack: ${f(a1 - a0)} and ${f(a2 - a0)} db at first, ${f(b1 - b0)} and ${f(b2 - b0)} later`,
  );
  check(
    b3 > b0 + 6 && b4 < b0 - 10 && M.abs(a3 - a0) < 4.5 && M.abs(a4 - a0) < 7,
    `sustain: ${f(b3 - b0)} and ${f(b4 - b0)} db later, ${f(a3 - a0)} and ${f(a4 - a0)} at first`,
  );
}
{
  /* where the lowest partial of one drum is, by looking for it */
  const pitch = (co, fi) => {
    const m = machine(),
      f = seatOf(0);
    f[0] = f[1] = f[2] = 1;
    m.set("space", 0);
    m.set("life", 0);
    m.set("noise", 0);
    m.piece(0, f);
    m.set("drum1coarse", co);
    m.set("drum1fine", fi);
    m.run(24000);
    m.e.strike(0, 0, 0.7, 0, 0);
    m.run(4800);
    const x = [];
    for (let i = 0; i < 48000 / 64; i++) {
      m.run(64);
      x.push(...new Float32Array(m.e.memory.buffer, m.e.outl(), 64));
    }
    const at = (h) => {
      let a = 0,
        b = 0;
      for (let i = 0; i < x.length; i++) {
        const w = 0.5 - 0.5 * M.cos((2 * M.PI * i) / x.length);
        a += x[i] * w * M.cos((2 * M.PI * h * i) / 48000);
        b += x[i] * w * M.sin((2 * M.PI * h * i) / 48000);
      }
      return M.hypot(a, b);
    };
    let best = 0,
      hz = 0;
    for (let h = 50; h < 700; h *= 1.004) {
      const v = at(h);
      if (v > best) ((best = v), (hz = h));
    }
    for (const st of [1.001, 1.0002]) {
      let k = hz;
      for (let j = -6; j <= 6; j++) {
        const v = at(hz * st ** j);
        if (v > best) ((best = v), (k = hz * st ** j));
      }
      hz = k;
    }
    return hz;
  };
  const p0 = pitch(0, 0),
    cents = (p) => 1200 * M.log2(p / p0),
    L = [cents(pitch(7, 0)), cents(pitch(-5, 0)), cents(pitch(0, 40)), cents(pitch(2, -30))];
  check(
    M.abs(L[0] - 700) < 8 && M.abs(L[1] + 500) < 8 && M.abs(L[2] - 40) < 8 && M.abs(L[3] - 170) < 8,
    `coarse and fine, from ${p0.toFixed(1)} hz: ${L.map((v) => v.toFixed(0)).join(", ")} cents`,
  );
}
{
  const m = machine();
  m.set("life", 0);
  const roll = (w) => {
      m.e.midi(176, 1, w);
      m.run(4800);
      m.e.way(4);
      m.e.midi(144, 36, 100);
      m.run(48000);
      const v = m.run(48000).map((q) => q.v);
      m.e.midi(128, 36, 0);
      m.run(48000);
      return v.reduce((a, b) => a + b, 0) / v.length;
    },
    a = roll(10),
    b = roll(127);
  m.e.way(0);
  const one = (w) => {
      m.e.midi(176, 1, w);
      m.run(4800);
      m.e.midi(144, 36, 100);
      const v = m.run(9600)[0].v;
      m.e.midi(128, 36, 0);
      m.run(24000);
      return v;
    },
    c = one(10),
    d = one(127);
  check(b > 2 * a, `the mod wheel moves a held roll: ${a.toFixed(2)}, ${b.toFixed(2)}`);
  check(M.abs(c - d) < 0.02, `and not a single stroke: ${c.toFixed(2)}, ${d.toFixed(2)}`);
}
console.log("places");
{
  const L = [];
  for (let p = 0; p < 12; p++) {
    const m = machine();
    m.set("human", 0);
    m.set("space", 0.8);
    m.set("place", p);
    m.run(24000);
    m.e.strike(0, 0, 0.9, 0, 0);
    let t = 0;
    for (let i = 0; i < 100; i++) {
      m.run(4800);
      if (m.peak > 0.0008) t = i * 0.1;
    }
    L.push(t);
    if (m.broken) check(false, "place " + p + " breaks");
  }
  console.log("       still to be heard after " + L.join(", ") + " s");
  check(L[6] > L[3] && L[3] > L[0] && L[0] > L[1], "a cistern rings longer than a church, a church longer than a hall, a hall longer than a studio");
  const m = machine();
  m.set("play", 1);
  m.e.alone();
  for (let i = 0; i < 60; i++) {
    m.set("place", i % 12);
    m.set("decay", 0.1 + (i % 7) * 0.6);
    m.run(3000);
  }
  check(m.broken === 0 && m.peak <= 1, "it can be carried from place to place while it plays");
}
console.log("wiping");
{
  const m = machine();
  m.set("place", 6);
  m.set("space", 0.9);
  m.set("play", 1);
  m.e.alone();
  m.run(96000);
  m.e.play(0);
  for (let i = 0; i < 20; i++) m.e.still(i);
  m.run(48000);
  check(m.peak < 1e-6, "after twenty steps nothing is left ringing: " + m.peak.toExponential(1));
  m.e.strike(0, 0, 0.8, 0, 0);
  m.run(9600);
  check(m.peak > 0.05, "and it plays again");
}
console.log("bent far up");
{
  /* high partials that ring for seconds, pressed up by almost an octave: they have to fade like all others */
  const m = machine(),
    f = seatOf(0);
  f[0] = f[1] = f[2] = 1;
  const B = 6 + 28;
  f[B + 1] = 120; // pitch
  f[B + 2] = 160; // partials
  f[B + 5] = 8; // how long
  f[B + 6] = 3000;
  f[B + 14] = 12000;
  const S = 6 + 108;
  f[S + 11] = 1;
  f[S + 12] = 1.9;
  f[S + 13] = 60;
  m.piece(0, f);
  m.run(4800);
  m.e.strike(0, 0, 0.8, 0, 0);
  m.run(24000);
  const p0 = m.peak;
  m.run(48000 * 2);
  m.run(48000);
  check(p0 > 0.02 && m.peak < p0 * 0.8, `${p0.toFixed(3)} at first, ${m.peak.toFixed(3)} after two seconds`);
}
console.log("other rates");
for (const sr of [22050, 44100, 88200, 96000, 192000]) {
  const m = machine(sr);
  m.set("play", 1);
  m.run(sr * 3, 0);
  check(m.broken === 0 && m.peak > 0.1 && m.peak <= 1, sr + " hz, peak " + m.peak.toFixed(2));
}
console.log("several drums on one key");
{
  const m = machine(),
    keys = Array(128 * 8).fill(-1);
  m.set("human", 0);
  keys[60 * 8] = 0;
  keys[60 * 8 + 2] = 1;
  keys[61 * 8 + 1] = 0;
  m.piece(9, keys);
  m.run(4800);
  m.e.midi(144, 60, 100);
  const both = m.run(9600);
  m.e.midi(128, 60, 0);
  m.e.midi(144, 61, 100);
  const one = m.run(9600).filter((q) => q.p === 0);
  m.e.midi(128, 61, 0);
  check(
    both.length === 2 &&
      both[0].s !== both[1].s &&
      both.find((q) => q.s === 2).k === 1 &&
      M.abs(both[0].t - both[1].t) < 1e-6 &&
      M.abs(both[0].v - both[1].v) < 0.08,
    "one key strikes two drums at once, each with its own stroke: " + JSON.stringify(both.map((q) => [q.s, q.k, +q.v.toFixed(3), +q.t.toFixed(4)])),
  );
  check(one.length === 1 && one[0].s === 1, "the key beside it only one");
  m.e.way(4);
  m.e.midi(144, 60, 100);
  const roll = m.run(48000);
  m.e.midi(128, 60, 0);
  m.run(9600);
  const after = m.run(24000).length;
  check(
    [0, 2].every((s) => roll.filter((q) => q.s === s).length > 6) && after === 0,
    "held for a roll both roll, and both stop: " + roll.length + ", " + after,
  );
  const old = Array(128 * 3).fill(0);
  for (let n = 0; n < 128; n++) old[n * 3] = -1;
  old.splice(50 * 3, 3, 1, 0, 0);
  m.piece(9, old);
  m.e.way(0);
  m.run(4800);
  m.e.midi(144, 50, 100);
  const was = m.run(9600).filter((q) => q.p === 0);
  check(was.length === 1 && was[0].s === 1, "keys from an older project still work");
}
console.log("the players of a section");
{
  const spread = (loose, by = "rhythm") => {
    const m = machine(),
      f = seatOf(1);
    f[0] = f[1] = f[2] = 8;
    m.piece(1, f);
    m.set("human", 0);
    m.set("life", 0);
    m.set("drum2timing", loose);
    m.run(4800);
    const D = [];
    if (by === "rhythm") {
      m.piece(10, [1, 4, 1, 0, 4, ...[0, 1, 2, 3].flatMap((b) => [b, 1, 0, 0.8, 0, 1, 0, b])]);
      m.set("play", 1);
      const t0 = m.now;
      for (const q of m.run(48000 * 30, 0)) {
        const x = (q.t - t0) / 0.5;
        D.push((x - M.round(x)) * 500);
      }
    } else
      for (let i = 0; i < 40; i++) {
        const t0 = m.now;
        m.e.midi(144, 60, 100);
        m.e.strike(1, 0, 0.8, 0, 0);
        for (const q of m.run(14400)) D.push((q.t - t0) * 1000);
      }
    const mean = D.reduce((a, b) => a + b, 0) / D.length;
    return { sd: M.sqrt(D.reduce((a, b) => a + (b - mean) ** 2, 0) / D.length), mean, far: M.max(...D.map(M.abs)), low: M.min(...D), n: D.length };
  };
  const [a, b, c] = [0, 0.5, 1].map((x) => spread(x)),
    [d, e, f] = [0, 0.5, 1].map((x) => spread(x, "hand"));
  console.log(
    `       in a rhythm ${[a, b, c].map((q) => q.sd.toFixed(1)).join(", ")} ms, by hand ${[d, e, f].map((q) => q.sd.toFixed(1)).join(", ")} ms, the last one after ${[d, e, f].map((q) => q.far.toFixed(0)).join(", ")}`,
  );
  check(a.sd < 0.1 && b.sd > 9 && b.sd < 25 && c.sd > 2.2 * b.sd, "timing: from one hand to a loose crowd");
  check(M.abs(c.mean) < 16, "and the beat stays where it is: " + c.mean.toFixed(1) + " ms");
  check(d.far < 0.1 && M.abs(f.low) < 1 && f.sd > 2 * e.sd, "struck by hand, the first one is there at once and the others follow");
}
{
  const { exports: e } = new WebAssembly.Instance(mod, { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } });
  e.init(48000);
  const F = () => new Float32Array(e.memory.buffer),
    low = (odd) => {
      e.param(48, odd);
      F().set(seatOf(1).slice(6), e.inbox() >> 2);
      e.seatDrum(0, 8, 0, 4, 1, 77);
      return Array.from({ length: 8 }, (_, i) => 12 * M.log2(F()[e.modes(i, 0) >> 2]));
    },
    wide = (L) => M.max(...L) - M.min(...L),
    [a, b, c] = [0, 0.5, 1].map(low);
  check(
    wide(a) < 0.25 && wide(b) > 1.2 && wide(b) < 3.2 && wide(c) > 4.5,
    `tone: eight drums ${[a, b, c].map((L) => wide(L).toFixed(2)).join(", ")} semitones from the lowest to the highest`,
  );
  check(M.abs(a[0] - c[0]) < 0.01, "and the first player keeps the pitch of the drum");
  const s = [...c].sort((x, y) => x - y),
    gap = M.max(...s.slice(1).map((x, i) => x - s[i]));
  check(gap < 2, `no two alike and no holes, the largest step is ${gap.toFixed(2)}`);
}
{
  const m = machine(),
    f = seatOf(1);
  f[0] = f[1] = f[2] = 6;
  m.piece(1, f);
  for (const id of ["drum2timing", "drum2tone", "drum2spacing"])
    for (const v of [0, 1, 0.3, 0.8]) (m.set(id, v), m.e.strike(1, 0, 0.9, 0, 0), m.run(4800));
  check(m.broken === 0 && m.peak > 0.001, "all three can be moved while it plays");
}
console.log("what modulators reach");
{
  /* eight modulators of 25 numbers, then how many links, then the links: which, whose, what, how far */
  const motion = (k, v, links) => [k, ...v, ...Array(24 - v.length).fill(0), ...Array(7 * 25).fill(0), links.length, ...links.flat()],
    beat16 = [1, 4, 0.25, 0, 16, ...Array.from({ length: 16 }, (_, i) => [i / 4, i % 2, 0, i % 4 ? 0.4 : 0.8, 0, 1, 0, i]).flat()],
    take = (links) => {
      const m = machine();
      m.set("human", 0);
      m.set("life", 0);
      m.piece(10, beat16);
      if (links) m.piece(8, motion(8, [16], links)); // it climbs from 0 to 1 over sixteen beats
      m.set("play", 1);
      m.run(4800, 0);
      const parts = [0, 1, 2, 3].map((q) => {
        const ev = m.run(48000 * 2, 0.2 + q * 4);
        return { n: ev.length, v: ev.reduce((a, e) => a + e.v, 0) / M.max(1, ev.length), p: m.peak };
      });
      m.run(9600, 14);
      return { parts, val: m.e.nlinked() ? m.e.linked(0) : null };
    },
    plain = take(null),
    thin = take([[0, -1, 53, -1]]),
    one = take([[0, 1, 53, -1]]),
    soft = take([[0, -1, 52, -0.7]]);
  console.log(
    "       strokes in every bar " +
      [plain, thin, one].map((x) => x.parts.map((q) => q.n).join(" ")).join(" | ") +
      ", how hard " +
      soft.parts.map((q) => q.v.toFixed(2)).join(" "),
  );
  check(thin.parts[3].n < plain.parts[3].n * 0.4 && thin.parts[0].n > plain.parts[0].n * 0.8, "a ramp empties the rhythm from bar to bar");
  check(one.parts[3].n > thin.parts[3].n && one.parts[3].n < plain.parts[3].n, "or only the part of one drum");
  check(soft.parts[3].v < soft.parts[0].v * 0.55, "and the dynamics follow it");
  check(thin.val > 0.85 && thin.val <= 1, "the window hears what every link brings: " + thin.val.toFixed(2));
  const ring = (a) => {
    const m = machine();
    m.set("space", 0);
    m.piece(8, motion(10, [], [[0, 0, 51, a]])); // the mod wheel on the sustain of one drum
    m.e.midi(176, 1, 127);
    m.run(48000);
    m.e.strike(0, 0, 0.8, 0, 0);
    m.run(14400);
    m.run(9600);
    return m.peak;
  };
  const [lo, mid, hi] = [-1, 0, 1].map(ring);
  check(lo < mid * 0.6 && hi > mid * 1.5, `the sustain of a drum by the mod wheel: ${lo.toFixed(4)}, ${mid.toFixed(4)}, ${hi.toFixed(4)}`);
}
console.log(bad ? bad + " failed" : "all fine");
process.exit(bad ? 1 : 0);
