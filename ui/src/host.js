/* the way out of the page: to the plugin around it, or, in a browser, to an engine of its own.
   both get the same words. numbers go over as [id, value], bigger things in pieces, and only what changed */
const Q = {
    force: 0,
    feel: 1,
    mix: 2,
    char: 3,
    silk: 4,
    wool: 5,
    poly: 6,
    layer: 7,
    rattle: 8,
    ring: 9,
    answer: 10,
    hand: 11,
    kind: 12,
    decay: 13,
    tone: 14,
    dist: 15,
    drive: 16,
    crush: 17,
    skip: 18,
    spring: 19,
    back: 20,
    backLen: 21,
    tex: 22,
    pace: 23,
    together: 24,
    depth: 25,
    human: 26,
    vol: 27,
    morph: 28,
    swing: 30,
    fill: 31,
    lx: 32,
    ly: 33,
    lz: 34,
    turn: 35,
    ears: 36,
    play: 37,
    look: 38,
    apart: 39,
    place: 40,
    pattern: 41,
    density: 42,
  },
  QN = Object.fromEntries(Object.entries(Q).map(([k, v]) => [v, k])),
  NQ = 43, // so many for the whole stage
  QS = ["a", "d", "h", "vol", "mute", "solo", "wet", "att", "sus", "coarse", "fine", "loose", "odd", "wide"], // of every drum, one after the other, from QSEAT on
  QSEAT = 48,
  QALL = QSEAT + 8 * QS.length,
  PIECE = { motion: 8, keys: 9, pattern: 10, goal: 11, mine: 12 }; // 13 to 15: patterns two to four
const Host = (() => {
  const back = window.__JUCE__?.backend,
    H = { on: !!back, open: false, info: {}, store: {} };
  const b64 = (d) => {
    const b = new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    let s = "";
    for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    return btoa(s);
  };
  /* until the plugin has said what there is, the page has nothing to say but that it is ready: what it starts with must never replace what somebody made */
  H.send = (m) => {
    if (!H.open && !m.ready) return;
    const plain = (m) => {
      if (m.piece) m = { ...m, piece: m.piece.map(([p, d]) => [p, d ? b64(d) : ""]) };
      if (m.q) m = { ...m, q: Object.entries(m.q).flatMap(([k, v]) => [+k, +v]) };
      return m;
    };
    if (m.bench) m = { ...m, bench: plain(m.bench) };
    back.emitEvent("ui", plain(m));
  };
  /* everything the page keeps between days: ensembles of your own and drums it was taught */
  H.keep = (key, value) => {
    H.store[key] = value;
    if (H.on) back.emitEvent("ui", { keep: [key, JSON.stringify(value)] });
    else
      try {
        localStorage.setItem("perkiestra." + key, JSON.stringify(value));
      } catch (e) {
        return false;
      }
    return true;
  };
  H.listen = (f) => back.addEventListener("host", f);
  if (!H.on)
    for (const key of ["own", "learned", "ears", "rhythms", "fav", "taste"])
      try {
        H.store[key] = JSON.parse(localStorage.getItem("perkiestra." + key) || "null");
      } catch (e) {}
  return H;
})();
