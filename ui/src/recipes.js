/* what drums are made of, and what follows from it.
   a recipe: shape, w across and deep in cm, shell and its wall in mm, skin and its thickness in mm, how tight (0 to 1), a second skin or not,
   paste in the middle, cloth on it, and what lies or hangs on it. model() turns that into notes and ringing times the way physics does it, roughly.
   a drum that was fitted to recordings keeps its fitted numbers: changing its recipe only moves them by as much as the model moves */
"use strict";
/* skins: weight (kg in a cubic metre), what they lose inside, how much of the high end they keep, usual thickness, colour */
const SKINS = {
    goat: [950, 0.02, 1, 0.5, "#cdbf9f", "thin, dry and quick"],
    calf: [1000, 0.016, 1.1, 0.6, "#ddd3ba", "even and warm, as on old orchestral drums"],
    cow: [1050, 0.024, 0.75, 1.8, "#b9a07a", "thick and heavy. wants a stick"],
    fish: [900, 0.018, 1.25, 0.22, "#c3cfc4", "very thin and bright, as on egyptian goblet drums"],
    plastic: [1390, 0.008, 1.7, 0.25, "#cfd8de", "clear, rings longer than any animal"],
    paper: [700, 0.035, 0.9, 0.15, "#e4dfd2", "crackles more than it rings"],
    rubber: [1100, 0.09, 0.4, 1.5, "#6d7479", "dull and soft. bends a lot"],
  },
  /* shells and plates: how fast sound runs in them (m/s), what they lose, how much of it is heard, weight, colour */
  SHELLS = {
    "soft wood": [3600, 0.017, 0.05, 450, "#bc834f", "light and warm"],
    "hard wood": [4000, 0.011, 0.06, 750, "#99694a", "dense, with a clear knock"],
    clay: [3700, 0.006, 0.07, 1900, "#c5777a", "fired clay: a short ping in it"],
    gourd: [2000, 0.03, 0.06, 300, "#a9a160", "a dried fruit. light and papery"],
    brass: [3500, 0.0012, 0.1, 8500, "#b8a35c", "rings along"],
    copper: [3750, 0.002, 0.07, 8900, "#b5745a", "softer than brass"],
    bronze: [3400, 0.0008, 0.1, 8700, "#a98f63", "what cymbals and gongs are made of"],
    iron: [5000, 0.0016, 0.12, 7800, "#7f8b94", "hard and loud"],
    glass: [5300, 0.001, 0.1, 2500, "#86b6bd", "thin and high"],
    plastic: [1900, 0.05, 0.02, 1200, "#838bcc", "says nothing of its own"],
  },
  SHAPES = {
    barrel: ["barrel", "bulges in the middle, a skin on both ends or on one"],
    tube: ["tube", "straight sides"],
    kettle: ["kettle", "a closed bowl under the skin. gives a clear note"],
    goblet: ["goblet", "a bowl on a narrow neck, open below. the air in it makes the low stroke"],
    glass: ["hourglass", "narrow in the middle, cords between the skins"],
    frame: ["frame", "a hoop with a skin, almost no shell"],
    box: ["box", "no skin. a wooden face, and air behind it"],
    gong: ["plate", "no skin. metal that hangs free, thin ones crash, thick ones ring"],
    bell: ["bell", "no skin. bent metal, open at one end"],
    gourd: ["gourd", "a hollow thing with something loose in it"],
  },
  HASSKIN = new Set(["barrel", "tube", "kettle", "goblet", "glass", "frame"]),
  /* what it is struck with: how long it stays on the skin in ms, how much of the touch is heard, how high that is, how many fingers, how far apart */
  TOOLS = {
    fingers: [0.9, 0.35, 2800, 1, 0.6, 1],
    "flat hand": [3.2, 0.45, 1000, 3, 0.8, 1],
    "sharp hand": [0.28, 0.85, 3900, 1, 0.6, 0.9],
    "thin stick": [0.42, 0.3, 4200, 1, 0.6, 0.9],
    "thick stick": [1, 0.24, 2100, 1, 0.6, 1],
    "wooden mallet": [1.8, 0.2, 1500, 1, 0.6, 1],
    "felt beater": [5.6, 0.09, 600, 1, 0.6, 1.1],
    "metal rod": [0.14, 0.15, 7000, 1, 0.6, 0.8],
    brush: [0.3, 1.2, 5500, 9, 14, 0.7],
    "rubbing finger": [1.1, 0.5, 2600, 1, 0.6, 0.8],
    shaking: [14, 0.02, 5000, 1, 0.6, 0.02],
  },
  TOOLSAY = {
    fingers: "two or three fingers together",
    "flat hand": "the whole hand, soft and wide",
    "sharp hand": "a slap: the fingers snap",
    "thin stick": "a light stick or a switch",
    "thick stick": "a heavy stick",
    "wooden mallet": "a wooden head on a handle",
    "felt beater": "soft, slow, dark",
    "metal rod": "thin steel, the brightest",
    brush: "wires, all of them a little late",
    "rubbing finger": "a wet finger drawn across. it sticks and slips and makes the skin sing",
    shaking: "not struck at all: the whole thing is moved, and what is loose in it answers",
  },
  HANDS = {
    rings: "nothing else touches it",
    muted: "a hand lies on it, and it stops at once",
    pressed: "a hand or the heel leans on it: higher and shorter",
    "slides up": "the skin is pulled while it rings, the note climbs",
    "slides down": "it is let go while it rings, the note falls",
  };
