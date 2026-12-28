// The engine as the page has it (ui/engine.wasm), without a browser: does the player keep time, do loops hold together, does anything break?
//   node tests/engine.mjs
import fs from "fs";
const root = new URL("..", import.meta.url),
  mod = new WebAssembly.Module(fs.readFileSync(new URL("ui/engine.wasm", root))),
  M = Math;
const start = JSON.parse(fs.readFileSync(new URL("ui/default.json", root), "utf8"));
const IDS =
  "force life space character silk wool polyester layers noise ring answer handover becomes decay air distance drive crush skip spring backwards approach rolls pace together depth human volume morph tune swing fills youx youy youz youturn listening play lookahead apart place".split(
    " ",
  );
while (IDS.length < 48) IDS.push("");
for (let s = 1; s <= 8; s++) for (const k of ["around", "distance", "height", "loudness", "mute", "solo", "hall"]) IDS.push("drum" + s + k);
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
/* four quarters on the first drum, with little strokes before some of them */
const quarters = (orn = 0) => [1, 4, 1, 0, 4, ...[0, 1, 2, 3].flatMap((b) => [b, 0, 0, 0.8, orn, 1, 0])];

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
  m.piece(10, [1, 4, 0.25, 0, 16, ...Array.from({ length: 16 }, (_, i) => [i / 4, 0, 0, 0.7, 0, 1, 0]).flat()]);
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
console.log(bad ? bad + " failed" : "all fine");
process.exit(bad ? 1 : 0);