/* the drums as they are really built, near enough. by: one letter for every stroke, what it is struck with. set: more than one drum, and how large the others are.
   parts: what each of its bodies is. h skin, k the skin on the other side, s shell, p plate, o something else */
const BYL = {
  h: "flat hand",
  f: "fingers",
  a: "sharp hand",
  t: "thin stick",
  k: "thick stick",
  w: "wooden mallet",
  b: "felt beater",
  m: "metal rod",
  u: "brush",
  r: "rubbing finger",
  s: "shaking",
};
const RECIPES = {
  timpani: {
    shape: "kettle",
    w: 66,
    d: 42,
    shell: "copper",
    wall: 1.2,
    skin: "calf",
    thick: 0.3,
    tight: 0.36,
    set: [1, 0.86, 0.76],
    by: "bbbtb",
    parts: "hhh",
  },
  grancassa: { shape: "tube", w: 92, d: 46, shell: "soft wood", wall: 9, skin: "calf", thick: 0.6, tight: 0.59, two: 1, by: "bbwb", parts: "hk" },
  snare: {
    shape: "tube",
    w: 36,
    d: 15,
    shell: "soft wood",
    wall: 7,
    skin: "plastic",
    thick: 0.25,
    tight: 0.72,
    two: 1,
    wires: 1,
    by: "tttt",
    parts: "hks",
  },
  cymbal: { shape: "gong", w: 48, d: 3, shell: "bronze", wall: 1.1, by: "bttt", parts: "p" },
  tamtam: { shape: "gong", w: 95, d: 5, shell: "bronze", wall: 2.4, by: "bbtb", parts: "p" },
  tanggu: { shape: "barrel", w: 46, d: 40, shell: "hard wood", wall: 18, skin: "cow", thick: 1.5, tight: 0.64, two: 1, by: "kkkk", parts: "hks" },
  bangu: { shape: "kettle", w: 12, d: 9, shell: "hard wood", wall: 40, skin: "cow", thick: 1.6, tight: 0.95, by: "tttt", parts: "hhs" },
  luo: { shape: "gong", w: 31, d: 4, shell: "brass", wall: 1.5, set: [1, 0.72, 0.55], by: "wwttt", parts: "ppp" },
  khets: {
    shape: "frame",
    w: 58,
    d: 13,
    shell: "soft wood",
    wall: 12,
    skin: "goat",
    thick: 0.8,
    tight: 0.52,
    jingles: "iron",
    jn: 0.5,
    by: "bbbs",
    parts: "hs",
  },
  tabla: {
    shape: "kettle",
    w: 23,
    d: 26,
    shell: "copper",
    wall: 2,
    skin: "goat",
    thick: 0.6,
    tight: 0.22,
    paste: 1,
    set: [1, 0.62],
    by: "hafff",
    parts: "hh",
  },
  mridangam: {
    shape: "barrel",
    w: 19,
    d: 60,
    shell: "hard wood",
    wall: 14,
    skin: "goat",
    thick: 0.9,
    tight: 0.18,
    two: 1,
    paste: 1,
    by: "hfaff",
    parts: "hk",
  },
  darbuka: { shape: "goblet", w: 22, d: 43, shell: "clay", wall: 8, skin: "fish", thick: 0.24, tight: 0.5, by: "hafah", parts: "h" },
  daf: {
    shape: "frame",
    w: 52,
    d: 6,
    shell: "hard wood",
    wall: 9,
    skin: "goat",
    thick: 0.4,
    tight: 0.48,
    jingles: "rings",
    jn: 0.8,
    by: "hhafahs",
    parts: "h",
  },
  bodhran: { shape: "frame", w: 45, d: 12, shell: "hard wood", wall: 9, skin: "goat", thick: 0.7, tight: 0.08, by: "wtttu", parts: "hs" },
  janggu: { shape: "glass", w: 44, d: 70, shell: "soft wood", wall: 12, skin: "goat", thick: 0.6, tight: 0.42, two: 1, by: "wtwt", parts: "hko" },
  buk: { shape: "barrel", w: 42, d: 26, shell: "soft wood", wall: 14, skin: "cow", thick: 1.4, tight: 0.39, two: 1, by: "bhk", parts: "hs" },
  jing: { shape: "gong", w: 38, d: 9, shell: "brass", wall: 4, set: [1, 0.55], by: "bww", parts: "pp" },
  tapan: { shape: "tube", w: 53, d: 32, shell: "soft wood", wall: 8, skin: "goat", thick: 0.9, tight: 0.45, two: 1, by: "wwttwt", parts: "hks" },
  framedrum: { shape: "frame", w: 50, d: 8, shell: "hard wood", wall: 9, skin: "goat", thick: 0.6, tight: 0.53, by: "bbhb", parts: "hs" },
  tabor: {
    shape: "tube",
    w: 27,
    d: 26,
    shell: "hard wood",
    wall: 8,
    skin: "calf",
    thick: 0.5,
    tight: 0.37,
    two: 1,
    wires: 0.25,
    by: "ttt",
    parts: "hks",
  },
  nakers: { shape: "kettle", w: 21, d: 15, shell: "clay", wall: 8, skin: "goat", thick: 0.6, tight: 0.4, set: [1, 0.86], by: "ttt", parts: "hh" },
  buben: {
    shape: "frame",
    w: 36,
    d: 7,
    shell: "soft wood",
    wall: 9,
    skin: "goat",
    thick: 0.5,
    tight: 0.46,
    jingles: "pairs",
    jn: 0.7,
    by: "hfas",
    parts: "h",
  },
  riq: {
    shape: "frame",
    w: 22,
    d: 6,
    shell: "hard wood",
    wall: 8,
    skin: "fish",
    thick: 0.2,
    tight: 0.58,
    jingles: "pairs",
    jn: 1,
    by: "hafaaf",
    parts: "h",
  },
  suitcase: { shape: "box", w: 66, d: 42, shell: "plastic", wall: 3, by: "hukk", parts: "po" },
  bongos: {
    shape: "barrel",
    w: 18,
    d: 17,
    shell: "hard wood",
    wall: 14,
    skin: "calf",
    thick: 0.8,
    tight: 0.67,
    set: [1, 1.2],
    by: "ffahf",
    parts: "hhs",
  },
  congas: {
    shape: "barrel",
    w: 28,
    d: 75,
    shell: "hard wood",
    wall: 13,
    skin: "cow",
    thick: 1.6,
    tight: 0.93,
    set: [1, 1.12],
    by: "ffafhf",
    parts: "hhs",
  },
  pandeiro: {
    shape: "frame",
    w: 28,
    d: 5,
    shell: "hard wood",
    wall: 8,
    skin: "goat",
    thick: 0.4,
    tight: 0.14,
    jingles: "pairs",
    jn: 0.6,
    by: "ffahhr",
    parts: "h",
  },
  surdo: {
    shape: "tube",
    w: 56,
    d: 60,
    shell: "iron",
    wall: 1,
    skin: "goat",
    thick: 0.8,
    tight: 0.49,
    two: 1,
    set: [1, 0.8],
    by: "bbbbht",
    parts: "hhs",
  },
  repique: {
    shape: "tube",
    w: 30,
    d: 31,
    shell: "iron",
    wall: 1,
    skin: "plastic",
    thick: 0.25,
    tight: 0.56,
    two: 1,
    set: [1, 0.5],
    by: "thttttt",
    parts: "hkso",
  },
  cajon: { shape: "box", w: 30, d: 48, shell: "hard wood", wall: 4, wires: 0.4, by: "hafff", parts: "pp" },
  bells: { shape: "bell", w: 9, d: 16, shell: "iron", wall: 1.6, set: [1, 0.8, 1.3], by: "ttttkt", parts: "pppo" },
  shakers: { shape: "gourd", w: 9, d: 24, shell: "gourd", wall: 4, grains: 0.7, by: "sssssms", parts: "p" },
  djembe: { shape: "goblet", w: 33, d: 62, shell: "hard wood", wall: 20, skin: "goat", thick: 0.6, tight: 0.92, by: "hfafaf", parts: "hs" },
  dunun: {
    shape: "tube",
    w: 45,
    d: 65,
    shell: "hard wood",
    wall: 20,
    skin: "cow",
    thick: 1.8,
    tight: 0.59,
    two: 1,
    set: [1, 0.76, 0.6],
    by: "kkkkkm",
    parts: "hhho",
  },
  talking: { shape: "glass", w: 15, d: 28, shell: "hard wood", wall: 8, skin: "goat", thick: 0.9, tight: 0.05, two: 1, by: "tttttf", parts: "hk" },
  taiko: {
    shape: "barrel",
    w: 48,
    d: 55,
    shell: "hard wood",
    wall: 30,
    skin: "cow",
    thick: 2.6,
    tight: 0.89,
    two: 1,
    set: [1, 1.7, 0.56],
    by: "wwwwww",
    parts: "hkho",
  },
};
const EASY = {
  shape: "tube",
  w: 36,
  d: 36,
  shell: "soft wood",
  wall: 10,
  skin: "goat",
  thick: 0.6,
  tight: 0.45,
  two: 0,
  paste: 0,
  cloth: 0,
  wires: 0,
  jingles: "none",
  jn: 0.6,
  grains: 0,
};
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
/* the physics. lengths in metres inside */
function model(r0) {
  const r = { ...EASY, ...r0 },
    a = r.w / 200,
    L = r.d / 100,
    [cm, eta, heard, rho] = SHELLS[r.shell],
    t = r.wall / 1000,
    o = {};
  if (HASSKIN.has(r.shape)) {
    const [ds, loss, bright] = SKINS[r.skin],
      sg = ds * (r.thick / 1000),
      air = 2.04 * a,
      T = 480 * 40 ** r.tight * (0.6 + 0.4 * Math.min(2, r.thick / 0.5)),
      paste = 1 + 1.3 * (r.paste || 0);
    let f = (2.405 / (2 * Math.PI * a)) * Math.sqrt(T / (sg * paste + air));
    const closed = r.shape === "kettle";
    const V = Math.PI * a * a * L * { barrel: 1.25, tube: 1, kettle: 0.62, goblet: 0.5, glass: 0.45, frame: 1 }[r.shape];
    const stiff = (1.42e5 * Math.PI * a * a * 0.69) / V / (sg + air) / 39.5;
    if (closed && r.w > 40) f *= 1.59; // named after its second shape
    const inner = (loss * f) / 2.2,
      rad = 0.9 * ((f * a) / 34) ** 2 * (closed ? 0.35 : 1),
      cloth = 1 + 5 * (r.cloth || 0) ** 1.5;
    o.head = {
      f0: f,
      T0: lim(1 / (inner + rad) / cloth, 0.03, 6),
      fd: lim(f * 2.1 * bright ** 1.5, 60, 4000) / (1 + 1.4 * (r.cloth || 0)),
      load: lim(0.12 + (0.55 * air) / (sg + air), 0.05, 0.8),
      tilt: lim(-0.05 - 0.5 * Math.log10(r.thick / 0.5) + 0.35 * (bright - 1), -1.2, 0.6),
      bend: 0.012 + 0.1 * (1 - r.tight) ** 1.6,
      soft: 1 + 0.35 * Math.log2(Math.max(0.3, r.thick / 0.5)),
    };
    o.back = r.two ? { f0: Math.sqrt((f * 1.05) ** 2 + 0.22 * stiff), T0: o.head.T0 * 0.75, fd: o.head.fd } : null;
    /* the air inside: a bottle, a pipe, or nothing */
    if (!r.two && r.shape === "goblet") {
      const n = a * 0.42;
      o.air = { f: 54.6 * Math.sqrt((Math.PI * n * n) / (V * (L * 0.42 + 1.5 * n))), g: 0.7, T: 0.45 };
    } else if (!r.two && (r.shape === "tube" || r.shape === "barrel") && L > 0.7 * a)
      o.air = { f: 343 / (4 * (L + 0.85 * a)), g: lim(L / a / 12, 0.05, 0.5), T: 0.35 };
    else o.air = null;
    /* the shell: walls of a ring that bend */
    const fs = lim((0.27 * cm * t) / a ** 2 / (r.shape === "frame" ? 2.5 : 1), 110, 3200);
    o.shell = {
      f0: fs,
      T0: lim((2.2 / (eta * fs)) * 0.3, 0.02, 1.6),
      g: heard * lim(0.008 / t, 0.25, 2) ** 0.5 * (r.shape === "frame" ? 0.6 : 1),
      dens: 0.35,
    };
  } else if (r.shape === "gong") {
    const f = (0.47 * cm * t) / a ** 2 / (1 + 3 * (r.d / r.w) * -0.1);
    o.plate = {
      f0: lim(f * (1 + (4 * r.d) / r.w), 25, 4000),
      T0: lim((2.2 / (eta * 60 * (1 + f / 120))) * 1.1, 0.15, 40),
      dens: lim(0.13 * (0.0012 / t) ** 0.3, 0.05, 0.6),
      casc: lim((2.2 - r.wall) * 2.4, 0, 6),
    };
  } else if (r.shape === "box") {
    const b = L,
      f = 0.45 * cm * t * (1 / (2 * a) ** 2 + 1 / b ** 2),
      V = (2 * a) ** 2 * b;
    o.plate = { f0: 54.6 * Math.sqrt(0.0113 / (V * 0.1)), T0: lim((2.2 / (eta * 85)) * 0.2, 0.05, 1.2), dens: 0.6, casc: 0 };
    o.second = { f0: lim(f * 2.2, 90, 3000), T0: lim((2.2 / (eta * f * 2.2)) * 0.35, 0.03, 1), dens: 0.35 };
  } else {
    const f = r.shape === "bell" ? (0.18 * cm * t) / a ** 2 : (0.1 * cm * t) / a ** 2;
    o.plate = { f0: lim(f, 90, 6000), T0: lim((2.2 / (eta * f)) * (r.shape === "bell" ? 0.28 : 0.2), 0.02, 4), dens: 0.7, casc: 0 };
  }
  return o;
}
const JING = {
  pairs: { jn: 6, jg: 1.6, jf: 4300, jt: 0.09, jr: 520, jd: 0.075, ja: 0.002 },
  rings: { jn: 8, jg: 0.9, jf: 3900, jt: 0.12, jr: 420, jd: 0.1, ja: 0.004 },
  iron: { jn: 5, jg: 1.1, jf: 2300, jt: 0.16, jr: 150, jd: 0.13, ja: 0.004 },
  "small bells": { jn: 8, jg: 0.8, jf: 6200, jt: 0.35, jr: 260, jd: 0.16, ja: 0.006 },
};
const ALLJ = ["none", "pairs", "rings", "iron", "small bells"];
const recipeOf = (id) => {
  const d = D[id];
  if (d?.w) return d.w.r;
  return RECIPES[id] ? { ...EASY, two: 0, wires: 0, grains: 0, ...RECIPES[id] } : null;
};
/* the strokes of a drum from the table, as the workshop writes them down */
/* where the hand goes. for sticks it is what the fitting found. for bare hands that number holds the weight of the hand too, so the picture shows where
   such a stroke is really played, and only what somebody moves is added to it */
function placeOf(q, by) {
  const r = q.r ?? 0.5,
    v = !"fha".includes(by)
      ? r
      : q.role === "D"
        ? Math.min(r, 0.24)
        : q.role === "T" || q.role === "H"
          ? lim(r, 0.74, 0.92)
          : q.role === "S"
            ? lim(r, 0.7, 0.92)
            : r;
  return +v.toFixed(2);
}
function strokesOf(id) {
  const d = D[id];
  if (d.w) return JSON.parse(JSON.stringify(d.w.st));
  const by = RECIPES[id].by;
  return d.s.map((q, i) => ({
    with: BYL[by[i]] || "thick stick",
    at:
      (d.b[q.body || 0]?.kind || 0) === 1 && !"pk".includes(RECIPES[id].parts[q.body || 0]) && RECIPES[id].parts[0] === "h"
        ? 1.25
        : placeOf(q, by[i]),
    hand: q.glT
      ? (q.glB ?? 1) > (q.glA ?? 1)
        ? "slides up"
        : q.glB < q.glA
          ? "slides down"
          : "pressed"
      : (q.choke || 0) > 0.55
        ? "muted"
        : (q.choke || 0) > 0.15
          ? "pressed"
          : "rings",
    n: q.n,
    role: q.role,
    base: i,
  }));
}
const autoName = (q) =>
  q.with.replace("flat hand", "hand").replace("sharp hand", "slap").replace("rubbing finger", "rubbed").replace("shaking", "shaken") +
  (q.with === "shaking" ? "" : q.at > 1.12 ? ", shell" : q.at > 0.96 ? ", rim" : q.at > 0.72 ? ", edge" : q.at < 0.28 ? ", middle" : "") +
  (q.hand === "rings" ? "" : ", " + q.hand);
/* what kind of stroke it is, so that rhythms and keys know what to do with it */
function giveRoles(st) {
  const used = new Set(),
    give = (q, ...L) => {
      const r = L.find((x) => !used.has(x)) || L.at(-1);
      used.add(r);
      q.role = r;
    };
  st.forEach((q, i) => (q.role && (q.kept || q.base !== undefined) && !used.has(q.role) ? used.add(q.role) : (q.role = i ? null : "D")));
  if (st[0] && !st.some((q) => q.role === "D")) st[0].role = "D";
  used.add("D");
  for (const q of st) {
    if (q.role) continue;
    if (q.with === "shaking") give(q, "j", "k", "X");
    else if (q.hand === "muted") give(q, "c", "k", "X");
    else if (q.at > 1.12) give(q, "W", "B", "X");
    else if (q.at > 0.96) give(q, "S", "W", "X");
    else if (q.hand === "slides up" || q.hand === "slides down") give(q, "X", "H");
    else if (q.with === "sharp hand") give(q, "S", "T", "X");
    else if (q.with === "fingers" || q.with === "brush") give(q, "k", "T", "X");
    else if (q.hand === "pressed") give(q, "H", "c", "X");
    else give(q, "T", "H", "S", "X", "k");
  }
  return st;
}
/* one stroke in numbers. m: the model, i0: on which body, sh: where the shell is, soft: how the skin gives way */
function strokeSpec(q, m, bodies) {
  const [ct, noise, nf, fing, fsp, gain] = TOOLS[q.with],
    head = bodies.findIndex((b) => b.of === "head" || b.of === "plate"),
    back = bodies.findIndex((b) => b.of === "back" || b.of === "second"),
    sh = bodies.findIndex((b) => b.of === "shell"),
    s = { ...SD, body: Math.max(0, head), r: Math.min(0.95, q.at), ct: ct * (m.head?.soft ?? 1), noise, nf, fing, fsp, gain, rate: ct > 3 ? 9 : 12 };
  if (back >= 0) {
    s.b2 = back;
    s.g2 = 0.45 * (1 - 0.6 * Math.min(1, q.at));
  }
  if (sh >= 0) {
    s.b3 = sh;
    s.g3 = m.shell.g * (q.at > 0.96 ? 9 : 0.5 + q.at);
  }
  if (q.at > 1.12) {
    if (sh >= 0) {
      s.body = sh;
      s.r = 0.4;
      s.b2 = Math.max(0, head);
      s.g2 = 0.08;
      s.g3 = 0;
      s.ct = ct;
    } else if (back >= 0) {
      s.body = back;
      s.b2 = Math.max(0, head);
      s.g2 = 0.2;
      s.r = 0.6;
    } else s.r = 0.95;
  } else if (q.at > 0.96) {
    s.r = 0.88;
    s.gain *= 0.9;
  }
  if (q.with === "rubbing finger") {
    const f = m.head?.f0 ?? m.plate.f0;
    s.rub = lim(f * (q.at < 0.5 ? 1 : 0.5), 22, 900);
    s.hold = 420;
    s.r = lim(s.r, 0.05, 0.9);
    s.rate = 2.4;
  }
  handSpec(q.hand, s);
  if (q.with === "shaking") {
    s.gain = 0.02;
    s.g2 = s.g3 = 0;
    s.rate = 8;
  }
  s.jing = q.with === "shaking" ? 0.9 : q.at > 0.8 ? 0.55 : 0.4;
  s.grn = q.with === "shaking" ? 0.9 : 0.6;
  return s;
}
function handSpec(h, s) {
  s.choke = 0;
  s.glT = 0;
  s.glA = s.glB = 1;
  if (h === "muted") {
    s.choke = 0.75;
    s.hold = Math.max(s.rub ? s.hold : 0, 280);
  } else if (h === "pressed") {
    s.choke = 0.28;
    s.hold = Math.max(s.rub ? s.hold : 0, 260);
    s.glA = s.glB = 1.28;
    s.glT = 900;
  } else if (h === "slides up") {
    s.glA = 0.98;
    s.glB = 1.5;
    s.glT = 260;
  } else if (h === "slides down") {
    s.glA = 1.42;
    s.glB = 0.94;
    s.glT = 300;
  }
  return s;
}
/* wires, jingles and grains */
function lies(r, d) {
  if (r.wires > 0.01) Object.assign(d, { wn: Math.round(6 + 8 * r.wires), wg: +(0.9 * r.wires ** 0.8).toFixed(3), wt: 1.1, wf: 2300, wl: 0.045 });
  if (r.jingles && r.jingles !== "none" && JING[r.jingles]) {
    const j = JING[r.jingles];
    Object.assign(d, j, { jn: Math.max(1, Math.round(j.jn * (0.3 + 0.9 * r.jn))), jg: +(j.jg * (0.45 + r.jn)).toFixed(3) });
  }
  if (r.grains > 0.01)
    Object.assign(d, {
      gn: 8,
      gg: +(3.2 * r.grains).toFixed(3),
      gf: 5200 - 2200 * r.grains,
      gt: 0.006,
      gr: 700 + 4200 * r.grains,
      gd: 0.045 + 0.05 * r.grains,
      ga: 0.006,
    });
  return d;
}
const partOf = { h: "head", k: "back", s: "shell", p: "plate", o: "other" };
/* a drum of the table out of a workshop sheet: { from, r, st } */
function brew(W) {
  const r = { ...EASY, ...W.r },
    m = model(r),
    B = W.from && RECIPES[W.from] && D[W.from] && !D[W.from].w ? D[W.from] : null,
    R0 = B && recipeOf(W.from),
    same = B && HASSKIN.has(R0.shape) === HASSKIN.has(r.shape),
    d = { n: W.name || "on the bench", of: "yours", how: "w", is: sayRecipe(r), lv: 1, b: [], s: [] };
  if (same) {
    /* fitted numbers, moved by as much as the model moves */
    const m0 = model(R0),
      parts = RECIPES[W.from].parts,
      ra = (a, b, k) => (a && b && b[k] ? a[k] / b[k] : 1);
    d.b = B.b.map((b0, i) => {
      const b = { ...BD, ...(b0.kind === 1 ? { load: 0 } : {}), ...b0 },
        p = partOf[parts[i]] || "other",
        k = p === "back" ? "head" : p;
      let x = m[k],
        y = m0[k];
      if (p === "other") return { ...b, of: "other" };
      if (!x) x = y;
      b.f0 *= ra(x, y, "f0");
      b.T0 *= ra(x, y, "T0");
      if (k === "head") {
        b.fd *= ra(x, y, "fd");
        b.load = lim(b.load + x.load - y.load, 0.02, 0.85);
        b.tilt = lim(b.tilt + x.tilt - y.tilt, -1.5, 1.2);
        b.bend = lim(b.bend * ra(x, y, "bend"), 0, 0.25);
        if ((r.paste || 0) !== (R0.paste || 0)) b.harm = r.paste > 0.25 ? 0.5 + 0.5 * r.paste : 0;
        if (b0.cavG > 0.01) {
          if (m.air && m0.air) {
            b.cavF *= m.air.f / m0.air.f;
            b.cavG *= m.air.g / m0.air.g;
          } else if (!m.air && m0.air) b.cavG = 0;
          else b.cavF *= ra(x, y, "f0");
        } else if (m.air && !m0.air && !i) Object.assign(b, { cavF: m.air.f, cavG: m.air.g, cavT: m.air.T });
      } else {
        if (x.casc !== undefined && y.casc !== undefined) b.casc = lim((b.casc || 0) + x.casc - y.casc, 0, 7);
        if (k === "shell" && r.shell !== R0.shell) b.tilt += 0.2 * Math.sign(SHELLS[r.shell][1] < SHELLS[R0.shell][1] ? 1 : -1);
      }
      return { ...b, of: p === "back" ? "back" : i && p === "head" ? "head" : p };
    });
    /* a second skin that was not there, or one that is gone */
    const bk = d.b.findIndex((b) => b.of === "back");
    if (r.two && !R0.two && bk < 0 && d.b.length < BODIES && m.back)
      d.b.push({ ...d.b[0], f0: d.b[0].f0 * (m.back.f0 / m.head.f0), T0: d.b[0].T0 * 0.75, n: 60, cavG: 0, of: "back" });
    if (!r.two && R0.two && bk > 0) d.b[bk] = { ...d.b[bk], T0: 0.02 };
    /* a shell that speaks, if the old one did not */
    if (HASSKIN.has(r.shape) && r.shell !== R0.shell && !d.b.some((b) => b.of === "shell") && d.b.length < BODIES) d.b.push(shellBody(m));
    d.res = B.res;
    d.rt = B.rt;
    /* measured lists of partials go along: higher or lower, longer or shorter */
    if (B.tm) d.tm = B.tm.map((l, i) => (l ? l.map(([f, a, T]) => [(f * d.b[i].f0) / B.b[i].f0, a, (T * d.b[i].T0) / (B.b[i].T0 ?? BD.T0)]) : l));
    for (const k of [...GK.slice(3), ...RK]) if (B[k]) d[k] = B[k];
    for (const k of ["wires", "grains", "jingles", "jn"])
      if ((r[k] ?? 0) !== (R0[k] ?? 0)) {
        if (k === "wires") {
          if (B.wn && R0.wires > 0 && r.wires > 0.01) d.wg = B.wg * (r.wires / R0.wires);
          else ((d.wn = 0), Object.assign(d, r.wires > 0.01 ? pickK(lies({ wires: r.wires }, {}), /^w/) : {}));
        } else if (k === "grains") {
          if (B.gn && R0.grains > 0 && r.grains > 0.01) d.gg = B.gg * (r.grains / R0.grains);
          else ((d.gn = 0), Object.assign(d, r.grains > 0.01 ? pickK(lies({ grains: r.grains }, {}), /^g/) : {}));
        } else if (k === "jn" && B.jn && r.jingles === R0.jingles) d.jg = B.jg * ((0.45 + r.jn) / (0.45 + R0.jn));
        else ((d.jn = 0), Object.assign(d, r.jingles !== "none" ? pickK(lies({ jingles: r.jingles, jn: r.jn }, {}), /^j/) : {}));
      }
    const st0 = strokesOf(W.from);
    d.s = W.st.map((q) => {
      const s0 = q.base !== undefined && B.s[q.base];
      if (!s0) return strokeSpec(q, m, d.b);
      const s = { ...SD, ...s0 },
        w = st0[q.base];
      if (q.with !== w.with) {
        const a = TOOLS[q.with],
          b = TOOLS[w.with],
          fresh = strokeSpec(q, m, d.b);
        s.ct = q.with === "shaking" || q.with === "rubbing finger" ? fresh.ct : lim(s.ct * (a[0] / b[0]), 0.08, 30);
        s.noise = lim(s.noise * (a[1] / b[1]), 0, 6);
        s.nf = lim(s.nf * (a[2] / b[2]), 150, 9000);
        s.fing = a[3];
        s.fsp = a[4];
        s.gain *= a[5] / b[5];
        s.rub = fresh.rub;
        if (s.rub) s.hold = fresh.hold;
        s.jing = fresh.jing;
        s.grn = fresh.grn;
        if (q.with === "shaking") {
          s.gain = 0.02;
          s.g2 = s.g3 = 0;
        }
      }
      if (Math.abs(q.at - w.at) > 0.005) {
        if (q.at > 0.96 || w.at > 0.96) {
          const f = strokeSpec(q, m, d.b);
          Object.assign(s, { body: f.body, r: f.r, b2: f.b2, g2: f.g2, b3: f.b3, g3: f.g3 });
        } else s.r = lim(s.r + q.at - w.at, 0.01, 0.95);
      }
      if (q.hand !== w.hand) handSpec(q.hand, s);
      if (r.jingles !== "none" && R0.jingles !== r.jingles && !s0.jing) s.jing = q.at > 0.8 ? 0.55 : 0.4;
      if (r.grains > 0.01 && !(R0.grains > 0.01) && !s0.grn) s.grn = 0.6;
      return s;
    });
  } else {
    if (m.head) {
      const h = m.head;
      d.b.push({
        ...BD,
        of: "head",
        f0: h.f0,
        load: h.load,
        T0: h.T0,
        fd: h.fd,
        pd: 1,
        q0: r.shape === "kettle" ? 0.35 : 0.75,
        tilt: h.tilt,
        bend: h.bend,
        split: 1,
        harm: r.paste > 0.25 ? 0.5 + 0.5 * r.paste : 0,
        fmax: 10000,
      });
      if (r.shape === "kettle" && r.w > 40) Object.assign(d.b[0], { r01: 0.83, q0: 0.14 });
      if (m.air) Object.assign(d.b[0], { cavF: m.air.f, cavG: m.air.g, cavT: m.air.T });
      if (m.back)
        d.b.push({
          ...BD,
          of: "back",
          f0: m.back.f0,
          n: 70,
          load: h.load,
          T0: m.back.T0,
          fd: m.back.fd,
          tilt: h.tilt - 0.2,
          bend: h.bend * 0.6,
          split: 1.1,
          fmax: 6000,
        });
      d.b.push(shellBody(m));
      d.res = lim(1.2 - 0.3 * Math.log2(r.thick / 0.5), 0.3, 2.2);
      d.rt = lim(0.32 * (h.f0 / 60) ** -0.45, 0.1, 0.35);
    } else {
      const p = m.plate;
      d.b.push({
        ...BD,
        of: "plate",
        kind: 1,
        f0: p.f0,
        n: r.shape === "gong" ? 260 : r.shape === "box" ? 40 : 22,
        load: r.shape === "gong" ? 0.7 : 0.6,
        T0: p.T0,
        fd: r.shape === "gong" ? 900 : 4000,
        pd: 0.9,
        tilt: r.shape === "gong" ? 0.1 : -0.2,
        bend: 0,
        dens: p.dens,
        casc: p.casc,
        fmax: 14000,
        width: 0.3,
      });
      if (m.second)
        d.b.push({
          ...BD,
          of: "second",
          kind: 1,
          f0: m.second.f0,
          n: 60,
          load: 0.45,
          T0: m.second.T0,
          fd: 1800,
          pd: 0.8,
          tilt: -0.1,
          bend: 0,
          dens: m.second.dens,
          fmax: 12000,
        });
      d.res = r.shape === "box" ? 0.6 : 0.04;
      d.rt = 0.12;
    }
    lies(r, d);
    d.s = W.st.map((q) => strokeSpec(q, m, d.b));
    if (m.second)
      d.s.forEach((s, i) => {
        /* the low stroke of a box is in its middle and belongs to the air */
        if (W.st[i].at > 0.45) {
          s.body = 1;
          s.b2 = 0;
          s.g2 = 0.25;
        } else {
          s.b2 = 1;
          s.g2 = 0.2;
        }
      });
  }
  const r3 = (v) => (typeof v === "number" ? +v.toPrecision(4) : v);
  giveRoles(W.st);
  d.b = d.b.map(({ of: _, ...b }) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, r3(v)])));
  d.s = d.s.map((s, i) => ({
    ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, r3(v)])),
    n: W.st[i].n || autoName(W.st[i]),
    role: W.st[i].role,
  }));
  return d;
}
const pickK = (o, re) => Object.fromEntries(Object.entries(o).filter(([k]) => re.test(k)));
const shellBody = (m) => ({
  ...BD,
  of: "shell",
  kind: 1,
  f0: m.shell.f0,
  n: 16,
  load: 0.5,
  T0: m.shell.T0,
  fd: 3000,
  tilt: -0.15,
  bend: 0,
  dens: m.shell.dens,
  width: 0.15,
});
function sayRecipe(r) {
  const o = [`${Math.round(r.w)} cm across, ${Math.round(r.d)} deep`];
  if (HASSKIN.has(r.shape))
    o.push(`${r.skin} ${r.skin === "plastic" || r.skin === "rubber" || r.skin === "paper" ? "" : "skin "}on ${r.shell}`.replace("  ", " "));
  else o.push(r.shell);
  if (r.two && HASSKIN.has(r.shape)) o.push("two skins");
  if (r.wires > 0.01) o.push("wires");
  if (r.jingles !== "none" && r.jingles) o.push(r.jingles === "iron" ? "iron pieces" : r.jingles);
  if (r.grains > 0.01) o.push("grains in it");
  return `a ${SHAPES[r.shape][0]}: ` + o.join(", ");
}
if (typeof module !== "undefined")
  Object.assign(module.exports, { SKINS, SHELLS, SHAPES, TOOLS, HANDS, RECIPES, EASY, model, brew, strokesOf, recipeOf, sayRecipe, HASSKIN, JING });
