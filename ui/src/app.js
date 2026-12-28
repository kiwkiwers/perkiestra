{
  const $ = (i) => document.getElementById(i),
    el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  /* in the plugin the page is always as many units wide, and grows and shrinks with the window. everything here counts in those units */
  const Z = { k: 1 },
    PX = (e) => e.clientX / Z.k,
    PY = (e) => e.clientY / Z.k,
    R = (c) => {
      const r = c.getBoundingClientRect(),
        k = Z.k;
      return { left: r.left / k, top: r.top / k, width: r.width / k, height: r.height / k, bottom: r.bottom / k };
    };
  if (Host.on) {
    for (const h of document.styleSheets)
      for (let i = h.cssRules.length - 1; i >= 0; i--) if (/max-width/.test(h.cssRules[i].conditionText || "")) h.deleteRule(i);
    const fitZ = () => {
      Z.k = clamp(Math.min(innerWidth / 1300, innerHeight / 760), 0.4, 3);
      const p = document.getElementById("plug");
      p.style.zoom = Z.k;
      p.style.maxWidth = "none";
      p.style.width = innerWidth / Z.k + "px";
      p.style.minHeight = innerHeight / Z.k + "px";
      document.documentElement.style.overflow = "hidden";
    };
    addEventListener("resize", fitZ);
    fitZ();
  }
  const COL = ["#63a270", "#3ba495", "#38a0b5", "#5c96c9", "#838bcc", "#9f81c1", "#b879a6", "#c5777a"];
  /* ensembles: [drum, players, left to right, metres away] */
  const ENS = [
    [
      "symphony",
      "the cultures of syntkiestra",
      [
        ["timpani", 1, -0.35, 6],
        ["grancassa", 1, 0.05, 8.5],
        ["snare", 2, 0.38, 6.5],
        ["cymbal", 1, 0.66, 8],
        ["tamtam", 1, -0.72, 9],
      ],
    ],
    [
      "chinese",
      "",
      [
        ["tanggu", 4, -0.1, 6],
        ["bangu", 1, 0.42, 4.5],
        ["luo", 1, -0.62, 6.5],
      ],
      { place: 4 },
    ],
    ["mongolian", "", [["khets", 5, 0, 6]], { place: 8 }],
    ["choir", "", [["hands", 10, 0, 6]], { place: 3, mix: 0.34 }],
    [
      "balkan choir",
      "",
      [
        ["tapan", 3, -0.25, 5.5],
        ["darbuka", 1, 0.4, 4.5],
      ],
    ],
    [
      "old north",
      "",
      [
        ["framedrum", 4, -0.15, 5.5],
        ["tabor", 1, 0.5, 5],
      ],
      { place: 9, mix: 0.4 },
    ],
    [
      "indian",
      "",
      [
        ["tabla", 1, -0.22, 3.6],
        ["mridangam", 1, 0.32, 4],
      ],
      { place: 2, mix: 0.22 },
    ],
    [
      "middle east",
      "",
      [
        ["darbuka", 1, 0, 3.6],
        ["daf", 3, -0.5, 5.5],
        ["riq", 1, 0.5, 4.5],
      ],
      { place: 7, mix: 0.24 },
    ],
    ["irish", "", [["bodhran", 3, 0, 4]], { place: 2, mix: 0.26 }],
    [
      "korean",
      "",
      [
        ["janggu", 3, 0.1, 5],
        ["buk", 2, -0.42, 5.5],
        ["jing", 1, 0.62, 7],
      ],
      { place: 4 },
    ],
    [
      "medieval",
      "",
      [
        ["tabor", 2, -0.25, 5],
        ["nakers", 1, 0.3, 4.6],
      ],
      { place: 3, mix: 0.24 },
    ],
    [
      "guinea",
      "",
      [
        ["djembe", 2, 0.2, 4],
        ["dunun", 1, -0.35, 5],
        ["shakers", 1, 0.75, 5],
      ],
      { place: 7, mix: 0.24 },
    ],
    [
      "yoruba",
      "",
      [
        ["talking", 3, 0.05, 4],
        ["dunun", 1, -0.5, 6],
        ["bells", 1, 0.55, 5],
        ["shakers", 2, 0.85, 5.5],
      ],
      { place: 7, mix: 0.22 },
    ],
    [
      "havana",
      "",
      [
        ["congas", 1, -0.2, 3.6],
        ["bongos", 1, 0.3, 3.8],
        ["bells", 1, 0.65, 4.6],
        ["shakers", 1, -0.7, 4.6],
      ],
      { place: 2, mix: 0.24 },
    ],
    [
      "rio",
      "",
      [
        ["surdo", 3, -0.25, 7],
        ["repique", 2, 0.35, 5],
        ["pandeiro", 2, 0.05, 4.2],
        ["bells", 1, 0.7, 5.5],
        ["shakers", 3, -0.7, 5.5],
      ],
      { place: 7, mix: 0.2 },
    ],
    [
      "andalusia",
      "",
      [
        ["cajon", 1, -0.1, 3.4],
        ["hands", 4, 0.45, 4.5],
      ],
      { place: 2, mix: 0.3 },
    ],
    [
      "japanese",
      "",
      [
        ["taiko", 7, 0, 7],
        ["jing", 1, 0.7, 8],
      ],
      { place: 4, mix: 0.36 },
    ],
    ["parlour", "", [["suitcase", 1, 0, 3]], { place: 2, mix: 0.24 }],
    ["early electric", "", [["box", 1, 0, 4]]],
    [
      "carpathian",
      "",
      [
        ["buben", 4, 0.15, 5],
        ["tapan", 1, -0.4, 5.5],
      ],
      { place: 9, mix: 0.4 },
    ],
    [
      "river crossing",
      "mixed",
      [
        ["grancassa", 1, -0.1, 9],
        ["daf", 4, -0.45, 5.5],
        ["tabla", 1, 0.12, 3.6],
        ["janggu", 2, 0.55, 5.5],
      ],
    ],
    [
      "north by east",
      "mixed",
      [
        ["framedrum", 3, -0.45, 6],
        ["tanggu", 3, 0.35, 6.5],
        ["bodhran", 1, 0, 4],
        ["tamtam", 1, 0.7, 9.5],
      ],
    ],
    [
      "atlantic",
      "mixed",
      [
        ["dunun", 1, -0.4, 5.5],
        ["congas", 1, 0.1, 3.8],
        ["pandeiro", 2, 0.5, 4.4],
        ["talking", 1, -0.1, 4],
        ["bells", 1, 0.8, 5.5],
      ],
      { mix: 0.24, place: 7 },
    ],
    [
      "silk road",
      "mixed",
      [
        ["taiko", 2, -0.4, 7],
        ["tabla", 1, 0.1, 3.6],
        ["daf", 3, 0.55, 5.5],
        ["tapan", 1, 0, 6.5],
      ],
      { mix: 0.34, place: 5 },
    ],
    [
      "quiet table",
      "mixed",
      [
        ["suitcase", 1, -0.2, 3],
        ["tabla", 1, 0.25, 3.4],
        ["cymbal", 1, 0.6, 7],
        ["hands", 3, -0.6, 6],
      ],
    ],
    [
      "iron weather",
      "hybrid",
      [
        ["khets", 4, -0.3, 6],
        ["tapan", 2, 0.25, 5.5],
        ["jing", 1, 0.65, 8],
      ],
      { synth: 0.55, hand: 0.2, kind: 1, ring: 0.35 },
    ],
    [
      "glass skins",
      "hybrid",
      [
        ["nakers", 2, -0.3, 4.5],
        ["mridangam", 1, 0.2, 4],
        ["timpani", 1, 0, 8],
      ],
      { synth: 0.7, hand: 0.09, kind: 2, ring: 0.4, part: -0.6 },
    ],
    [
      "silk machines",
      "hybrid",
      [
        ["daf", 3, -0.35, 5],
        ["tabor", 1, 0.1, 4.5],
        ["janggu", 2, 0.5, 5.5],
      ],
      { char: 0.85, layer: 0, kind: 2, silk: -0.8, poly: -0.35, mix: 0.42 },
    ],
    [
      "rust and bark",
      "hybrid",
      [
        ["grancassa", 1, -0.05, 7],
        ["khets", 3, -0.55, 5.5],
        ["tapan", 2, 0.45, 5],
      ],
      { char: 0.3, silk: 0.55, poly: 0.6, mix: 0.4 },
    ],
    [
      "porcelain rain",
      "hybrid",
      [
        ["darbuka", 2, -0.3, 4],
        ["tabla", 1, 0.15, 3.6],
        ["bangu", 1, 0.55, 5],
      ],
      { char: 0.62, layer: 3, hand: 0.3, kind: 2, wool: 0.75, ring: 0.2, mix: 0.5 },
    ],
    [
      "deep machine",
      "hybrid",
      [
        ["grancassa", 2, 0, 7],
        ["box", 1, 0.35, 4],
        ["bodhran", 2, -0.4, 5],
      ],
      { synth: 0.75, hand: 0.06, kind: 0, ring: 0.3 },
    ],
    [
      "carnival engine",
      "hybrid",
      [
        ["surdo", 3, -0.2, 4.8],
        ["repique", 2, 0.4, 3.8],
        ["pandeiro", 1, 0.1, 3.2],
        ["shakers", 2, -0.7, 4],
      ],
      { char: 0.68, layer: 3, kind: 0, hand: 0.12, drive: 0.18, mix: 0.24, place: 1 },
    ],
    [
      "temple machine",
      "hybrid",
      [
        ["taiko", 5, 0, 6.5],
        ["talking", 2, 0.5, 4.5],
        ["khets", 2, -0.55, 6],
      ],
      { synth: 0.5, hand: 0.35, kind: 1, ring: 0.25, mix: 0.42, place: 6, decay: 0.6 },
    ],
    [
      "fog drums",
      "hybrid",
      [
        ["framedrum", 4, -0.2, 6],
        ["daf", 3, 0.35, 6],
        ["tamtam", 1, 0.6, 9],
      ],
      { synth: 0.6, hand: 0.3, kind: 3, ring: 0.5, mix: 0.6 },
    ],
    [
      "slow weather",
      "in motion",
      [
        ["timpani", 3, -0.35, 6.5],
        ["grancassa", 2, 0.1, 8.5],
        ["cymbal", 2, 0.6, 7.5],
        ["tamtam", 1, -0.75, 9],
      ],
      { tex: 1, pace: 7, together: 0.55, depth: 0.9, mix: 0.5 },
    ],
    [
      "wildfire",
      "in motion",
      [
        ["snare", 5, 0.3, 6],
        ["tapan", 3, -0.35, 6],
        ["daf", 4, 0, 7.5],
      ],
      { tex: 3, pace: 3.5, together: 0.4, depth: 0.85, mix: 0.35 },
    ],
    [
      "running back",
      "in motion",
      [
        ["darbuka", 1, 0.2, 3.8],
        ["framedrum", 3, -0.4, 5.5],
        ["cymbal", 1, 0.65, 7],
      ],
      { back: 0.35, backLen: 0.55, mix: 0.4, wool: 0.2 },
    ],
    [
      "stuck disc",
      "in motion",
      [
        ["riq", 1, 0.35, 4],
        ["tabla", 1, -0.1, 3.6],
        ["bangu", 1, 0.7, 5],
        ["grancassa", 1, -0.5, 7],
      ],
      { skip: 0.45, crush: 0.22, char: 0.62, kind: 2, layer: 1, hand: 0.2 },
      null,
      {
        mods: [{ k: 3, v: [7, 0.5], pt: [0.4, -0.4, 0.8, -0.6, 0.2, -1, 1, 0.4, 1, -0.4, 0.3, -1, 0.7, 0, -0.6, 0.4] }],
        links: [
          { m: 0, d: 4, s: -1, a: 0.7 },
          { m: 0, d: 3, s: -1, a: 0.4 },
        ],
      },
    ],
    [
      "breathing machines",
      "in motion",
      [
        ["khets", 3, -0.4, 5.5],
        ["janggu", 2, 0.35, 5],
        ["jing", 1, 0.7, 7.5],
      ],
      { char: 0.66, layer: 1, kind: 1, hand: 0.18, ring: 0.3, mix: 0.45 },
      null,
      {
        mods: [
          { k: 1, v: [0, 8, 0], pt: [] },
          { k: 7, v: [0.35], pt: [] },
        ],
        links: [
          { m: 0, d: 2, s: -1, a: 0.35 },
          { m: 0, d: 12, s: -1, a: -0.5 },
          { m: 1, d: 1, s: -1, a: 0.25 },
        ],
      },
    ],
    [
      "every stroke new",
      "in motion",
      [
        ["nakers", 2, -0.4, 4.6],
        ["buk", 2, 0.1, 5.5],
        ["bodhran", 2, 0.45, 4.6],
        ["luo", 1, 0.75, 7],
      ],
      { poly: 0.35, mix: 0.35 },
      null,
      {
        mods: [
          { k: 6, v: [], pt: [] },
          { k: 2, v: [4], pt: [] },
        ],
        links: [
          { m: 0, d: 4, s: -1, a: 0.6 },
          { m: 0, d: 11, s: -1, a: 0.55 },
          { m: 0, d: 10, s: -1, a: 0.4 },
          { m: 1, d: 1, s: -1, a: 0.3 },
        ],
      },
    ],
    [
      "in one key",
      "in motion",
      [
        ["timpani", 1, -0.4, 6.5],
        ["tabla", 1, 0.05, 3.8],
        ["nakers", 2, 0.45, 5],
        ["jing", 1, 0.75, 7.5],
        ["tapan", 1, -0.05, 8],
      ],
      { mix: 0.4, ring: 0.25 },
      null,
      { tun: { on: 1, root: 2, scale: 5, byNote: false } },
    ],
    [
      "walking round you",
      "in space",
      [
        ["daf", 2, -0.9, 3.2],
        ["darbuka", 1, 0, 2.6],
        ["riq", 1, 0.9, 3.6],
        ["grancassa", 1, 0, 8],
      ],
      { mix: 0.38 },
      null,
      {
        mods: [
          { k: 1, v: [2, 32, 0], pt: [] },
          { k: 1, v: [0, 12, 0], pt: [] },
        ],
        links: [
          { m: 0, d: 26, s: 0, a: 1 },
          { m: 0, d: 26, s: 2, a: -1 },
          { m: 1, d: 28, s: 2, a: 0.4 },
        ],
      },
    ],
    [
      "echo across",
      "in space",
      [
        ["taiko", 4, 0, 5],
        ["djembe", 1, -0.5, 3.2],
        ["bells", 1, 0.5, 4],
      ],
      { mix: 0.55, place: 11 },
    ],
    [
      "drums in the pit",
      "in space",
      [
        ["khets", 4, -0.5, 4.5, { h: -4.5 }],
        ["tapan", 2, 0.5, 4, { h: -5 }],
        ["tamtam", 1, 0.05, 6.5, { h: -3.5 }],
        ["timpani", 1, 0, 3, { h: -5.5 }],
      ],
      { mix: 0.5, place: 5, decay: 1.2 },
    ],
    [
      "in the middle",
      "in space",
      [
        ["framedrum", 2, 0, 2.6],
        ["bodhran", 1, 0, 2.6, { a: 72 }],
        ["tabla", 1, 0, 2.4, { a: 144 }],
        ["nakers", 1, 0, 2.6, { a: -144 }],
        ["janggu", 1, 0, 2.6, { a: -72 }],
      ],
      { mix: 0.25, place: 2 },
    ],
    [
      "rain on the roof",
      "in space",
      [
        ["darbuka", 2, -0.5, 2.5, { h: 4 }],
        ["bangu", 1, 0.6, 3, { h: 4.5 }],
        ["tabla", 1, 0.05, 2, { h: 3.5 }],
        ["riq", 1, 0, 3, { a: 170, h: 4 }],
        ["buk", 1, 0, 6],
      ],
      { mix: 0.45, poly: 0.35 },
      null,
      {
        mods: [{ k: 2, v: [3], pt: [] }],
        links: [
          { m: 0, d: 26, s: 0, a: 0.35 },
          { m: 0, d: 26, s: 1, a: -0.4 },
          { m: 0, d: 28, s: 3, a: 0.3 },
        ],
      },
    ],
  ];
  /* what makes them equally loud, in dB. measured with tools/loud.py */
  const EVEN = {
    symphony: 1,
    chinese: -1.5,
    mongolian: 1.5,
    choir: 2,
    "balkan choir": -2.5,
    "old north": 1.5,
    indian: -0.5,
    "middle east": -5,
    irish: -2,
    korean: -1,
    medieval: 0.5,
    guinea: -0.5,
    yoruba: 1.5,
    havana: -1.5,
    rio: -0.5,
    andalusia: -4.5,
    japanese: 0.5,
    parlour: -2,
    "early electric": -3,
    carpathian: -1.5,
    "river crossing": -2,
    atlantic: -1.5,
    "silk road": -5,
    "quiet table": 2.5,
    "iron weather": -2.5,
    "glass skins": -0.5,
    "silk machines": -1.5,
    "rust and bark": -3.5,
    "porcelain rain": -1.5,
    "deep machine": -2.5,
    "temple machine": -6,
    "fog drums": -6.5,
    wildfire: -3,
    "running back": -1.5,
    "stuck disc": -1.5,
    "breathing machines": -1,
    "every stroke new": -0.5,
    "in one key": 0.5,
    "walking round you": -7.5,
    "echo across": -2.5,
    "drums in the pit": -3,
    "in the middle": -4,
    "rain on the roof": -0.5,
  };
  const FITS = {
    symphony: ["Krakowiak", "Mazurka", "Habanera"],
    chinese: ["Zaffa", "Fallahi", "Tresillo"],
    mongolian: ["Ayyub", "Dununba", "Shiko"],
    choir: ["Venda clapping", "Adi tala", "Bulería"],
    "balkan choir": ["Rachenitsa", "Kopanitsa", "Čoček"],
    "old north": ["Mazurka", "Insiraf", "Tiriba"],
    indian: ["Tintal", "Keherwa", "Rupak"],
    "middle east": ["Maqsum", "Malfuf", "Karşılama"],
    irish: ["Yürük semai", "Insiraf", "Persian six"],
    korean: ["Gutgeori", "Jajinmori", "Eotmori"],
    medieval: ["Khafif-e ramal", "Khlas", "Fallahi"],
    guinea: ["Kassa", "Soli", "Dununba", "Kuku", "Sofa"],
    yoruba: ["Dùndún", "Shiko", "Standard bell", "Gahu"],
    havana: ["Son montuno", "Tumbao", "Rumba clave", "Cumbia"],
    rio: ["Batucada", "Samba", "Candombe", "Bossa nova"],
    andalusia: ["Bulería", "Tangos", "Soleá", "Siguiriya"],
    japanese: ["Matsuri", "Horse beat", "Dongo"],
    atlantic: ["Kassa", "Candombe", "Soukous"],
    "silk road": ["Khlas", "Keherwa", "Karşılama"],
    "carnival engine": ["Batucada", "Samba", "Soukous"],
    "temple machine": ["Horse beat", "Matsuri", "Jajinmori"],
    "echo across": ["Dongo", "Tresillo", "Habanera"],
    parlour: ["Bossa nova", "Habanera", "Cumbia"],
    "early electric": ["Son clave 3-2", "Cinquillo", "Soukous"],
    carpathian: ["Krakowiak", "Čoček", "Paidushko"],
    "river crossing": ["Kalamatianos", "Sama‘i thaqil", "Khaliji"],
    "north by east": ["Sinte", "Aksak", "Gutgeori"],
    "quiet table": ["Rupak", "Soleá", "Tumbao"],
    "iron weather": ["Ayyub", "Jajinmori", "Laz"],
    "glass skins": ["Jhaptal", "Aka necklace", "Eotmori"],
    "silk machines": ["Kalamatianos", "Aksak", "Jajinmori"],
    "rust and bark": ["Ayyub", "Dununba", "Kopanitsa"],
    "porcelain rain": ["Malfuf", "Keherwa", "Karşılama"],
    "deep machine": ["Tresillo", "Rumba clave", "Malfuf"],
    "fog drums": ["Wahda w-nuss", "Masmudi kabir", "Zeybek"],
  };
  /* which ensemble a rhythm is at home in: by name, or by where it comes from */
  const named = (e, ...L) => Object.fromEntries(L.map((n) => [n, e])),
    HOME = {
      ...named("havana", "Tumbao", "Son clave 3-2", "Son clave 2-3", "Rumba clave", "Tresillo", "Cinquillo", "Habanera", "Cumbia"),
      ...named("rio", "Samba", "Batucada", "Bossa nova", "Candombe"),
      ...named("yoruba", "Gahu", "Shiko", "Standard bell", "Mpre", "Soukous", "Nine-stroke bell", "Aka necklace"),
      ...named("andalusia", "Bulería", "Soleá", "Siguiriya"),
      ...named("korean", "Semachi", "Gutgeori", "Jajinmori", "Eotmori"),
      ...named("carpathian", "Krakowiak", "Mazurka"),
      ...named("choir", "Venda clapping"),
    },
    HOMETAG = {
      "West Africa": "guinea",
      "Arab world": "middle east",
      "North Africa": "middle east",
      "Turkey and Persia": "middle east",
      Balkans: "balkan choir",
      Asia: "indian",
    },
    homeOf = (w) => HOME[w[0]] || HOMETAG[w[2]] || null;
  /* [name, colour, kind, default, how to say it, help, engine number] */
  const pc = (x) => Math.round(x * 100) + "%";
  const P = {
    size: [
      "size",
      "--c1",
      "who plays",
      0.5,
      () => {
        const n = S.seats.reduce((a, _, i) => a + cnt(i), 0);
        return n + (n === 1 ? " player" : " players");
      },
      "how many play. all the way left is one person per drum",
    ],
    force: [
      "force",
      "--c7",
      "the rhythm, mod wheel",
      0.7,
      (x) => ["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff"][Math.min(7, (x * 8) | 0)],
      "how hard the rhythm is played. the mod wheel moves it. strokes you play by hand follow velocity only",
    ],
    feel: [
      "life",
      "--c5",
      "movement",
      0.5,
      pc,
      "how much hands, places on the skin and force differ from stroke to stroke. when a rhythm falls into place is up to human, on the rhythm page",
      0,
    ],
    mix: ["space", "--c2", "the place", 0.3, pc, "how much you hear of the place the drums are in. which place it is: place, room", 7],
    char: [
      "character",
      "--c3",
      "real to synth",
      0.5,
      (x) => (x < 0.485 ? "real " + Math.round((0.5 - x) * 200) : x > 0.515 ? "synth " + Math.round((x - 0.5) * 200) : "neutral"),
      "left is more of a real drum: more skin, hands, wires and difference between strokes. right turns it into a synth that a real player is still moving. the synth page decides how the two share a stroke",
    ],
    silk: ["silk or rust", "--c2", "the tone", 0, null, "", 17, -1],
    wool: ["wool or porcelain", "--c8", "the hit", 0, null, "", 18, -1],
    poly: ["polyester or bark", "--c1", "how much goes on", 0, null, "", 19, -1],
    layer: ["layers", "--c3", "source", 0, null, "how the drum and the synth share a stroke", 16],
    rattle: ["noise", "--c8", "stroke", 0.45, pc, "skin and hand noise, snare wires, jingles and iron. low by default", 11],
    ring: [
      "ring",
      "--c4",
      "time",
      0,
      (x) => (Math.abs(x) < 0.02 ? "natural" : (x > 0 ? "longer " : "shorter ") + Math.round(Math.abs(x) * 100)),
      "how long everything rings: from damped with cloth to ringing on and on",
      4,
      -1,
    ],
    answer: [
      "answer",
      "--c6",
      "the others",
      0,
      (x) => (x > 0.01 ? pc(x) : "off"),
      "drums that hear each other: a stroke on one makes the others and their wires hum along. off by default",
      6,
    ],
    hand: [
      "handover",
      "--c4",
      "where it changes",
      0.25,
      (x) =>
        S.p.layer === 0 || S.p.layer === 5
          ? "not used"
          : S.p.layer > 2
            ? ((h) => (h < 1000 ? Math.round(h / 5) * 5 + " hz" : (h / 1000).toFixed(1) + " khz"))(90 * (x / 0.02) ** 0.75)
            : x < 1
              ? Math.round(x * 1000) + " ms"
              : x.toFixed(1) + " s",
      "when or where one gives way to the other. for blend and together it does nothing",
      2,
    ],
    kind: ["becomes", "--c3", "source", 0, null, "what the ringing drum turns into", 3],
    decay: [
      "decay",
      "--c2",
      "room",
      1,
      (x) => ((t) => (t < 1 ? t.toFixed(2) : t.toFixed(1)) + " s")(PLACES[S.p.place][1] * x),
      "how long this place rings. it starts at what is usual there",
      8,
    ],
    place: ["place", "--c2", "where", 0, (x) => PLACES[x][0], "what stands around the drums and you: walls, a roof, water, trees or nothing"],
    tone: [
      "air",
      "--c2",
      "room",
      0.5,
      (x) => (x < 0.4 ? "dark" : x > 0.65 ? "bright" : "neutral"),
      "how much of the high end the walls give back",
      9,
    ],
    drive: [
      "drive",
      "--c7",
      "warm to torn",
      0,
      (x) => (x < 0.005 ? "off" : pc(x)),
      "pushes the drum into something that gives way: warm, then rough, then torn. about as loud as before",
      25,
    ],
    crush: ["crush", "--c8", "old sampler", 0, (x) => (x < 0.005 ? "off" : pc(x)), "fewer numbers for the sound, as in an old sampler", 26],
    skip: [
      "skip",
      "--c5",
      "a stuck disc",
      0,
      (x) => (x < 0.005 ? "off" : pc(x)),
      "now and then a stroke sticks and repeats, like a damaged disc. more of it sticks more often and longer",
      27,
    ],
    spring: ["spring", "--c2", "three springs", 0, (x) => (x < 0.005 ? "off" : pc(x)), "a spring reverb, with its chirp", 28],
    back: [
      "backwards",
      "--c4",
      "how many",
      0,
      (x) => (x < 0.005 ? "none" : x > 0.995 ? "all" : pc(x)),
      "how many strokes are played backwards. in a rhythm they end on the beat. by hand they begin when you play",
      29,
    ],
    backLen: ["approach", "--c4", "how early", 0.6, (x) => x.toFixed(2) + " s", "how long a backwards stroke swells before it arrives", 30],
    pace: ["pace", "--c5", "one turn", 6, (x) => x.toFixed(1) + " s", "how long one wave lasts, or how often a flare breaks out", 33],
    together: [
      "together",
      "--c5",
      "the players",
      0.5,
      (x) => (x < 0.12 ? "each alone" : x > 0.9 ? "as one" : pc(x)),
      "how much the players follow each other. a little and a wave travels across the stage, all of it and they breathe as one",
      34,
    ],
    depth: ["depth", "--c5", "of the wave", 0.8, pc, "how far a long roll falls and rises", 35],
    tex: ["long rolls", "--c5", "shape", 0, null, "what a held roll does by itself", 32],
    human: [
      "human",
      "--c8",
      "the rhythm",
      0.5,
      (x) => Math.round(x * 200) + "%",
      "how much the rhythm is played by people. 100% is what we measured on real drummers: whoever is late stays late for a while, no two strokes are equally loud, a soft one is left out now and then. at zero it is a grid",
      36,
    ],
    dist: ["distance", "--c2", "room", 0.5, pc, "how much further away the far seats sound", 14],
  };
  /* where they play. name, seconds until it is quiet again, what it is. the walls themselves are in engine/Moves.h, in the same order */
  const PLACES = [
    ["concert hall", 2.2, "a large hall made for music: even walls, a warm end"],
    ["studio", 0.3, "carpet and curtains. close, dry, nothing in the way"],
    ["wooden room", 0.72, "bare boards all around, a low ceiling. small and lively"],
    ["church", 5.6, "stone, and a very high roof. everything stays in the air for a long time"],
    ["temple", 1.35, "old wood and paper under a wide roof"],
    ["cave", 3.1, "rock on every side, none of it even. the first answers come from everywhere at once"],
    ["cistern", 11, "an empty water tank underground. a stroke hangs there for ten seconds"],
    ["courtyard", 1.15, "four stone walls and the sky. it answers in steps"],
    ["tent", 0.38, "felt above you, grass below. it swallows most of it"],
    ["forest", 1.45, "soft ground, and every trunk gives a little back"],
    ["open land", 0.5, "nothing but the ground. the driest place there is"],
    ["gorge", 2.7, "one rock face close by, the others far away. the echoes come late and one by one"],
  ];
  const LAYERS = [
    ["blend", "drum and synth turn into each other as one sound"],
    ["real start", "a real strike that becomes a synth while it rings"],
    ["synth start", "a synth strike that becomes a real drum while it rings"],
    ["real lows", "the real drum below the handover, the synth above it"],
    ["synth lows", "the synth below the handover, the real drum above it"],
    ["together", "both at once"],
  ];
  const KINDS = [
    ["deep", "a round, low sine that folds a little"],
    ["reed", "two saws through a filter that opens with the stroke"],
    ["glass", "a bell-like tone"],
    ["fog", "noise tuned to the drum"],
  ];
  /* scales: name, cents above the first note, where from */
  let SCALES = [
    ["one note only", [0], "simple"],
    ["note and fifth", [0, 702], "simple"],
    ["fourths", [0, 498], "simple"],
    ["major", [0, 204, 386, 498, 702, 884, 1088], "simple"],
    ["minor", [0, 204, 316, 498, 702, 814, 1018], "simple"],
    ["five notes, major", [0, 204, 386, 702, 884], "simple"],
    ["five notes, minor", [0, 316, 498, 702, 1018], "simple"],
    ["all twelve", [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100], "simple"],
    ["overtones", [0, 204, 386, 551, 702, 841, 969], "simple"],
    ["rast", [0, 204, 355, 498, 702, 906, 1055], "maqam"],
    ["bayati", [0, 145, 294, 498, 702, 792, 996], "maqam"],
    ["hijaz", [0, 118, 380, 498, 702, 850, 996], "maqam"],
    ["saba", [0, 145, 294, 408, 702, 792, 996], "maqam"],
    ["sikah", [0, 146, 350, 550, 700, 846, 1050], "maqam"],
    ["huzam", [0, 146, 350, 450, 735, 846, 1050], "maqam"],
    ["turkish rast", [0, 204, 372, 498, 702, 906, 1074], "turkish and persian"],
    ["turkish ushshak", [0, 135, 294, 498, 702, 792, 996], "turkish and persian"],
    ["shur", [0, 135, 295, 495, 700, 790, 995], "turkish and persian"],
    ["chahargah", [0, 135, 410, 500, 700, 835, 1110], "turkish and persian"],
    ["sa and pa", [0, 702], "indian"],
    ["todi", [0, 90, 280, 610, 702, 792, 1092], "indian"],
    ["darbari", [0, 204, 275, 498, 702, 780, 975], "indian"],
    ["chinese five notes", [0, 204, 408, 702, 906], "east asia"],
    ["korean pyeongjo", [0, 204, 498, 702, 906], "east asia"],
    ["korean gyemyeonjo", [0, 294, 498, 702, 996], "east asia"],
    ["old norwegian", [0, 195, 350, 530, 702, 865, 1050], "old europe"],
  ];
  /* what can be moved: name, engine number, how far a full link moves it, help, the stage only, which control it is */
  const DEST = [
    ["loudness", 21, 18, "louder and softer"],
    ["pitch", 20, 5, "up to five semitones either way, as if the skin was pressed"],
    ["character", 1, 1, "from the real drum towards the synth", false, "char"],
    ["noise", 11, 0.8, "skin, wires, jingles", false, "rattle"],
    ["place on the skin", 23, 1, "towards the edge or the middle, for the strokes that come"],
    ["hard or soft", 10, 0.5, "how hard the thing that strikes is"],
    ["hand on the skin", 24, 1, "damps the skin while it rings"],
    ["left and right", 22, 1, "moves the drum across"],
    ["ring", 4, 1, "how long it rings", false, "ring"],
    ["life", 0, 0.8, "how much strokes differ", false, "feel"],
    ["silk or rust", 17, 1, "in tune or clashing", false, "silk"],
    ["wool or porcelain", 18, 1, "muffled or brittle", false, "wool"],
    ["polyester or bark", 19, 1, "bare or crowded", false, "poly"],
    ["handover", 2, 1.5, "where drum and synth change places", false, "hand"],
    ["drive", 25, 1, "warm to torn", false, "drive"],
    ["crush", 26, 1, "an old sampler", false, "crush"],
    ["skip", 27, 1, "how often strokes stick", false, "skip"],
    ["spring", 28, 1, "the spring reverb", false, "spring"],
    ["backwards", 29, 1, "how many strokes run backwards", false, "back"],
    ["long rolls: depth", 35, 1, "how far they fall", false, "depth"],
    ["long rolls: together", 34, 1, "how much they follow each other", false, "together"],
    ["morph", 31, 1, "the slide on the morph page", false, "morph"],
    ["space", 7, 1, "how much you hear of the place", true, "mix"],
    ["hall of one drum", 46, 1, "how much of the place this drum gets"],
    ["decay", 8, 1.5, "how long the place rings", true, "decay"],
    ["air", 9, 0.6, "how bright the hall is", true, "tone"],
    ["human", 36, 1, "how freely the rhythm is played", true, "human"],
    ["around you", 38, 180, "a full link leads once around you. a rising wave makes it circle"],
    ["how far away", 39, 6, "nearer and further"],
    ["height", 40, 4, "over your head and under your feet"],
    ["you, sideways", 41, 6, "you walk left and right", true],
    ["you, forward", 42, 6, "you walk through the drums and back", true],
    ["you, up and down", 43, 4, "you rise above the drums and sink below them", true],
    ["you, turning", 44, 180, "you look around. a rising wave turns you on the spot", true],
  ];
  const TEX = [
    ["steady", "a roll that stays where you put it"],
    ["waves", "it swells and fades, and the wave travels across the stage"],
    ["fog", "sparse soft strokes, wandering over the skin"],
    ["flares", "quiet, until somebody breaks out and the others catch it"],
  ];
  const S = {
    own: null,
    mods: [],
    links: [],
    morph: { to: null, x: 0, one: {} },
    tun: { on: 0, root: 9, scale: 0, byNote: false },
    scope: "all",
    hold: false,
    name: "symphony",
    seats: [],
    sel: 0,
    p: {},
    page: "ensemble",
    orn: 0,
    rh: "Maqsum",
    bpm: 104,
    who: "all",
    lilt: true,
    rec: false,
    fill: 0.25,
    swing: 0,
    vol: 0.8,
    you: { x: 0, y: 0, z: 0, turn: 0 },
    ears: Host.store.ears ?? 1,
    look: false,
    apart: false,
    playing: false,
    keys: "octaves",
    lock: {},
    base: null,
    shelf: null,
    work: null,
  };
  for (const k in P) S.p[k] = P[k][3];
  let own = Host.store.own || [];
  const FAV = { e: [], r: [], d: [], ...(Host.store.fav || {}) };
  /* what every control can do, for the menu behind the right mouse button. set and get in 0 to 1 */
  const CTL = new WeakMap(),
    ctl = (t, o) => {
      CTL.set(t, o);
      t.dataset.ctl = "";
    };
  const want = (i) => {
      const b = S.seats[i].n,
        z = S.p.size;
      return Math.max(1, Math.round(z < 0.5 ? 1 + (b - 1) * z * 2 : b * (1 + (z - 0.5) * 3)));
    },
    cnt = (i) => {
      const t = S.seats.reduce((a, _, k) => a + want(k), 0);
      return t <= 28 ? want(i) : Math.max(1, Math.floor((want(i) * 28) / t));
    }; /* the stage holds 28 */
  /* every drum on the stage has a number of its own from 0 to 7, and keeps it when others come and go: its keys, its colour, its output, its
     knobs in the song, and everything that points at it (links, lanes, the slide) go by that number and not by its place in the list */
  const free = () => [0, 1, 2, 3, 4, 5, 6, 7].find((o) => !S.seats.some((s) => s.o === o)),
    seatAt = (o) => S.seats.findIndex((s) => s.o === o),
    col = (i) => COL[S.seats[i]?.o ?? 0],
    numbered = (L) => {
      for (const s of L)
        if (!(s.o >= 0 && s.o < 8) || L.some((q) => q !== s && q.o === s.o)) s.o = [0, 1, 2, 3, 4, 5, 6, 7].find((o) => !L.some((q) => q.o === o));
      return L;
    },
    put = (s) => {
      s.o = free();
      S.seats.push(s);
      return (S.sel = S.seats.length - 1);
    };
  const strokes = (i) => D[S.seats[i].stroke || S.seats[i].id].s,
    /* where there is little room: the repique, not the repique and tamborim */
    shortName = (s) => seatName(s).split(" and ")[0],
    seatName = (s) => (s.skin || s.stroke || s.extra ? D[s.skin || s.id].n + " + " + D[s.stroke || s.id].n : D[s.id].n);

  /* ---------- sound ---------- */
  let ctx = null,
    port = null,
    pending = [],
    busy = false;
  const tell = (m) => {
    if (Host.on) Host.send(m);
    else if (port) port(m);
    else pending.push(m);
  };
  const bytes = () => Uint8Array.from(atob(WASM64), (c) => c.charCodeAt(0));
  async function start() {
    if (Host.on) return;
    if (ctx) {
      if (ctx.state !== "running") ctx.resume();
      return;
    }
    if (busy) return;
    busy = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: "interactive", sampleRate: 48000 });
    ctx.resume();
    const got = (m) => fromEngine(m);
    try {
      const src = $("worklet").textContent.replace(
        "/*CORE*/",
        "const core={" +
          Object.entries(core)
            .map(([k, f]) => f.toString())
            .join(",\n") +
          "};",
      );
      const u = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      try {
        await ctx.audioWorklet.addModule(u);
      } catch (e) {
        await ctx.audioWorklet.addModule("data:text/javascript;charset=utf-8," + encodeURIComponent(src));
      }
      const n = new AudioWorkletNode(ctx, "drums", { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { wasm: bytes() } });
      n.port.onmessage = (e) => got(e.data);
      n.onprocessorerror = () => say("the sound engine stopped. reload the page");
      n.connect(ctx.destination);
      port = (m) => n.port.postMessage(m);
    } catch (err) {
      window.__why = String(err);
      const c = Object.create(core);
      c.setup(bytes(), ctx.sampleRate, got);
      const n = ctx.createScriptProcessor(1024, 0, 2);
      n.onaudioprocess = (e) => c.fill(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1));
      n.connect(ctx.destination);
      window.__keep = n;
      port = (m) => c.on(m);
    }
    sentQ = {};
    sentP = [];
    sendAll();
    for (const m of pending) port(m);
    pending = [];
    busy = false;
  }
  /* sliding to another ensemble also slides its settings */
  const mixP = () => {
    const T = target();
    if (!T || !S.morph.x || !T[3]) return S.p;
    const x = S.morph.x,
      o = { ...S.p },
      q = settings(T[3]);
    for (const k in q)
      if (k in P) o[k] = k === "layer" || k === "kind" || k === "place" || k === "tex" ? (x < 0.5 ? S.p[k] : q[k]) : S.p[k] + (q[k] - S.p[k]) * x;
    return o;
  };
  /* what the engine makes of the settings, for the silent one that only listens (ideas, teach, partials). the same sum as Machine::numbers */
  const num = (p) => {
    const e = earsOn(),
      f = mem(),
      at = e.scratch() >> 2,
      o = { 12: 0.5, 5: 0, 10: 0.5 };
    for (const k in P) if (Q[k] !== undefined) f[at + Q[k]] = p[k];
    e.numbers();
    for (const i of [0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 14, 16, 17, 18, 19, 25, 26, 27, 28, 29, 30, 32, 33, 34, 35, 36]) o[i] = f[at + QALL + i];
    return o;
  };
  /* settings that can belong to one drum alone */
  const SCOPED = new Set(
    "char hand kind layer feel rattle ring silk wool poly drive crush skip spring back backLen tex pace together depth".split(" "),
  );
  const mine = (s) => ({ ...mixP(), ...(s.own || {}) });
  /* one drum as numbers: parts, tuning, and the tables of what was taught (slot: where the engine keeps them) */
  const skinOf = (s) => D[s.skin || s.id],
    lowOf = (s, b) => {
      const q = skinOf(s).b[b];
      return q.f0 * 2 ** ((s.tune || 0) / 12);
    };
  const sung = (s, b) => {
    const q = skinOf(s).b[b];
    return q && q.f0 > 28 && (!q.kind || q.kind === 2 || (b === 0 && q.f0 > 90 && s.id !== "hands" && s.id !== "suitcase"));
  };
  function land(hz) {
    const T = S.tun,
      c = SCALES[T.scale],
      st = c[1],
      ref = 440 * 2 ** ((T.root - 9) / 12 - 4),
      x = 1200 * Math.log2(hz / ref),
      o = Math.floor(x / 1200),
      r = x - o * 1200;
    let b = 0,
      bd = 1e9;
    for (const v of [...st, 1200]) {
      const d = Math.abs(v - r);
      if (d < bd) {
        bd = d;
        b = v;
      }
    }
    return ref * 2 ** ((o * 1200 + b) / 1200);
  }
  /* where things are in the row of numbers a drum is made of */
  const B0 = GK.length + 6 + RK.length,
    BN = BK.length,
    S0 = B0 + BODIES * BN,
    SN = SK.length,
    NOTE0 = S0 + 10 * SN + 12,
    TAUS = 2 * BODIES;
  function spec(s, slot = 0) {
    const f = flat(s.id, { skin: s.skin, stroke: s.stroke, extra: s.extra }),
      k = 2 ** ((s.tune || 0) / 12);
    for (let b = 0; b < BODIES; b++) {
      if (k !== 1) {
        f[B0 + b * BN + 1] *= k;
        f[B0 + b * BN + 16] *= k;
      }
      if (skinOf(s).b[b] && sung(s, b)) {
        const h = lowOf(s, b);
        f[NOTE0 + b] = land(h) / h;
      }
      if (skinOf(s).tm?.[b]) f[B0 + b * BN + 13] = slot + b;
    }
    return f;
  }
  const taus = (s, slot) => (skinOf(s).tm || []).map((l, b) => [slot + b, inOwn(l, skinOf(s).b[b].f0)]),
    inOwn = (l, f0) => [l.length, ...l.flatMap(([f, a, T]) => [f / f0, a, T])];
  /* the other end of the slide, lined up: for every stroke of this drum the nearest one of the other */
  function other(s, t, slot) {
    const a = skinOf(s),
      as = D[s.stroke || s.id].s,
      o = spec(s),
      f = spec(t, slot),
      bs = D[t.stroke || t.id].s,
      nb = skinOf(t).b.length,
      g = f.slice();
    const like = {
      D: ["X"],
      T: ["H", "S", "k"],
      k: ["T", "c"],
      S: ["T", "B"],
      c: ["k"],
      W: ["B", "T"],
      B: ["W", "T"],
      H: ["T"],
      j: ["k", "T"],
      X: ["D"],
    };
    const at = as.map((q, i) => {
        for (const r of [q.role, ...(like[q.role] || [])]) {
          const k = bs.findIndex((z) => z.role === r);
          if (k >= 0) return k;
        }
        return Math.min(i, bs.length - 1);
      }),
      bod = [];
    const na = o[1];
    for (let b = 0; b < na; b++) {
      const i = as.findIndex((q) => (q.body || 0) % na === b);
      bod[b] = i < 0 ? Math.min(b, nb - 1) : f[S0 + at[i] * SN];
    }
    g[1] = na;
    g[2] = o[2];
    for (let b = 0; b < BODIES; b++) {
      for (let k = 0; k < BN; k++) g[B0 + b * BN + k] = f[B0 + (bod[b] ?? 0) * BN + k];
      g[NOTE0 + b] = f[NOTE0 + (bod[b] ?? 0)];
    }
    for (let i = 0; i < 10; i++) {
      const k = at[i] ?? 0,
        z = S0 + i * SN;
      for (let q = 0; q < SN; q++) g[z + q] = f[S0 + k * SN + q];
      g[z] = o[z];
      for (const [to, much] of [
        [15, 16],
        [20, 21],
      ]) {
        const b2 = bod.indexOf(f[S0 + k * SN + to]);
        if (b2 < 0 || b2 === o[z]) g[z + much] = 0;
        else g[z + to] = b2;
      }
    }
    return g;
  }
  const every = () => [...ENS, ...own],
    target = () => (S.morph.to ? every().find((e) => e[0] === S.morph.to) : null);
  /* who turns into whom */
  function pairs() {
    const T = target();
    if (!T && !Object.keys(S.morph.one).length) return null;
    const Q = T ? seatsOf(T) : [];
    return S.seats.map((s, i) =>
      S.morph.one[s.o]
        ? { t: { ...newSeat(S.morph.one[s.o], s.n, 0, s.d, { seed: s.seed }), a: s.a, h: s.h, vol: s.vol }, n: cnt(i) }
        : Q[i]
          ? { t: Q[i], n: Q[i].n }
          : T
            ? { t: null, n: 0 }
            : null,
    );
  }
  const between = (a, b, x) => a + (b - a) * x,
    at3 = (s, q) => {
      const x = S.morph.x,
        t = q?.t;
      return t && x ? { a: between(s.a, t.a, x), d: between(s.d, t.d, x), h: between(s.h, t.h, x) } : s;
    };
  /* everything that is a number and can be moved from outside */
  function numbersNow() {
    const o = {};
    for (const k in P) if (Q[k] !== undefined) o[Q[k]] = S.p[k];
    o[Q.vol] = S.vol;
    o[Q.morph] = S.morph.x;
    o[Q.tune] = S.tun.on;
    o[Q.swing] = S.swing;
    o[Q.fill] = S.fill;
    o[Q.lx] = S.you.x;
    o[Q.ly] = S.you.y;
    o[Q.lz] = S.you.z;
    o[Q.turn] = S.you.turn;
    o[Q.ears] = S.ears;
    o[Q.look] = S.look ? 1 : 0;
    o[Q.apart] = S.apart ? 1 : 0;
    S.seats.forEach((s) => QS.forEach((k, j) => (o[QSEAT + s.o * QS.length + j] = +(s[k] ?? (k === "wet" ? 1 : 0)))));
    return o;
  }
  let sentQ = {},
    sentP = [],
    quietly = false;
  function sync() {
    if (quietly || (!Host.on && !port)) return;
    const n = numbersNow(),
      q = {};
    let any = false;
    for (const k in n)
      if (sentQ[k] === undefined || Math.abs(n[k] - sentQ[k]) > 1e-6) {
        q[k] = sentQ[k] = n[k];
        any = true;
      }
    if (any) tell({ q });
  }
  /* bigger things: every seat, what moves by itself, the keys, the rhythm, where the slide leads, and what belongs to one drum alone */
  /* one drum with its players. q: what it can turn into */
  function seatPiece(s, n, k, q) {
    const z = k * TAUS,
      t = taus(s, z),
      f = [Math.max(n, q ? q.n : 0), n, q ? q.n : n, s.seed, q ? 1 : 0, 0, ...spec(s, z)];
    if (q) {
      f.push(...(q.t ? other(s, q.t, z + BODIES) : spec(s, z)));
      if (q.t) t.push(...taus(q.t, z + BODIES));
    }
    f[5] = t.length;
    for (const [slot, l] of t) f.push(slot, l.length, ...l);
    return f;
  }
  function pieces() {
    const o = [],
      Qs = pairs();
    for (let k = 0; k < 8; k++) {
      const i = seatAt(k);
      o.push(i < 0 ? null : seatPiece(S.seats[i], cnt(i), k, Qs?.[i]));
    }
    const mv = [];
    for (let i = 0; i < 8; i++) {
      const m = S.mods[i],
        z = [m ? m.k : 0];
      for (let j = 0; j < 8; j++) z.push(m?.v[j] || 0);
      for (let j = 0; j < 16; j++) z.push(m?.pt?.[j] || 0);
      mv.push(...z);
    }
    const L = S.links.filter((l) => (l.s < 0 || seatAt(l.s) >= 0) && S.mods[l.m] && DEST[l.d]);
    mv.push(L.length);
    for (const l of L) mv.push(l.m, DEST[l.d][4] ? -1 : l.s, DEST[l.d][1], l.a * DEST[l.d][2]);
    o.push(mv);
    o.push(keysNow());
    const p = pattern(),
      pt = [p.lanes.length];
    for (const l of p.lanes) {
      pt.push(l.len, l.step, l.grid || 0, l.hits.length);
      for (const h of l.hits) pt.push(h[0], S.seats[h[1]].o, ...h.slice(2));
    }
    o.push(pt);
    const goal = Array(NQ * 2).fill(0),
      T = target();
    if (T && T[3]) {
      const q = settings(T[3]);
      for (const k in q)
        if (Q[k] !== undefined) {
          goal[Q[k] * 2] = q[k];
          goal[Q[k] * 2 + 1] = 1;
        }
    }
    for (let i = 0; i < 8; i++) {
      const t = Qs?.[seatAt(i)]?.t;
      goal.push(...(t ? [1, t.a, t.d, t.h, t.vol || 0] : [0, 0, 0, 0, 0]));
    }
    o.push(goal);
    o.push(minePiece(S.seats));
    return o;
  }
  /* what belongs to one drum alone */
  function minePiece(L) {
    const me = Array(8 * NQ * 2).fill(0);
    for (const s of L)
      for (const k in s.own || {})
        if (Q[k] !== undefined) {
          me[(s.o * NQ + Q[k]) * 2] = s.own[k];
          me[(s.o * NQ + Q[k]) * 2 + 1] = 1;
        }
    return me;
  }
  function sendAll() {
    clearTimeout(resend);
    if (quietly || (!Host.on && !port)) return;
    sync();
    const m = [],
      N = pieces();
    N.forEach((l, i) => {
      const f = l && new Float32Array(l),
        w = sentP[i];
      if (w !== undefined && (f === null ? w === null : w && w.length === f.length && f.every((v, k) => v === w[k]))) return;
      sentP[i] = f;
      m.push([i, f]);
    });
    if (m.length) tell({ piece: m });
    if (!Host.on) tell({ bpm: S.bpm });
    tell({ way: S.orn });
  }
  let resend = 0;
  const rebuild = () => {
    clearTimeout(resend);
    resend = setTimeout(sendAll, 30);
  };
  const byHand = (v) => clamp(v, 0.04, 1.1),
    force = () => 0.15 + S.p.force * 1.03; /* the wheel and the force fader belong to the rhythm alone */
  function strike(i, st, v, ratio) {
    start();
    tell({ hit: [S.seats[i].o, st, byHand(v), S.orn < 4 ? S.orn : 0, ratio || 0] });
  }
  const log = [];
  let levels = [];
  let mval = [0, 0, 0, 0, 0, 0, 0, 0],
    beat = -1,
    alive = 0,
    lvl = 0,
    last = null,
    state = 0,
    spots = null,
    spotT = 0,
    keysDown = [],
    songBpm = 0,
    load0 = 0;
  const flash = new Map();
  function fromEngine(m) {
    if (m.ready) return;
    beat = m.beat;
    beatAt = performance.now();
    alive = m.alive;
    lvl = m.lv;
    load0 = m.cpu || 0;
    if (m.mv) mval = m.mv;
    if (m.at) {
      spots = m.at;
      spotT = m.turn;
    }
    if (m.bpm && Math.abs(m.bpm - songBpm) > 0.005) {
      songBpm = m.bpm;
      S.bpm = Math.round(m.bpm * 100) / 100;
      bpmUp?.();
    }
    if (m.state !== state) {
      state = m.state;
      playUI();
    }
    if (m.held && m.held.join() !== keysDown.join()) {
      keysDown = m.held;
      drawKeys();
    }
    if (!Host.on && m.wheel >= 0 && Math.abs(m.wheel - wheelWas) > 1e-4) {
      wheelWas = m.wheel;
      take({ [Q.force]: m.wheel });
    }
    if (m.q) {
      const q = {};
      for (let i = 0; i < m.q.length; i += 2) q[m.q[i]] = m.q[i + 1];
      take(q);
    }
    const t = performance.now();
    if (m.seats) levels = m.seats;
    if ("runs" in m) Host.info.runs = m.runs;
    if (tasting && (Host.info.runs || state >= 2)) hushTaste();
    if (m.bench === 2) {
      benchHeard(m, t);
      wake();
      return;
    }
    if (m.ev)
      for (let i = 0; i < m.ev.length; i += 6) {
        const e = { t, s: seatAt(m.ev[i]), p: m.ev[i + 1], h: m.ev[i + 2], st: m.ev[i + 3], v: m.ev[i + 4] };
        if (e.s < 0) continue;
        log.push(e);
        flash.set(e.s + "." + e.p, e);
        last = e;
      }
    if (m.pl) for (let i = 0; i < m.pl.length; i += 4) wrote(m.pl[i], m.pl[i + 1], m.pl[i + 2], m.pl[i + 3]);
    while (log.length && (log.length > 4000 || t - log[0].t > 7200)) log.shift();
    wake();
  }
  let wheelWas = -1;
  /* numbers that were moved from outside: by the song, by a knob, by the mod wheel. the page only shows them */
  function take(q) {
    let seat = false;
    for (const k in q) {
      const i = +k,
        v = q[k],
        n = QN[i];
      sentQ[i] = v;
      if (i >= QSEAT) {
        const s = S.seats[seatAt(Math.floor((i - QSEAT) / QS.length))],
          w = QS[(i - QSEAT) % QS.length];
        if (s) {
          s[w] = w === "mute" || w === "solo" ? v > 0.5 : v;
          seat = true;
        }
      } else if (n in P) {
        S.p[n] = v;
        show(n);
        if (n === "layer") show("hand");
      } else if (n === "vol") S.vol = v;
      else if (n === "morph") {
        S.morph.x = v;
        moB();
        seat = true;
      } else if (n === "tune") {
        S.tun.on = v;
        if (S.page === "tuning") PAGEUI.tuning();
      } else if (n === "swing") S.swing = v;
      else if (n === "fill") S.fill = v;
      else if (n === "lx") S.you.x = v;
      else if (n === "ly") S.you.y = v;
      else if (n === "lz") S.you.z = v;
      else if (n === "turn") S.you.turn = v;
      else if (n === "ears") S.ears = v;
      else if (n === "play") {
        S.playing = v > 0.5;
        playUI();
      } else if (n === "look") S.look = v > 0.5;
      else if (n === "apart") S.apart = v > 0.5;
    }
    for (const f of barsUp) f();
    hostUI();
    if (seat) seatsUI();
    if (S.page === "place") plUI();
    if (S.page === "rhythm" && !S.playing) drawSteps();
    wake();
  }

  /* ---------- rhythm ---------- */
  const PER = { s: 4, t: 3, e: 2, q: 1 },
    find = (n) => WORLD.find((w) => w[0] === n) || WORLD[0];
  const roleOf = (i, ...r) => {
    const s = strokes(i);
    for (const x of r) {
      const k = s.findIndex((q) => q.role === x);
      if (k >= 0) return k;
    }
    return 0;
  };
  const pitch = (i) => {
    const s = S.seats[i],
      b = D[s.skin || s.id].b[0];
    return (b.kind && !D[s.id].skinny ? 2000 : 0) + b.f0 * 2 ** ((s.tune || 0) / 12);
  };
  const bend = (L, t) => {
    const c = Math.floor(t / L.per + 1e-9),
      x = t - c * L.per,
      f = L.from,
      to = L.to;
    let i = 0;
    while (i < f.length - 2 && x >= f[i + 1] - 1e-9) i++;
    return c * L.per + to[i] + ((x - f[i]) / (f[i + 1] - f[i])) * (to[i + 1] - to[i]);
  };
  function parts(w) {
    const q = w[5],
      o = [];
    /* [step, role list, velocity, ornament] in lines */ if (typeof q === "string") {
      const s = q[0] === "~" ? q.slice(1) : q,
        l = [];
      [...s].forEach((c, k) => {
        const a = (r, v, o = 0) => l.push([k, r, v, o]);
        if (c === "D") a("D", 0.86);
        else if (c === "T") a("T", 0.76);
        else if (c === "k") a("k", 0.46);
        else if (c === "t") a("T", 0.46);
        else if (c === "X") {
          a("D", 0.86);
          a("T", 0.76);
        } else if (c === "Y") {
          a("D", 0.74);
          a("T", 0.46);
        } else if (c === "G") a("D", 0.55);
        else if (c === "i") a("T", 0.55);
        else if (c === "c") a("c", 0.42);
        else if (c === "r") a("T", 0.58, 3);
      });
      return { len: s.length, lines: [["1", l]] };
    }
    let len = 0;
    for (const k in q) {
      const l = [];
      if (k.length > 1) {
        /* for one drum alone: the letters are its strokes, small ones are soft */
        [...q[k]].forEach((c, j) => {
          const R = c === "k" || c === "c" ? c : c.toUpperCase();
          if (c !== ".") l.push([j, R, R === c ? (c === "k" || c === "c" ? 0.4 : 0.8) : 0.5, 0]);
        });
        o.push([k, l]);
        continue;
      }
      [...q[k]].forEach((c, j) => {
        const v = { O: 0.84, o: 0.5, c: 0.36, x: 0.72 }[c];
        if (v) l.push([j, c === "c" ? "c" : k, v, 0]);
      });
      len = q[k].length;
      o.push([k, l]);
    }
    return { len, lines: o };
  }
  function cast(line) {
    const n = S.seats.length,
      by = [...Array(n).keys()].sort((a, b) => pitch(a) - pitch(b)),
      has = (r) => by.filter((i) => strokes(i).some((s) => s.role === r)),
      mid = by[Math.floor((n - 1) / 2)],
      skin = by.filter((i) => pitch(i) < 2000),
      hi = (skin.length ? skin : by).at(-1),
      /* a drum that is made for this line takes it: the three dunun and their bell, the claves, the surdos */
      own = by.find((i) => D[S.seats[i].id].plays?.[line] && !S.seats[i].stroke);
    if (own !== undefined) return [own, D[S.seats[own].id].plays[line]];
    return {
      L: [by[0], "D"],
      M: [skin[Math.floor((skin.length - 1) / 2)] ?? mid, n > 1 ? "D" : "T"],
      H: [hi, "T"],
      O: [has("S").find((i) => pitch(i) < 2000) ?? hi, "D"],
      S: [has("S").find((i) => pitch(i) < 2000) ?? hi, "S"],
      B: [has("B")[0] ?? has("W")[0] ?? by.at(-1), "B"],
      W: [has("W")[0] ?? hi, "W"],
      C: [has("S").find((i) => S.seats[i].id === "hands") ?? has("S")[0] ?? hi, "S"],
      N: [S.seats.findIndex((s) => s.id === "snare") < 0 ? hi : S.seats.findIndex((s) => s.id === "snare"), "T"],
      K: [has("j")[0] ?? hi, "j"],
    }[line];
  }
  const alt = {
    D: ["D"],
    T: ["T", "S"],
    k: ["k", "T"],
    c: ["c", "k", "T"],
    S: ["S", "T"],
    B: ["B", "W", "T"],
    W: ["W", "S", "T"],
    j: ["j", "k", "T"],
    H: ["H", "T"],
  };
  /* nobody stands around: whoever has no line in this rhythm goes along with the one that suits, softer than the one it belongs to */
  function join(q, has, put) {
    const rest = S.seats.map((_, i) => i).filter((i) => !has.has(i) && !D[S.seats[i].id].pulse),
      L = [...has].flatMap(([i, l]) => (l || []).map((x) => [i, x])),
      skins = rest.filter((i) => pitch(i) < 2000).sort((a, b) => pitch(a) - pitch(b)),
      all = S.seats
        .map((_, i) => i)
        .filter((i) => pitch(i) < 2000)
        .sort((a, b) => pitch(a) - pitch(b)),
      drums = L.filter(([, l]) => "LMOSNH".includes(l[0])).sort((a, b) => "LMOSNH".indexOf(a[1][0]) - "LMOSNH".indexOf(b[1][0])),
      signs = L.filter(([, l]) => "BWCK".includes(l[0]));
    skins.forEach((i, n) => {
      if (drums.length) {
        /* low ones with the low line, high ones with a high one, and only what is loud in it */
        const [, [, l, r]] = drums[Math.floor(((all.indexOf(i) + 0.5) / all.length) * drums.length)],
          loud = l.filter((h) => h[1] !== "c" && h[2] > 0.6);
        for (const [k, , v, o] of loud.length ? loud : l) put(k, i, r === "D" ? ["D"] : alt.T, v * 0.72, o);
      } else if (signs.length) {
        /* only a bell, a clave or hands are written down: the lowest marks where it begins and where it ends, the others lean on it */
        const l = signs[0][1][1],
          low = n === 0 && (skins.length > 1 || S.seats.length < 3);
        l.forEach(([k, , v], j) => {
          if (!low) put(k, i, j % 2 ? alt.k : alt.T, v * (j % 2 ? 0.6 : 0.78), 0);
          else if (j === 0 || j === l.length - 1 || k * 2 === q.len) put(k, i, ["D"], v * (j ? 0.85 : 1.05), 0);
        });
        if (!low) for (let k = 0; k < q.len; k++) if (!l.some((h) => h[0] === k)) put(k, i, alt.k, 0.28, 0, 0.4);
      }
    });
    for (const i of rest)
      if (pitch(i) >= 2000) {
        const b = signs.find(([, l]) => "BW".includes(l[0]) && strokes(i).some((s) => s.role === l[0]));
        if (b) for (const [k, , v] of b[1][1]) put(k, i, alt[b[1][0]], v * 0.6, 0);
        else put(0, i, ["D"], 0.6, 0);
      }
  }
  function pattern() {
    if (S.own) return ownPattern();
    const w = find(S.rh),
      q = parts(w),
      per = PER[w[4]],
      L = S.lilt ? LILT.find((l) => l.of?.includes(w[0])) : null,
      at = (k) => (L ? bend(L, k / per) : k / per),
      grid = !L && per % 2 === 0 ? 2 / per : 0;
    const hits = [],
      sel = Math.min(S.sel, S.seats.length - 1);
    let len = q.len / per;
    /* f: a stroke that is not written down. the fills decide how often it comes */
    const put = (k, i, roles, v, o, f = 0) => {
      const st = roleOf(i, ...roles);
      hits.push([at(k), i, st, v * (k === 0 ? 1.08 : 1), o, f ? 0 : 1, f]);
    };
    if (q.lines[0][0] === "1") {
      const used = new Set(q.lines[0][1].map((h) => h[0])),
        who = S.who === "chosen" ? [sel] : S.seats.map((_, i) => i),
        by = [...who].sort((a, b) => pitch(a) - pitch(b));
      for (const i of who) {
        const metal = pitch(i) >= 2000,
          low = who.length > 2 && i === by[0] && !metal;
        /* shakers do not play the rhythm, they keep the time that goes by under it */
        if (who.length > 1 && D[S.seats[i].id].pulse) {
          for (let k = 0; k < q.len; k++) put(k, i, k % per === 0 ? ["D"] : k % 2 ? alt.k : ["D"], k % per === 0 ? 0.62 : k % 2 ? 0.3 : 0.42, 0);
          continue;
        }
        for (const [k, r, v, o] of q.lines[0][1]) {
          if (who.length > 1 && metal && !(k === 0 && r === "D")) continue;
          if (low && r !== "D") continue;
          const soft = who.length > 1 && !metal ? 0.92 : 1;
          put(k, i, alt[r], v * soft * (metal && who.length > 1 ? 0.7 : 1), o);
        }
        if (!metal && !low)
          for (let k = 0; k < q.len; k++) {
            if (used.has(k)) {
              const h = q.lines[0][1].find((h) => h[0] === k);
              if (h && h[1] === "T" && h[2] > 0.7 && !h[3]) hits.push([at(k) - 0.0001, i, roleOf(i, ...alt.k), 0.26, 1, 0, 0.22]);
            } else put(k, i, alt.k, 0.3, 0, 0.55);
          }
      }
    } else {
      const has = new Map(); // who plays which line
      for (const [line, l] of q.lines) {
        if (line.length > 1) {
          const i = S.seats.findIndex((s) => (s.stroke || s.id) === line);
          if (i < 0) continue;
          for (const [k, r, v, o] of l) put(k, i, alt[r] || ["T"], v, o);
          if (!has.has(i)) has.set(i, []);
          continue;
        }
        const [i, r] = cast(line) || [sel, "T"];
        has.set(i, [...(has.get(i) || []), [line, l, r]]);
        const used = new Set(l.map((h) => h[0]));
        for (const [k, rr, v, o] of l)
          put(k, i, rr === "c" ? (D[S.seats[i].id].pulse ? alt.k : alt.c) : alt[r] || ["T"], v * (line === "B" || line === "W" ? 0.8 : 1), o);
        if ("MHO".includes(line)) for (let k = 0; k < q.len; k++) if (!used.has(k)) put(k, i, alt.k, 0.28, 0, 0.3);
      }
      join(q, has, put);
    }
    if (q.lines[0][0] !== "1")
      S.seats.forEach((s, i) => {
        if (D[s.id].pulse && S.seats.length > 1 && !hits.some((h) => h[1] === i))
          for (let k = 0; k < q.len; k++) put(k, i, k % per === 0 || k % 2 === 0 ? ["D"] : alt.k, k % per === 0 ? 0.6 : k % 2 ? 0.28 : 0.4, 0);
      });
    hits.sort((a, b) => a[0] - b[0]);
    for (const h of hits) h[0] = Math.max(0, h[0]);
    return { lanes: [{ hits, len, step: 1 / per, grid }], bpm: S.bpm };
  }
  /* every second step comes later. the engine does this by itself, here it is only for the picture */
  const swung = (b, g) => {
    if (!g || !S.swing) return b;
    const c = Math.floor(b / g + 1e-9),
      x = (b - c * g) / g;
    return (c + (x < 0.5 ? x * (1 + S.swing * 0.34) : 0.5 + S.swing * 0.17 + (x - 0.5) * (1 - S.swing * 0.34))) * g;
  };
  const replay = () => {
    rebuild();
    drawSteps();
  };
  /* 0 quiet, 1 waits for the song, 2 plays by itself, 3 plays with the song */
  function toggle(on = !S.playing || state === 1) {
    if (on) {
      start();
      sendAll();
    } else beat = -1;
    S.playing = on;
    tell({ play: on ? 1 : 0 });
    playUI();
    drawSteps();
    wake();
  }
  function playUI() {
    const b = $("play");
    b.classList.toggle("on", S.playing && state !== 1);
    b.textContent = !S.playing ? "play" : state === 1 && Host.on ? "waits for the song" : "playing";
    b.dataset.i =
      S.playing && state === 1 && Host.on
        ? "it starts together with the song. press again to hear it now, without the song"
        : Host.on
          ? "play the rhythm. when the song runs, it goes with the song"
          : "play the rhythm. space bar does the same";
    if (!S.playing || state < 2) beat = -1;
  }

  /* ---------- the pages: six groups, and what is in them ---------- */
  const GROUPS = [
      [
        "ensemble",
        "--c1",
        [
          ["ensemble", "who plays"],
          ["mixer", "mixer"],
          ["morph", "morph"],
        ],
      ],
      [
        "place",
        "--c2",
        [
          ["place", "where they stand"],
          ["room", "room"],
        ],
      ],
      ["rhythm", "--c8", [["rhythm", "rhythm"]]],
      [
        "sound",
        "--c4",
        [
          ["material", "material"],
          ["synth", "synth"],
          ["effects", "effects"],
          ["tuning", "tuning"],
        ],
      ],
      [
        "life",
        "--c5",
        [
          ["life", "life"],
          ["motion", "motion"],
        ],
      ],
      [
        "workshop",
        "--c7",
        [
          ["make", "make a drum"],
          ["parts", "parts"],
          ["teach", "teach"],
        ],
      ],
    ],
    PAGES = [...GROUPS.flatMap(([, c, L]) => L.map(([p, n]) => [p, c, n])), ["ideas", "--c6", "ideas"]],
    groupOf = (p) => GROUPS.find((g) => g[2].some((q) => q[0] === p)),
    WITHSCOPE = new Set(["material", "life", "synth", "effects"]),
    lastIn = {};
  const tabRow = el("div", "g6"),
    subRow = el("div", "sub");
  $("tabs").append(tabRow, subRow);
  for (const [g, c, L] of GROUPS) {
    const b = el("button");
    b.dataset.g = g;
    b.style.setProperty("--c", `var(${c})`);
    b.append(el("span", "dot"), g);
    b.onclick = () => page(lastIn[g] || L[0][0]);
    tabRow.append(b);
  }
  const names = el("span", "names"),
    tools = el("span", "ptools");
  subRow.append(names, tools);
  for (const [, c, L] of GROUPS)
    for (const [p, n] of L) {
      const w = el("span", "pn"),
        b = el("button", "", n),
        m = el("button", "mark");
      w.dataset.of = p;
      b.dataset.p = p;
      b.onclick = () => page(p);
      m.hidden = true;
      m.append(el("i"));
      m.dataset.i = "something here is not as the ensemble had it. click to put this page back. undo brings it again";
      m.setAttribute("aria-label", "put " + n + " back");
      m.onclick = () => putBack(p);
      w.style.setProperty("--c", `var(${c})`);
      w.append(b, m);
      names.append(w);
    }
  {
    const c = el("span", "slash");
    c.id = "scope";
    c.dataset.i =
      "what the controls of this page change: every drum, or only the chosen one, which then keeps a setting of its own. double-click a control to give it back to everyone";
    for (const [k, n] of [
      ["all", "every drum"],
      ["one", "chosen drum"],
    ]) {
      if (k === "one") c.append(el("i", "", "/"));
      const b = el("button", "", n);
      b.onclick = () => {
        S.scope = k;
        scopeUI();
      };
      b.dataset.s = k;
      c.append(b);
    }
    const l = el("button", "lockw", "lock");
    l.id = "lock";
    l.onclick = () => {
      const p = lockOf(S.page);
      if (!p) return;
      if (S.lock[p]) delete S.lock[p];
      else S.lock[p] = true;
      marks();
      touched();
      say(S.lock[p] ? "locked: another ensemble or a random mix leaves this page as it is" : "not locked any more");
    };
    tools.append(c, l);
  }
  const scoped = (k) => S.scope === "one" && SCOPED.has(k) && !!S.seats[S.sel],
    scopeUI = () => {
      for (const b of $("scope").querySelectorAll("button")) b.classList.toggle("on", b.dataset.s === S.scope);
      for (const k in P) show(k);
    };
  const getP = (k) => (scoped(k) ? (S.seats[S.sel].own?.[k] ?? S.p[k]) : S.p[k]),
    isOwn = (k) => SCOPED.has(k) && S.seats[S.sel]?.own?.[k] !== undefined;
  let pageWas = "ensemble";
  function page(p) {
    if (p !== "ideas") pageWas = p;
    S.page = p;
    const g = groupOf(p);
    if (g) lastIn[g[0]] = p;
    $("scope").hidden = !WITHSCOPE.has(p);
    for (const [q] of PAGES) $("pg-" + q).hidden = q !== p;
    for (const b of tabRow.children) {
      const on = b.dataset.g === g?.[0];
      b.classList.toggle("on", on);
      b.setAttribute("aria-current", on);
    }
    for (const w of names.children) {
      const q = w.dataset.of;
      w.hidden = !g || g[2].length < 2 || groupOf(q) !== g;
      w.firstChild.classList.toggle("on", q === p);
      w.firstChild.setAttribute("aria-current", q === p);
    }
    $("ideas").classList.toggle("on", p === "ideas");
    marks();
    benchTo(p);
    requestAnimationFrame(() => {
      drawSteps();
      drawParts();
      PAGEUI[p]?.();
      wake();
    });
  }
  const PAGEUI = {};
  $("ideas").onclick = () => page(S.page === "ideas" ? pageWas : "ideas");
  const RNG = { hand: [0.02, 3], decay: [0.18, 3.2], backLen: [0.12, 3], pace: [1, 24] };
  const setP = (k, v, end) => {
    const lo = P[k][7] ?? 0,
      m = RNG[k] || [lo, 1];
    v = clamp(v, ...m);
    if (scoped(k)) {
      const s = S.seats[S.sel];
      if (end === "free") {
        if (s.own) delete s.own[k];
      } else (s.own ??= {})[k] = v;
      show(k);
      rebuild();
      wake();
      return;
    }
    S.p[k] = v;
    show(k);
    if (k === "size") {
      rebuild();
      seatsUI();
    } else sync();
    if (k === "force") drawSteps();
    wake();
  };
  const norm = (k, v = getP(k)) => {
      const r = RNG[k];
      return r ? Math.log(v / r[0]) / Math.log(r[1] / r[0]) : P[k][7] === -1 ? (v + 1) / 2 : v;
    },
    denorm = (k, x) => {
      const r = RNG[k];
      return r ? r[0] * (r[1] / r[0]) ** x : P[k][7] === -1 ? x * 2 - 1 : x;
    };
  const shows = {};
  const show = (k) => shows[k]?.();
  function drag(e, get, set, horiz, done) {
    e.preventDefault();
    const t = e.currentTarget,
      x0 = PX(e),
      y0 = PY(e),
      v0 = get();
    t.setPointerCapture(e.pointerId);
    t.classList.add("drag");
    const mv = (q) => set(clamp(v0 + (horiz ? (PX(q) - x0) / 220 + (y0 - PY(q)) / 500 : (y0 - PY(q)) / 170) * (q.shiftKey ? 0.25 : 1), 0, 1)),
      up = () => {
        t.removeEventListener("pointermove", mv);
        t.classList.remove("drag");
        done?.();
      };
    t.addEventListener("pointermove", mv);
    t.addEventListener("pointerup", up, { once: true });
    t.addEventListener("pointercancel", up, { once: true });
  }
  function slider(t, k, horiz) {
    t.tabIndex = 0;
    t.setAttribute("role", "slider");
    t.setAttribute("aria-label", P[k][0]);
    t.dataset.i = P[k][5];
    t.dataset.k = k;
    t.style.setProperty("--c", `var(${P[k][1]})`);
    t.addEventListener("pointerdown", (e) =>
      drag(
        e,
        () => norm(k),
        (x) => setP(k, denorm(k, x)),
        horiz,
      ),
    );
    t.addEventListener("dblclick", () => setP(k, P[k][3], "free"));
    ctl(t, {
      k,
      name: P[k][0],
      get: () => norm(k),
      set: (x) => setP(k, denorm(k, x)),
      text: () => P[k][4](getP(k)),
      home: () => setP(k, P[k][3], "free"),
    });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        setP(k, denorm(k, clamp(norm(k) + d, 0, 1)));
      }
    });
  }
  function tile(k, box) {
    const t = el("div", "tile"),
      lb = el("div", "lb");
    lb.append(el("span", "dot"), P[k][0]);
    const bar = el("div", "bar"),
      i = el("i"),
      u = el("u"),
      v = el("div", "v");
    bar.append(i, u);
    t.append(lb, bar, v, el("div", "k", P[k][2]));
    slider(t, k);
    u.style.bottom = norm(k, P[k][3]) * 100 + "%";
    shows[k] = () => {
      const x = norm(k);
      if (P[k][7] === -1) {
        i.style.bottom = Math.min(x, 0.5) * 100 + "%";
        i.style.height = Math.max(2, Math.abs(x - 0.5) * 100) + "%";
      } else {
        i.style.bottom = 0;
        i.style.height = x * 100 + "%";
      }
      v.textContent = P[k][4](getP(k));
      t.classList.toggle("own", isOwn(k));
      t.setAttribute("aria-valuetext", v.textContent);
    };
    box.append(t);
    show(k);
  }
  for (const k of ["rattle", "ring"]) tile(k, $("t-life"));
  {
    const t = el("div", "tile ch wide"),
      lb = el("div", "lb");
    t.style.setProperty("--c", "var(--c6)");
    lb.append(el("span", "dot"), "do they hear each other");
    const o = el("div", "opts");
    t.dataset.i = P.answer[5];
    for (const [n, v] of [
      ["no, each alone", 0],
      ["a little", 0.3],
      ["yes, they hum along", 0.75],
      ["too much", 1.6],
    ]) {
      const b = el("button", "", n);
      b.onclick = () => {
        S.p.answer = v;
        sync();
        shows.answer();
        touched();
      };
      b.v = v;
      o.append(b);
    }
    t.append(lb, o);
    $("t-life").append(t);
    shows.answer = () => {
      for (const b of o.children) b.classList.toggle("on", Math.abs(b.v - S.p.answer) < 0.01);
    };
    show("answer");
  }
  const choice = (key, title, list, color, box = "t-synth") => {
    const t = el("div", "tile ch wide"),
      lb = el("div", "lb");
    t.style.setProperty("--c", `var(${color})`);
    lb.append(el("span", "dot"), title);
    const o = el("div", "opts");
    list.forEach(([n, h], i) => {
      const b = el("button", "", n);
      b.dataset.i = h;
      b.onclick = () => {
        setPick(key, i);
        show("hand");
        if (getP("char") <= 0.5 && key !== "tex") say("move character to the right to hear it");
        else if (key === "tex") say(h + (S.orn === 4 ? "" : ". choose roll below the stage and hold a key"));
      };
      o.append(b);
    });
    t.append(lb, o);
    $(box).append(t);
    shows[key] = () => {
      t.classList.toggle("own", isOwn(key));
      [...o.children].forEach((b, i) => b.classList.toggle("on", i === getP(key)));
    };
    show(key);
  };
  const setPick = (k, i) => {
    if (scoped(k)) {
      (S.seats[S.sel].own ??= {})[k] = i;
      rebuild();
    } else {
      S.p[k] = i;
      sync();
    }
    show(k);
    touched();
  };
  choice("layer", "layers", LAYERS, "--c3");
  tile("hand", $("t-synth"));
  choice("kind", "becomes", KINDS, "--c4");
  choice("tex", "long rolls", TEX, "--c5", "t-life");
  for (const k of ["pace", "together", "depth"]) tile(k, $("t-life"));
  for (const k of ["drive", "crush", "skip", "spring", "back", "backLen"]) tile(k, $("t-effects"));
  /* the four big ones */
  for (const k of ["size", "char", "force", "feel", "mix"]) {
    const t = el("div", "mac"),
      lb = el("div", "lb"),
      b = el("b"),
      g = el("div", "g");
    lb.append(el("span", "dot"), P[k][0]);
    const N = 14;
    for (let i = 0; i < N; i++) {
      const s = el("i");
      s.style.height =
        (k === "char"
          ? 4 + Math.abs(i - 6.5) * 1.7
          : k === "force"
            ? 4 + i * 1.1
            : k === "feel"
              ? 6
              : k === "size"
                ? 5 + (i % 3) * 4
                : 9 - i * 0.45) + "px";
      if (k === "feel") s.style.marginBottom = 5 + 4 * Math.sin(i * 0.9) + "px";
      g.append(s);
    }
    t.append(lb, b, g, el("div", "k", P[k][2]));
    slider(t, k, true);
    $("macros").append(t);
    shows[k] = () => {
      const x = getP(k);
      b.textContent = P[k][4](x);
      t.classList.toggle("own", scoped(k) && isOwn(k));
      t.setAttribute("aria-valuetext", b.textContent);
      [...g.children].forEach(
        (s, i) =>
          (s.style.background = (k === "char" ? (x > 0.5 ? i > 6.5 && i < x * N : i < 6.5 && i >= x * N) : i < x * N)
            ? `var(${k === "char" && x < 0.5 ? "--c1" : P[k][1]})`
            : ""),
      );
      if (k === "char") b.style.color = x < 0.485 ? "var(--c1)" : x > 0.515 ? "var(--c3)" : "";
    };
  }
  /* three pairs of materials, after ciperki */
  const PAIR = [
    [
      "silk",
      "silk",
      "rust",
      ["overtones fall into tune with each other, nothing beats", "as the drum is", "overtones clash and beat, and loose parts jump on the skin"],
    ],
    ["wool", "wool", "porcelain", ["a soft beater on a damped drum", "as the drum is", "a hard touch on something thin that rings on top"]],
    [
      "poly",
      "polyester",
      "bark",
      [
        "only the strongest part is left, noise thins out to clicks, every stroke the same",
        "as the drum is",
        "the weak parts come forward and no two strokes are alike",
      ],
    ],
  ];
  for (const [k, a, b, say3] of PAIR) {
    const L = el("b", "", a),
      R = el("b", "r", b),
      bar = el("div", "mb"),
      i = el("i"),
      t = el("p");
    bar.append(i);
    for (const e of [L, R, bar]) e.style.setProperty("--c", `var(${P[k][1]})`);
    bar.tabIndex = 0;
    bar.setAttribute("role", "slider");
    bar.setAttribute("aria-label", a + " or " + b);
    bar.dataset.i = "drag towards " + a + " or " + b + ". double-click for the middle. all drums stay about as loud as they were";
    $("mat").append(L, bar, R, t);
    const at = (e) => {
      const r = R(bar),
        x = clamp(((PX(e) - r.left) / r.width) * 2 - 1, -1, 1);
      setP(k, Math.abs(x) < 0.03 ? 0 : x);
    };
    bar.addEventListener("pointerdown", (e) => {
      bar.setPointerCapture(e.pointerId);
      at(e);
      const mv = (q) => at(q);
      bar.addEventListener("pointermove", mv);
      const u = () => {
        bar.removeEventListener("pointermove", mv);
        if (!S.playing) setTimeout(() => strike(S.sel, 0, 0.72), 70);
      };
      bar.addEventListener("pointerup", u, { once: true });
      bar.addEventListener("pointercancel", u, { once: true });
    });
    bar.dataset.k = k;
    bar.addEventListener("dblclick", () => setP(k, 0, "free"));
    ctl(bar, {
      k,
      name: a + " or " + b,
      get: () => (getP(k) + 1) / 2,
      set: (x) => setP(k, x * 2 - 1),
      text: () => ((v) => (Math.abs(v) < 0.005 ? "0" : Math.round(Math.abs(v) * 100) + " " + (v < 0 ? a : b)))(getP(k)),
      home: () => setP(k, 0, "free"),
    });
    bar.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        setP(k, Math.round((getP(k) + d) * 100) / 100);
      }
    });
    L.onclick = () => setP(k, -0.6);
    R.onclick = () => setP(k, 0.6);
    shows[k] = () => {
      const v = getP(k);
      i.style.left = (v < 0 ? 50 + v * 50 : 50) + "%";
      i.style.width = Math.max(0.6, Math.abs(v) * 50) + "%";
      L.classList.toggle("on", v < -0.02);
      R.classList.toggle("on", v > 0.02);
      t.textContent = (Math.abs(v) < 0.02 ? "" : Math.round(Math.abs(v) * 100) + "%, ") + say3[v < -0.02 ? 0 : v > 0.02 ? 2 : 1];
      bar.setAttribute("aria-valuetext", t.textContent);
      drawParts();
    };
  }
  /* the partials of the chosen drum, read from the engine itself: a second, silent one that only draws */
  let quiet = null;
  function partials() {
    if (!quiet) {
      const M = Math;
      quiet = new WebAssembly.Instance(new WebAssembly.Module(bytes()), { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } })
        .exports;
      quiet.init(48000);
      quiet.param(45, 0);
    }
    const e = quiet,
      s = S.seats[S.sel],
      pr = { ...num(mine(s)), 13: 1 };
    for (const k in pr) e.param(+k, pr[k]);
    e.clear();
    for (const [sl, l] of taus(s, 0)) new Float32Array(e.memory.buffer).set(l, e.taught(sl) >> 2);
    new Float32Array(e.memory.buffer).set(spec(s), e.inbox() >> 2);
    e.seatDrum(0, 1, 0, 4, 1, s.seed);
    const o = [];
    for (let b = 0; b < 2; b++) {
      const n = e.nmodes(0, b),
        h = new Float32Array(e.memory.buffer, e.modes(0, b), n),
        g = new Float32Array(e.memory.buffer, e.gains(0, b), n);
      if (b < D[s.skin || s.id].b.length) for (let i = 0; i < n; i++) if (h[i] > 0) o.push([h[i], Math.abs(g[i]), b]);
    }
    return o;
  }
  function drawParts() {
    if (S.page !== "material" || !S.seats.length) return;
    const f = fit($("parts"));
    if (!f) return;
    const { g, w: W, h: H } = f,
      L = partials(),
      x = (h) => 8 + ((W - 16) * Math.log(h / 40)) / Math.log(300),
      mp = mine(S.seats[S.sel]),
      po = Math.max(0, -mp.poly),
      ba = Math.max(0, mp.poly);
    g.fillStyle = "#74797d";
    for (const h of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
      g.fillStyle = "#404447";
      g.fillRect(x(h), 18, 1, H - 34);
      g.fillStyle = "#74797d";
      g.fillText(h < 1000 ? h : h / 1000 + "k", x(h) + 4, H - 4);
    }
    const ct = D[S.seats[S.sel].stroke || S.seats[S.sel].id].s[0].ct * 2 ** (-1.5 * mp.wool) * 0.0011,
      W2 = L.map((q) => q[1] / (1 + (q[0] * ct) ** 2)),
      m2 = Math.max(...W2, 1e-9);
    L.forEach((q, i) => (q[1] = W2[i] / m2));
    for (const [h, a, b] of L) {
      let q = a;
      q = po ? q ** (1 + 2.2 * po * po + 0.5 * po) : q ** (1 - 0.42 * ba);
      const db = clamp(1 + Math.log10(q + 1e-5) / 2.4, 0, 1);
      if (db <= 0.02) continue;
      const y = (H - 38) * db;
      g.globalAlpha = 0.35 + 0.65 * db;
      g.fillStyle = b ? "#838bcc" : col(S.sel);
      g.fillRect(x(h) - 1, H - 18 - y, 2, y);
      if (ba > 0.05) {
        g.globalAlpha = 0.16 * db;
        g.fillRect(x(h) - 1, H - 18 - y - ba * 16, 2, ba * 32);
      }
    }
    g.globalAlpha = 1;
    $("partsn").textContent = "partials of the " + D[S.seats[S.sel].skin || S.seats[S.sel].id].n;
  }
  const barsUp = [];
  /* small horizontal ones */
  function hbar(box, name, color, get, set, text, help, home, k) {
    const t = el("div", "hb"),
      b = el("b");
    t.append(el("span", "", name), b);
    t.style.setProperty("--c", `var(${color})`);
    t.dataset.i = help;
    t.tabIndex = 0;
    t.setAttribute("role", "slider");
    t.setAttribute("aria-label", name);
    const up = () => {
      b.textContent = text();
      t.style.setProperty("--p", get() * 100 + "%");
      t.setAttribute("aria-valuetext", b.textContent);
    };
    t.addEventListener("pointerdown", (e) =>
      drag(
        e,
        get,
        (x) => {
          set(x);
          up();
        },
        true,
      ),
    );
    t.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        set(clamp(get() + d, 0, 1));
        up();
      }
    });
    box.append(t);
    up();
    if (k) t.dataset.k = k;
    const go = (x) => {
      set(x);
      up();
    };
    if (home !== undefined) t.addEventListener("dblclick", () => go(home));
    ctl(t, { k, name, get, set: go, text, home: home === undefined ? null : () => go(home) });
    if (box.id === "rctl") barsUp.push(up);
    return up;
  }

  /* ensemble page */
  /* x: from left to right as people sit in front of you. a: the same in degrees, all the way around. d: metres. h: above or below the floor */
  const newSeat = (id, n, x, d, o = {}) => ({
    id,
    n,
    a: +(x * 65.9).toFixed(1),
    d,
    h: 0,
    vol: 0,
    wet: 1,
    solo: false,
    seed: 1 + Math.floor(Math.random() * 9000),
    tune: 0,
    mute: false,
    ...o,
  });
  const seatsOf = (e) => e[2].map((q, i) => newSeat(q[0], q[1], q[2], q[3], { o: i, seed: 100 + i * 7, vol: EVEN[e[0]] || 0, ...(q[4] || {}) })),
    BASE = {
      char: 0.5,
      hand: 0.25,
      kind: 0,
      layer: 0,
      ring: 0,
      silk: 0,
      wool: 0,
      poly: 0,
      mix: 0.3,
      place: 0,
      decay: 1,
      tone: 0.5,
      answer: 0,
      rattle: 0.45,
      drive: 0,
      crush: 0,
      skip: 0,
      spring: 0,
      back: 0,
      backLen: 0.6,
      tex: 0,
      pace: 6,
      together: 0.5,
      depth: 0.8,
    };
  /* somebody new is as loud as the others */
  const asLoud = () => ({ vol: S.seats.length ? S.seats.map((s) => s.vol || 0).sort((a, b) => a - b)[S.seats.length >> 1] : 0 });
  const settings = (e) => {
    const f = { ...BASE, ...e };
    if (f.synth !== undefined) {
      if (f.synth > 0) {
        f.char = 0.5 + f.synth / 2;
        f.layer = 1;
      }
      delete f.synth;
    }
    if (f.part !== undefined) {
      f.silk = f.part;
      delete f.part;
    }
    return f;
  };
  /* an ensemble brings a rhythm that suits it, as long as nothing plays and the old one came the same way. one that was chosen by hand stays */
  const rhythmWith = (e) => {
    const L = FITS[e[0]];
    if (!L || S.own || S.lock?.rhythm || S.playing || L.includes(S.rh)) return S.rh;
    return (FITS[S.name.replace(/ \*$/, "")] || []).includes(S.rh) ? L[0] : S.rh;
  };
  function load(e) {
    const rh = e[4] ? null : rhythmWith(e);
    withLocks(() => {
      if (e[4]) {
        const shelf = S.own && !e[4].own;
        if (shelf || (S.own && !sameLanes(S.own, e[4].own))) leaveOwn();
        restore({ shelf: S.shelf, ...e[4], ...(S.shelf ? { shelf: S.shelf } : {}) });
        S.name = e[0];
        return;
      }
      S.name = e[0];
      S.seats = seatsOf(e);
      S.sel = 0;
      S.morph = { to: null, x: 0, one: {} };
      S.mods = clone(e[5]?.mods || []);
      S.links = clone(e[5]?.links || []);
      if (e[5]?.tun) S.tun = { ...e[5].tun };
      else if (S.tun.of) S.tun = { on: 0, root: 9, scale: 0, byNote: false };
      S.tun.of = !!e[5]?.tun;
      const f = settings(e[3] || {});
      for (const k in f) S.p[k] = f[k];
      S.p.size = 0.5;
    });
    if (rh && rh !== S.rh) rhythm(rh);
    setBase();
    scopeUI();
    all();
    ownUI();
    touched();
  }
  const extraUI = [];
  function all() {
    $("ename").textContent = S.name;
    for (const f of extraUI) f();
    marks();
    homeUI?.();
    fitsUI();
    seatsUI();
    partsUI();
    rebuild();
    replay();
    drawKeys();
    drawParts();
    wake();
  }
  const pickSeat = (i) => {
    S.sel = i;
    benchFollow();
    if (S.scope === "one") scopeUI();
    for (const f of extraUI) f();
    seatsUI();
    partsUI();
    if (S.playing && S.who === "chosen") replay();
    drawKeys();
    drawParts();
    wake();
  };
  function seatsUI() {
    const b = $("seats");
    b.replaceChildren();
    S.seats.forEach((s, i) => {
      const r = el("button", "st" + (i === S.sel ? " on" : ""));
      r.style.setProperty("--c", COL[s.o]);
      r.dataset.i = D[s.skin || s.id].is;
      r.append(
        el("span", "sq"),
        seatName(s) + (s.solo ? " (solo)" : s.mute ? " (muted)" : ""),
        el("small", "", cnt(i) + (cnt(i) === 1 ? " player" : " players")),
      );
      r.onclick = () => pickSeat(i);
      b.append(r);
    });
    const s = S.seats[S.sel],
      d = D[s.skin || s.id];
    $("about").textContent =
      d.is +
      ". " +
      (d.how === "m"
        ? "fitted to recordings of the real one."
        : d.how === "r"
          ? "fitted to recordings of its closest relatives, not of the drum itself."
          : d.how === "t"
            ? ""
            : "an estimate: no recording of it yet.");
    $("seln").replaceChildren();
    const q = el("span", "sq");
    q.style.setProperty("--c", col(S.sel));
    $("seln").append(q, seatName(s));
    $("cnt").textContent = cnt(S.sel) + (cnt(S.sel) === 1 ? " player" : " players");
    $("mute").classList.toggle("on", s.mute);
    $("solo").classList.toggle("on", !!s.solo);
    $("rem").disabled = S.seats.length < 2;
    const full = S.seats.length >= 8;
    $("addh").textContent = full ? "the stage is full: eight drums. remove one first" : "add a drum, from any culture";
    for (const x of $("lib").querySelectorAll("button")) x.disabled = full;
    show("size");
  }
  function libUI() {
    $("lib").replaceChildren();
    const g = {};
    for (const id of FAV.d) if (D[id]) (g.favourites ??= []).push(id);
    for (const id in D) if (D[id].of === "yours") (g.yours ??= []).push(id);
    for (const id in D) if (D[id].of !== "yours") (g[D[id].of] ??= []).push(id);
    for (const c in g) {
      const b = el("div");
      b.append(el("h3", "", c));
      for (const id of g[c]) {
        const x = el("button", "", D[id].n);
        x.dataset.i = D[id].is;
        x.onclick = () => {
          if (S.seats.length >= 8) return;
          hushTaste();
          const n = S.seats.length,
            k = put(newSeat(id, 2, [-0.6, 0.6, -0.3, 0.3, 0, -0.8, 0.8, 0.15][n], 5 + (n % 3), asLoud()));
          S.name = S.name.replace(/ \*$/, "") + " *";
          all();
          setTimeout(() => strike(k, 0, 0.8), 120);
        };
        x.prepend(icon(id));
        star(x, "d", id);
        taste(x, () => tasteDrum(id));
        b.append(x);
      }
      $("lib").append(b);
    }
  }
  $("less").onclick = () => {
    const s = S.seats[S.sel];
    s.n = Math.max(1, s.n - 1);
    seatsUI();
    rebuild();
    replay();
    wake();
  };
  $("more").onclick = () => {
    const s = S.seats[S.sel];
    s.n = Math.min(12, s.n + 1);
    seatsUI();
    rebuild();
    replay();
    wake();
  };
  $("mute").onclick = () => {
    const s = S.seats[S.sel];
    s.mute = !s.mute;
    seatsUI();
    sync();
    wake();
  };
  $("solo").onclick = () => {
    const s = S.seats[S.sel];
    s.solo = !s.solo;
    seatsUI();
    sync();
    wake();
  };
  $("rem").onclick = () => {
    if (S.seats.length < 2) return;
    S.seats.splice(S.sel, 1);
    S.sel = Math.max(0, S.sel - 1);
    S.name = S.name.replace(/ \*$/, "") + " *";
    all();
  };
  /* parts page: mix the skin of one drum with the strokes and rattles of others */
  function partsUI() {
    const s = S.seats[S.sel];
    for (const [k, box, cur] of [
      ["skin", "lskin", "pskin"],
      ["stroke", "lstroke", "pstroke"],
      ["extra", "lextra", "pextra"],
    ]) {
      const now = s[k] || s.id,
        b = $(box),
        key = now + Object.keys(D).length;
      if (b.dataset.now === key && b.childElementCount) continue;
      b.dataset.now = key;
      const top = b.scrollTop;
      b.replaceChildren();
      const has = (id) => D[id].wn || D[id].jn;
      $(cur).textContent = k === "extra" ? (has(now) ? D[now].n : "nothing") : D[now].n;
      for (const id in D) {
        if (k === "extra" && !has(id) && id !== "timpani") continue;
        const none = k === "extra" && id === "timpani",
          x = el("button", (none ? !has(now) : id === now) ? "on" : "", none ? "nothing" : D[id].n);
        x.dataset.i = none
          ? "no wires, no jingles"
          : k === "stroke"
            ? D[id].s.map((q) => q.n).join(", ")
            : k === "extra"
              ? D[id].wn
                ? "gut or wires lying on the skin"
                : "jingles, rings or iron"
              : D[id].is;
        x.onclick = () => {
          s[k] = id;
          if (s[k] === s.id) delete s[k];
          S.name = S.name.replace(/ \*$/, "") + " *";
          all();
          setTimeout(() => strike(S.sel, 0, 0.8), 120);
        };
        b.append(x);
      }
      b.scrollTop = top;
    }
    tuneUp?.();
  }
  let tuneUp;
  {
    const box = $("tunebox"),
      t = el("div", "tile"),
      lb = el("div", "lb");
    lb.append(el("span", "dot"), "tune");
    const bar = el("div", "bar"),
      i = el("i"),
      v = el("div", "v");
    bar.style.height = "150px";
    bar.append(i);
    t.style.setProperty("--c", "var(--c4)");
    t.dataset.i = "tune this drum, by up to an octave";
    t.append(lb, bar, v, el("div", "k", "semitones"));
    t.tabIndex = 0;
    t.setAttribute("role", "slider");
    t.setAttribute("aria-label", "tune");
    const s = () => S.seats[S.sel];
    tuneUp = () => {
      const x = ((s().tune || 0) + 12) / 24;
      i.style.bottom = Math.min(x, 0.5) * 100 + "%";
      i.style.height = Math.max(1.5, Math.abs(x - 0.5) * 100) + "%";
      v.textContent = (s().tune > 0 ? "+" : "") + (s().tune || 0);
      t.setAttribute("aria-valuetext", v.textContent);
    };
    const set = (x) => {
      s().tune = Math.round(x * 24 - 12);
      tuneUp();
      rebuild();
    };
    t.addEventListener("pointerdown", (e) =>
      drag(
        e,
        () => ((s().tune || 0) + 12) / 24,
        set,
        false,
        () => setTimeout(() => strike(S.sel, 0, 0.75), 90),
      ),
    );
    t.addEventListener("dblclick", () => set(0.5));
    ctl(t, { name: "tune", get: () => ((s().tune || 0) + 12) / 24, set, text: () => String(s().tune || 0), home: () => set(0.5) });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        set(clamp((s().tune + d + 12) / 24, 0, 1));
      }
    });
    box.append(t);
  }
  /* rhythm page */
  const rbtn = (w) => {
    const b = el("button", "", w[0]);
    b.dataset.n = w[0];
    b.append(el("small", "", w[3].split(" ")[0]));
    b.onclick = () => {
      leaveOwn();
      rhythm(w[0]);
      ownUI();
      touched();
    };
    star(b, "r", w[0]);
    taste(b, () => tasteRhythm(w[0]));
    return b;
  };
  /* rhythms of your own. one that was not kept waits on the shelf when you go to another one */
  let RYS = Host.store.rhythms || [];
  const sameLanes = (a, b) => JSON.stringify([a.per, a.lanes]) === JSON.stringify([b.per, b.lanes]),
    leaveOwn = () => {
      if (S.own && S.own.lanes.some((l) => l.st.some(Boolean)) && !RYS.some((q) => sameLanes(q, S.own))) S.shelf = clone(S.own);
      S.own = null;
      S.rec = false;
    },
    takeOwn = (q) => {
      const was = S.own;
      if (was !== q) leaveOwn();
      S.own = clone({ name: q.name, per: q.per, lanes: q.lanes });
      if (q.bpm && !(Host.on && !Host.info.alone)) S.bpm = q.bpm;
      if (q.swing !== undefined) S.swing = q.swing;
      lane = 0;
      for (const f of barsUp) f();
      ownUI();
      fitsUI();
      replay();
      sync();
      touched();
    };
  const fitbox = el("div");
  $("rlist").append(fitbox);
  const fitsUI = () => {
    const n = S.name.replace(/ \*$/, ""),
      L = FITS[n];
    fitbox.replaceChildren();
    const mineL = [...RYS, ...(S.shelf && !RYS.some((q) => sameLanes(q, S.shelf)) ? [{ ...S.shelf, loose: true }] : [])];
    if (S.own && !mineL.some((q) => sameLanes(q, S.own))) mineL.push({ ...S.own, loose: true, now: true });
    if (mineL.length) {
      fitbox.append(el("h3", "", "yours"));
      for (const q of mineL) {
        const b = el("button", S.own && (q.now || sameLanes(q, S.own)) ? "on" : "", q.name);
        b.append(el("small", "", q.loose ? "not kept" : ""));
        b.dataset.i = q.loose
          ? "a rhythm of yours that has no place of its own yet. press keep below to give it a name"
          : "a rhythm of yours. it finds the right strokes on any drums";
        b.onclick = () => {
          if (!q.now) takeOwn(q);
        };
        if (!q.now)
          b.append(
            cross(() => {
              if (q.loose) S.shelf = null;
              else {
                RYS = RYS.filter((x) => x.name !== q.name);
                Host.keep("rhythms", RYS);
              }
              fitsUI();
              touched();
            }, "throw it away"),
          );
        fitbox.append(b);
      }
    }
    const fv = FAV.r.map((n) => WORLD.find((w) => w[0] === n)).filter(Boolean);
    if (fv.length) fitbox.append(el("h3", "", "favourites"), ...fv.map(rbtn));
    if (L) {
      fitbox.append(el("h3", "", "goes well with " + n), ...L.map((x) => rbtn(find(x))));
    }
    for (const b of $("rlist").querySelectorAll("button[data-n]")) b.classList.toggle("on", !S.own && b.dataset.n === S.rh);
  };
  for (const tag of TAGS.slice(2)) {
    const L = WORLD.filter((w) => w[2] === tag);
    if (L.length) $("rlist").append(el("h3", "", tag), ...L.map(rbtn));
  }
  let bpmUp, lil, homeUI;
  function rhythm(n, quiet) {
    S.rh = n;
    const w = find(n),
      t = TEMPO[n];
    if (!quiet && t) S.bpm = Math.round((t[0] + t[1]) / 2);
    $("rname").textContent = n;
    $("rmeta").textContent = w[1] + ", " + w[3];
    $("rstory").textContent = w[6] + " " + (t ? tempoText(n) : "");
    homeUI?.();
    for (const b of $("rlist").querySelectorAll("button[data-n]")) b.classList.toggle("on", !S.own && b.dataset.n === n);
    bpmUp?.();
    lil?.();
    replay();
  }
  {
    const c = $("rctl"),
      who = el("span", "slash");
    who.dataset.i =
      "rhythms for one drum: only the chosen drum plays, or everybody shares it. rhythms with several parts always spread over the stage";
    for (const [k, n] of [
      ["chosen", "chosen drum"],
      ["all", "everyone"],
    ]) {
      if (k === "all") who.append(el("i", "", "/"));
      const b = el("button", S.who === k ? "on" : "", n);
      b.onclick = () => {
        S.who = k;
        [...who.querySelectorAll("button")].forEach((x) => x.classList.toggle("on", x === b));
        replay();
      };
      who.append(b);
    }
    who.classList.add("wonly");
    c.append(who);
    bpmUp = hbar(
      c,
      "tempo",
      "--c8",
      () => (S.bpm - 35) / 185,
      (x) => {
        if (Host.on && !Host.info.alone) {
          say("the tempo comes from the song");
          return;
        }
        S.bpm = Math.round(35 + x * 185);
        tell({ bpm: S.bpm });
        drawSteps();
      },
      () => (Host.on && !Host.info.alone ? "song, " : "") + Math.round(S.bpm) + " bpm",
      Host.on ? "the tempo of the song" : "the tempo. choosing a rhythm sets the middle of its usual range",
    );
    hbar(
      c,
      "human",
      "--c8",
      () => S.p.human,
      (x) => {
        S.p.human = Math.abs(x - 0.5) < 0.02 ? 0.5 : x;
        sync();
      },
      () => P.human[4](S.p.human),
      P.human[5],
      0.5,
      "human",
    );
    hbar(
      c,
      "fills",
      "--c8",
      () => S.fill,
      (x) => {
        S.fill = x;
        sync();
      },
      () => pc(S.fill),
      "how often the player adds small strokes of their own. at zero they play exactly what is written",
      0.25,
    );
    c.lastChild.classList.add("wonly");
    hbar(
      c,
      "swing",
      "--c8",
      () => S.swing,
      (x) => {
        S.swing = x;
        sync();
        drawSteps();
      },
      () => (S.swing < 0.02 ? "straight" : pc(S.swing)),
      "every second step comes later",
      0,
    );
    const dg = el("button", "chip", Host.on ? "drag to live" : "midi file");
    dg.id = "dragm";
    dg.dataset.i = Host.on
      ? "drag this rhythm into a midi track. it plays the same drums, and you can change it there"
      : "save this rhythm as a midi file";
    if (Host.on)
      dg.onpointerdown = (e) => {
        e.preventDefault();
        const x0 = PX(e),
          y0 = PY(e),
          mv = (q) => {
            if (Math.hypot(PX(q) - x0, PY(q) - y0) < 5) return;
            end();
            Host.send({ drag: [fileName(), midiFile()] });
          },
          end = () => {
            removeEventListener("pointermove", mv);
            removeEventListener("pointerup", end);
          };
        addEventListener("pointermove", mv);
        addEventListener("pointerup", end);
      };
    else
      dg.onclick = () => {
        const a = el("a");
        a.href = "data:audio/midi;base64," + midiFile();
        a.download = fileName() + ".mid";
        a.click();
      };
    if (Host.on || !window.claude) c.append(dg); // an artifact may not hand out files
    const hm = el("button", "chip wonly", "");
    hm.onclick = () => {
      load(every().find((e) => e[0] === hm.v));
      homeUI();
      say(hm.v + ": the drums this rhythm is played on");
    };
    homeUI = () => {
      hm.v = homeOf(find(S.rh));
      const there = !hm.v || strip(S.name) === hm.v;
      hm.disabled = there;
      hm.textContent = !hm.v ? "no drums of its own" : there ? "on its own drums" : "its drums: " + hm.v;
      hm.dataset.i = there
        ? "these are the drums it is at home on"
        : "put the drums on the stage that this rhythm is at home on. what you locked stays";
    };
    c.append(hm);
    const l = el("button", "chip wonly", "lilt");
    l.onclick = () => {
      S.lilt = !S.lilt;
      lil();
      replay();
    };
    c.append(l);
    lil = () => {
      const L = LILT.find((q) => q.of?.includes(S.rh));
      l.disabled = !L;
      l.classList.toggle("on", !!L && S.lilt);
      l.textContent = L ? (S.lilt ? "lilt on" : "lilt off") : "no measured lilt";
      l.dataset.i = L ? L.i + " " + L.s : "nobody has measured the uneven timing of this one, so it stays even";
    };
  }

  const fileName = () =>
    (S.own ? S.own.name : S.rh)
      .normalize("NFD")
      .replace(/[^\w \-]+/g, "")
      .trim() || "rhythm";
  /* four rounds of what is played, with the small strokes a player would add, on the keys of these drums */
  function midiFile() {
    const p = pattern(),
      T = 480,
      ev = [],
      key = (s, k) => {
        for (const q of KEY.values()) if (q.s === s && q.k === k && !q.alt) return q.note;
      };
    const was = S.tun.byNote;
    S.tun.byNote = false;
    layout();
    const long = Math.max(...p.lanes.map((l) => l.len)),
      rounds = long <= 2 ? 8 : long <= 9 ? 4 : 2,
      all = long * rounds;
    for (const l of p.lanes)
      for (let c = 0; c * l.len < all - 1e-6; c++)
        for (const h of l.hits) {
          const pr = h[6] ? h[6] * S.fill : h[5],
            n = key(h[1], h[2]),
            t = c * l.len + swung(h[0], l.grid);
          if (n === undefined || n > 127 || t >= all || (pr < 1 && Math.random() >= pr)) continue;
          const v = clamp(Math.round(h[3] * force() * 127), 1, 127),
            a = Math.round(t * T);
          const before =
            {
              1: [[-0.03, 0.35]],
              2: [
                [-0.09, 0.34],
                [-0.045, 0.42],
              ],
              3: [
                [-0.19, 0.38],
                [-0.125, 0.54],
                [-0.062, 0.7],
              ],
            }[h[4]] || [];
          for (const [dt, dv] of before) {
            const b = Math.round(a + ((dt * S.bpm) / 60) * T);
            if (b >= 0) ev.push([b, 0x90, n, Math.max(1, Math.round(v * dv))], [b + 12, 0x80, n, 0]);
          }
          ev.push([a, 0x90, n, v], [a + Math.round(l.step * T * 0.8), 0x80, n, 0]);
        }
    S.tun.byNote = was;
    layout();
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const o = [],
      vl = (n) => {
        const b = [n & 127];
        while ((n >>= 7)) b.unshift((n & 127) | 128);
        o.push(...b);
      },
      us = Math.round(6e7 / S.bpm),
      nm = [...fileName()].map((c) => c.charCodeAt(0) & 127);
    o.push(0, 0xff, 3, nm.length, ...nm, 0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255);
    let t = 0;
    for (const e of ev) {
      vl(e[0] - t);
      t = e[0];
      o.push(e[1], e[2], e[3]);
    }
    vl(Math.max(0, Math.round(all * T) - t));
    o.push(0xff, 0x2f, 0);
    const n = o.length,
      H = [
        0x4d,
        0x54,
        0x68,
        0x64,
        0,
        0,
        0,
        6,
        0,
        0,
        0,
        1,
        T >> 8,
        T & 255,
        0x4d,
        0x54,
        0x72,
        0x6b,
        (n >> 24) & 255,
        (n >> 16) & 255,
        (n >> 8) & 255,
        n & 255,
      ];
    let b = "";
    for (const x of [...H, ...o]) b += String.fromCharCode(x);
    return btoa(b);
  }

  /* ---------- pictures ---------- */
  const DP = () => Math.min(2.5, devicePixelRatio || 1),
    cv = new Map();
  const fit = (c) => {
    const r = R(c),
      d = DP() * Z.k;
    if (!r.width) return null;
    const w = Math.round(r.width * d),
      h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const g = c.getContext("2d");
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    g.font = '13px "Hanken Grotesk",sans-serif';
    return { g, w: r.width, h: r.height };
  };
  /* the stage from above, with you in it. a metre is a metre, all the way round. the strip on the right is height */
  const view = { k: 0, y: 0, held: false };
  const STRIP = 52,
    MINUS = "\u2212",
    geo = (W, H) => ({ w: W - STRIP, k: view.k, x0: (W - STRIP) / 2, y0: view.y, hk: (H - 44) / 13, hy: H / 2 }),
    /* as near as it can be with everybody in the picture */
    frameIt = (W, H, L) => {
      if (view.held) return false;
      let x = 3.2,
        up = 3,
        down = 1.4;
      for (const [a, b] of L) {
        x = Math.max(x, Math.abs(a) + 1.6);
        up = Math.max(up, b + 1.7);
        down = Math.max(down, 1 - b);
      }
      const h = H - 60,
        k = clamp(Math.min((W - STRIP) / 2 / x, h / (up + down)), 8, 46),
        y = 34 + ((h - (up + down) * k) / 2 + up * k);
      if (!view.k) ((view.k = k), (view.y = y));
      const dk = k - view.k,
        dy = y - view.y;
      if (Math.abs(dk) < 0.05 && Math.abs(dy) < 0.5) return false;
      view.k += dk * 0.16;
      view.y += dy * 0.16;
      return true;
    },
    spot = (G, x, y) => [clamp(G.x0 + x * G.k, 12, G.w - 12), clamp(G.y0 - y * G.k, 14, $("stage").clientHeight - 28)],
    flatOf = (s) => {
      const a = (s.a * Math.PI) / 180;
      return [Math.sin(a) * s.d, Math.cos(a) * s.d];
    };
  /* does anything move by itself? then the picture follows the engine, not the settings */
  const drifting = () => spots && (S.morph.x > 0 || S.links.some((l) => S.mods[l.m] && [22, 38, 39, 40, 41, 42, 43, 44].includes(DEST[l.d]?.[1])));
  function drawStage(t) {
    const f = fit($("stage"));
    if (!f) return false;
    const { g, w: W, h: H } = f,
      live = drifting() && (alive || S.playing || !Host.on);
    let busy = frameIt(W, H, [
      ...S.seats.map((s) => (live ? [spots[3 + s.o * 3], spots[4 + s.o * 3]] : flatOf(s))),
      live ? [spots[0], spots[1]] : [S.you.x, S.you.y],
    ]);
    const G = geo(W, H);
    g.save();
    g.beginPath();
    g.rect(0, 0, G.w, H);
    g.clip();
    g.strokeStyle = "#474c4f";
    g.setLineDash([2, 5]);
    g.lineWidth = 1;
    for (const d of [2, 4, 8, 12, 16]) {
      g.beginPath();
      g.arc(G.x0, G.y0, d * G.k, 0, 7);
      g.stroke();
    }
    g.setLineDash([]);
    g.restore();
    const PQ = S.morph.x > 0 ? pairs() : null,
      hs = [];
    S.seats.forEach((s, i) => {
      const at = at3(s, PQ?.[i]);
      let [mx, my] = flatOf(at),
        hh = at.h;
      if (live) {
        mx = spots[3 + s.o * 3];
        my = spots[4 + s.o * 3];
        hh = spots[5 + s.o * 3] + 0.4;
      }
      hs.push(hh);
      const [x, y] = spot(G, mx, my),
        n = PQ?.[i] ? Math.max(cnt(i), PQ[i].n) : cnt(i),
        c = COL[s.o],
        per = Math.min(n, n > 8 ? 5 : 4),
        sel = i === S.sel;
      for (let k = 0; k < n; k++) {
        g.globalAlpha = quietNow(s) ? 0.35 : PQ?.[i] ? clamp(cnt(i) + (PQ[i].n - cnt(i)) * S.morph.x - k, 0, 1) * 0.9 + 0.1 : 1;
        const row = Math.floor(k / per),
          inR = Math.min(per, n - row * per),
          px = x + ((k % per) - (inR - 1) / 2) * 15,
          py = y - row * 14 - (k % 2) * 3;
        const e = flash.get(i + "." + k),
          q = e ? Math.max(0, 1 - (t - e.t) / (260 + 240 * e.v)) : 0;
        if (q > 0) busy = true;
        g.fillStyle = c;
        const z = 4.5 + q * 3.2 * (e?.v || 0);
        g.fillRect(px - z, py - z, 2 * z, 2 * z);
        if (q > 0) {
          g.fillStyle = "rgba(255,255,255," + q * 0.75 + ")";
          g.fillRect(px - z, py - z, 2 * z, 2 * z);
          const hx = px + (e.h ? -1 : 1) * (9 + q * 2);
          g.fillRect(hx - 1.5, py - 6 * q - 1.5, 3, 3);
        }
      }
      g.globalAlpha = quietNow(s) ? 0.35 : 1;
      g.fillStyle = sel ? "#eeeeec" : "#9a9ea1";
      const nm = (PQ?.[i]?.t && S.morph.x > 0.5 ? shortName(PQ[i].t) : shortName(s)).toLowerCase(),
        tw = g.measureText(nm).width,
        tx = clamp(x - tw / 2, 4, G.w - tw - 4);
      g.fillText(nm, tx, y + 21);
      if (sel) {
        g.fillRect(tx, y + 25, tw, 1);
      }
      g.globalAlpha = 1;
    });
    /* you: where you are and where you look */
    const Y = live ? { x: spots[0], y: spots[1], z: spots[2], turn: spotT } : S.you,
      [ux, uy] = spot(G, Y.x, Y.y),
      ta = (Y.turn * Math.PI) / 180,
      sx = Math.sin(ta),
      sy = -Math.cos(ta);
    g.strokeStyle = g.fillStyle = "#eeeeec";
    g.beginPath();
    g.arc(ux, uy, 7, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(ux + sx * 10, uy + sy * 10);
    g.lineTo(ux + sx * 20, uy + sy * 20);
    g.stroke();
    g.beginPath();
    g.arc(ux + sx * 23, uy + sy * 23, 3, 0, 7);
    g.stroke();
    const right = Math.abs(sx) < 0.8 || sx < 0;
    g.fillText("you", right ? ux + 12 : ux - 12 - g.measureText("you").width, uy + 5);
    /* height */
    const hx = G.w + 6,
      hw = STRIP - 8;
    g.fillStyle = "#33373a";
    g.fillRect(hx, 14, hw, H - 28);
    g.fillStyle = "#5a5f63";
    for (let x = hx; x < hx + hw; x += 6) g.fillRect(x, G.hy, 2, 1);
    g.fillStyle = "#74797d";
    g.font = '12px "Hanken Grotesk",sans-serif';
    g.fillText("above", hx + 6, 28);
    g.fillText("below", hx + 6, H - 21);
    const n = S.seats.length,
      zs = Math.min(8, (hw - 16) / n);
    S.seats.forEach((s, i) => {
      g.globalAlpha = quietNow(s) ? 0.35 : 1;
      g.fillStyle = COL[s.o];
      const x = hx + 5 + i * zs,
        y = G.hy - clamp(hs[i], -6.2, 6.2) * G.hk;
      g.fillRect(x, y - 3, Math.max(3, zs - 1.5), 6);
      if (i === S.sel) {
        g.fillStyle = "#eeeeec";
        g.fillRect(x, y + 5, Math.max(3, zs - 1.5), 1);
      }
    });
    g.globalAlpha = 1;
    g.fillStyle = "#eeeeec";
    g.beginPath();
    g.arc(hx + hw - 6, G.hy - clamp(Y.z, -6.2, 6.2) * G.hk, 4, 0, 7);
    g.fill();
    if (last && t - last.t < 2600) {
      const s = S.seats[last.s],
        q = s && strokes(last.s)[last.st];
      if (q) {
        $("nowb").textContent = q.n;
        $("nowb").style.color = col(last.s);
        $("nows").textContent =
          D[s.id].n +
          ", " +
          (last.h ? "left" : "right") +
          " hand, " +
          ["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff"][Math.min(7, (last.v * 7.3) | 0)];
      }
      busy = true;
    } else {
      $("nowb").textContent = "\u00a0";
      $("nows").textContent = "";
    }
    return busy || (live && (S.playing || S.mods.some(Boolean)));
  }
  function drawGraph(t) {
    const pg = $("pg-" + S.page).querySelector(".graph canvas");
    if (!pg || pg.id) return false;
    const f = fit(pg);
    if (!f) return false;
    const { g, w: W, h: H } = f,
      n = S.seats.length,
      x0 = 128,
      top = 24,
      lh = (H - top - 6) / n;
    S.seats.forEach((s, i) => {
      const y = top + lh * (i + 0.5);
      g.fillStyle = COL[s.o];
      g.fillRect(0, y - 4, 7, 7);
      g.fillStyle = i === S.sel ? "#eeeeec" : "#9a9ea1";
      let nm = D[s.skin || s.id].n.toLowerCase();
      while (nm.length > 4 && g.measureText(nm).width > x0 - 24) nm = nm.slice(0, -1);
      g.fillText(nm, 14, y + 4);
      g.fillStyle = "#474c4f";
      for (let x = x0; x < W; x += 6) g.fillRect(x, y, 2, 1);
    });
    for (const e of log) {
      const x = W - ((t - e.t) / 7000) * (W - x0);
      if (x < x0) continue;
      const y = top + lh * (e.s + 0.5),
        z = 1 + e.v * Math.min(4.2, lh * 0.24);
      g.fillStyle = col(e.s);
      g.globalAlpha = 0.55 + 0.45 * Math.min(1, e.v);
      g.fillRect(x - z, y + (e.h ? 1 : -1) * (z + 0.5) - z, 2 * z, 2 * z);
    }
    g.globalAlpha = 1;
    return log.length > 0;
  }
  function drawSteps() {
    const c = $("steps");
    if (S.page !== "rhythm" || !S.seats.length) return;
    if (S.own) {
      drawEd();
      return;
    }
    const f = fit(c);
    if (!f) return;
    const { g, w: W, h: H } = f,
      pp = pattern(),
      p = { ...pp.lanes[0], hits: pp.lanes[0].hits.map((h) => [swung(h[0], pp.lanes[0].grid), ...h.slice(1)]) },
      w = find(S.rh),
      q = parts(w),
      per = PER[w[4]],
      main = p.hits.filter((h) => h[5] >= 1),
      LX = 104,
      X = (b) => LX + (b / p.len) * (W - LX - 8);
    const keys = [...new Set(main.map((h) => h[1] + "." + h[2]))].sort((a, b) => {
      const [s, t] = a.split(".").map(Number),
        [u, v] = b.split(".").map(Number);
      return pitch(u) - pitch(s) || ({ D: 0 }[strokes(u)[v].role] ?? 1) - ({ D: 0 }[strokes(s)[t].role] ?? 1) || v - t;
    });
    const lh = (H - 8) / Math.max(2, keys.length);
    for (let k = 0; k <= q.len; k++) {
      g.fillStyle = k % per === 0 ? "#5a5f63" : "#404447";
      g.fillRect(X(k / per), 4, 1, H - 8);
    }
    if (beat >= 0 && S.playing) {
      const x = X(((beat % p.len) + p.len) % p.len);
      g.fillStyle = "rgba(255,255,255,.10)";
      g.fillRect(x - 5, 0, 10, H);
    }
    for (const h of main) {
      const y = 8 + lh * (keys.indexOf(h[1] + "." + h[2]) + 0.35),
        z = Math.min(1.5 + h[3] * force() * 5, Math.max(1.6, lh * 0.48)),
        on = S.playing && beat >= 0 && Math.abs(((((beat - h[0] + p.len / 2) % p.len) + p.len) % p.len) - p.len / 2) < 0.09;
      g.fillStyle = on ? "#eeeeec" : col(h[1]);
      g.fillRect(X(h[0]) - z, y - z, 2 * z, 2 * z);
      if (h[4] === 3) {
        for (let i = 1; i < 4; i++) g.fillRect(X(h[0]) - z - i * 5, y - 1.5, 3, 3);
      }
    }
    const fs = Math.min(13, Math.max(9, lh + 1));
    g.font = fs + 'px "Hanken Grotesk",sans-serif';
    if (lh > 8)
      keys.forEach((k, i) => {
        const [s, st] = k.split(".").map(Number),
          y = 8 + lh * (i + 0.35);
        let nm = strokes(s)[st].n;
        while (nm.length > 3 && g.measureText(nm).width > LX - 26) nm = nm.slice(0, -1);
        g.fillStyle = col(s);
        g.fillRect(0, y - 3, 6, 6);
        g.fillStyle = "#9a9ea1";
        g.fillText(nm, 12, y + fs * 0.33);
      });
    else {
      /* too many lines for the names of all strokes: the names of the drums */
      const by = [];
      keys.forEach((k, i) => {
        const s = +k.split(".")[0],
          y = 8 + lh * (i + 0.35);
        g.fillStyle = col(s);
        g.fillRect(0, y - 1.5, 3, 3);
        if (by.at(-1)?.s === s) by.at(-1).b = y;
        else by.push({ s, a: y, b: y });
      });
      g.font = '11px "Hanken Grotesk",sans-serif';
      g.fillStyle = "#9a9ea1";
      let last = -9;
      by.forEach((q, i) => {
        const y = Math.min(Math.max((q.a + q.b) / 2, last + 11), H - 4 - 11 * (by.length - 1 - i));
        last = y;
        let nm = shortName(S.seats[q.s]);
        while (nm.length > 3 && g.measureText(nm).width > LX - 26) nm = nm.slice(0, -1);
        g.fillText(nm, 12, y + 4);
      });
    }
  }
  /* keyboard. an octave for every drum: the same place in the octave is always the same kind of stroke, so a clip still makes sense when another drum
     sits there. or side by side, as many keys as a drum has strokes. both go by the number a drum keeps */
  let KEY = new Map();
  const BLK = [1, 3, 6, 8, 10],
    PLACE = "DXTBSkcHWj", // c c# d e♭ e f f# g a♭ a
    INSTEAD = {
      D: ["T"],
      X: ["S", "D"],
      T: ["H", "S", "D"],
      B: ["W", "H", "T"],
      S: ["X", "T"],
      k: ["c", "T"],
      c: ["k", "T"],
      H: ["T"],
      W: ["B", "S", "T"],
      j: ["k", "T"],
    };
  const lowest = (s) => {
    const b = skinOf(s).b;
    for (let i = 0; i < b.length; i++) if (sung(s, i)) return lowOf(s, i);
    return lowOf(s, 0);
  };
  /* twelve keys for a list of strokes. own: this key is the stroke's own, the others are filled in so that none is silent */
  function octave(st) {
    const o = Array(12).fill(null),
      left = [];
    st.forEach((q, k) => {
      const i = PLACE.indexOf(q.role);
      if (i >= 0 && !o[i]) o[i] = { k, own: true };
      else left.push(k);
    });
    for (const k of left) {
      const i = [10, 11, 9, 8, 7, 3, 1, 6, 5, 4, 2, 0].find((i) => !o[i]);
      if (i !== undefined) o[i] = { k, own: true };
    }
    for (let i = 0; i < 12; i++)
      if (!o[i]) {
        const r = PLACE[i] || (i === 10 ? "k" : "S");
        const k = [r, ...(INSTEAD[r] || [])].map((x) => st.findIndex((q) => q.role === x)).find((k) => k >= 0);
        o[i] = { k: k ?? 0, own: false };
      }
    return o;
  }
  const firstKey = (o) => (o < 7 ? 36 + 12 * o : 24);
  function layout() {
    KEY = new Map();
    const row = (from, end) => {
      const whites = [];
      for (let m = from; m < end; m++) if (!BLK.includes(m % 12)) whites.push(m);
      return { from, end, whites };
    };
    if (benchKeys()) {
      octave(benchStrokes()).forEach((q, i) => KEY.set(36 + i, { note: 36 + i, s: -1, k: q.k, alt: !q.own }));
      return row(36, 48);
    }
    if (S.tun.byNote) {
      const s = S.seats[S.sel],
        h = lowest(s);
      for (let m = 12; m <= 108; m++) {
        let f = 440 * 2 ** ((m - 69) / 12);
        if (S.tun.on > 0) f *= (land(f) / f) ** S.tun.on;
        KEY.set(m, { note: m, s: S.sel, k: 0, r: clamp(f / h, 0.12, 9) });
      }
      return row(36, 84);
    }
    const by = [...S.seats.keys()].sort((a, b) => S.seats[a].o - S.seats[b].o);
    if (S.keys === "row") {
      let n = 36;
      for (const i of by) strokes(i).forEach((_, k) => n < 128 && KEY.set(n, { note: n++, s: i, k }));
      const all = n - 36;
      for (; n < 128; n++) KEY.set(n, { ...KEY.get(36 + ((n - 36) % all)), alt: true });
      return row(36, clamp(Math.ceil(all / 12) * 12 + 36, 60, 120));
    }
    for (let o = 0; o < 8; o++) {
      const i = seatAt(o),
        j = i >= 0 ? i : by[o % by.length];
      octave(strokes(j)).forEach((q, x) => KEY.set(firstKey(o) + x, { note: firstKey(o) + x, s: j, k: q.k, alt: !q.own || i < 0, none: i < 0 }));
    }
    const top = Math.max(1, ...S.seats.map((s) => (s.o < 7 ? s.o : 0)));
    return row(seatAt(7) >= 0 ? 24 : 36, 48 + 12 * top);
  }
  const keyOf = (n) => KEY.get(n) || null;
  /* the same for the engine: which drum, which stroke, and which note if it plays notes */
  function keysNow() {
    layout();
    const o = [];
    for (let n = 0; n < 128; n++) {
      const k = keyOf(n);
      o.push(k && S.seats[k.s] ? S.seats[k.s].o : -1, k ? k.k : 0, k?.r || 0);
    }
    return o;
  }
  const held = new Map();
  function drawKeys() {
    const f = fit($("kb"));
    if (!f) return;
    const { g, w: W, h: H } = f,
      { from, end, whites } = layout(),
      ww = W / whites.length,
      at = keyOf,
      kcol = (k) => (k.s < 0 ? benchCol : col(k.s)),
      kst = (k) => (k.s < 0 ? benchStrokes() : strokes(k.s))[k.k];
    const down = keysDown.map(keyOf);
    const lit = (k) => k && (down.includes(k) || [...held.values()].some((h) => h.s === k.s && h.k === k.k && (!k.r || h.r === k.r))),
      nm = (k) => (k.r || k.alt ? "" : kst(k).n);
    const label = (nm, x, w, y, col) => {
      g.save();
      g.fillStyle = col;
      const tw = g.measureText(nm).width;
      if (tw < w - 6) {
        g.fillText(nm, x + w / 2 - tw / 2, y);
      } else {
        g.translate(x + w / 2 + 4, y + 4);
        g.rotate(-Math.PI / 2);
        const mxw = y - 6;
        if (tw > mxw) {
          while (nm.length > 2 && g.measureText(nm + "…").width > mxw) nm = nm.slice(0, -1);
          nm += "…";
        }
        g.fillText(nm, 0, 0);
      }
      g.restore();
    };
    whites.forEach((m, i) => {
      const k = at(m);
      g.fillStyle = lit(k) ? "#eeeeec" : !k || k.none ? "#34383b" : k.alt ? "#393e41" : k.s === S.sel || k.s < 0 ? "#4b5053" : "#3f4447";
      g.fillRect(i * ww, 0, ww - 1.5, H);
      if (k && !k.none) {
        g.fillStyle = kcol(k);
        g.globalAlpha = k.alt ? 0.45 : 1;
        g.fillRect(i * ww, H - (k.alt ? 2 : 5), ww - 1.5, k.alt ? 2 : 5);
        g.globalAlpha = 1;
        label(nm(k), i * ww, ww - 1.5, H - 13, lit(k) ? "#2c2f32" : "#d8dad9");
      }
      if (m % 12 === 0) {
        g.fillStyle = "#74797d";
        g.fillText("c" + (m / 12 - 2), i * ww + 5, 14);
      }
    });
    for (let m = from; m < end; m++)
      if (BLK.includes(m % 12)) {
        const i = whites.filter((q) => q < m).length,
          x = i * ww - ww * 0.31,
          w = ww * 0.62,
          k = at(m);
        g.fillStyle = lit(k) ? "#eeeeec" : k ? "#25282a" : "#282b2d";
        g.fillRect(x, 0, w, H * 0.6);
        if (k && !k.none) {
          g.fillStyle = kcol(k);
          g.globalAlpha = k.alt ? 0.45 : 1;
          g.fillRect(x, H * 0.6 - (k.alt ? 2 : 4), w, k.alt ? 2 : 4);
          g.globalAlpha = 1;
          g.save();
          g.beginPath();
          g.rect(x, 0, w, H * 0.6);
          g.clip();
          g.font = '12px "Hanken Grotesk",sans-serif';
          label(nm(k), x, w, H * 0.6 - 11, lit(k) ? "#2c2f32" : "#c3c6c7");
          g.restore();
        }
      }
  }
  const keyAt = (e) => {
    const r = R($("kb")),
      x = PX(e) - r.left,
      y = PY(e) - r.top,
      { from, end, whites } = layout(),
      ww = r.width / whites.length;
    if (y < r.height * 0.6)
      for (let m = from; m < end; m++)
        if (BLK.includes(m % 12)) {
          const i = whites.filter((q) => q < m).length;
          if (Math.abs(x - i * ww) < ww * 0.31) return [keyOf(m), clamp(0.25 + (0.8 * y) / (r.height * 0.6), 0.2, 1)];
        }
    return [keyOf(whites[clamp((x / ww) | 0, 0, whites.length - 1)]), clamp(0.2 + (0.85 * y) / r.height, 0.2, 1)];
  };
  const rolling = new Map();
  function down(id, s, k, v, r) {
    start();
    if (held.has(id)) return;
    held.set(id, { s, k, r });
    if (s < 0) {
      benchDown(k, v);
      drawKeys();
      return;
    }
    if (S.sel !== s) pickSeat(s);
    if (S.orn === 4) tell({ rollOn: [S.seats[s].o, k, byHand(v)] });
    else if (S.orn === 5) {
      const q = s + "." + k;
      if (rolling.has(q)) {
        rolling.delete(q);
        tell({ rollOff: [S.seats[s].o, k] });
      } else {
        rolling.set(q, 1);
        tell({ rollOn: [S.seats[s].o, k, byHand(v)] });
      }
    } else strike(s, k, v, r);
    drawKeys();
  }
  function up(id) {
    const h = held.get(id);
    if (!h) return;
    held.delete(id);
    if (h.s < 0) benchUp(h.k);
    else if (S.orn === 4 && S.seats[h.s]) tell({ rollOff: [S.seats[h.s].o, h.k] });
    drawKeys();
  }
  $("kb").addEventListener("pointerdown", (e) => {
    const [k, v] = keyAt(e);
    if (!k) return;
    $("kb").setPointerCapture(e.pointerId);
    down("m" + e.pointerId, k.s, k.k, v, k.r);
  });
  $("kb").addEventListener("pointermove", (e) => {
    const h = held.get("m" + e.pointerId);
    if (h && h.s >= 0 && S.orn === 4) tell({ press: [S.seats[h.s].o, h.k, byHand(keyAt(e)[1])] });
    const [k] = keyAt(e);
    if (k && !h && k.s < 0) say(benchStrokes()[k.k].n + (k.alt ? ", in place of a stroke this drum does not have" : ""));
    else if (k && !h) say(D[S.seats[k.s].id].n + ": " + (k.r ? NOTE[k.note % 12] + (Math.floor(k.note / 12) - 1) : strokes(k.s)[k.k].n));
  });
  for (const t of ["pointerup", "pointercancel"]) $("kb").addEventListener(t, (e) => up("m" + e.pointerId));
  /* one clock for all pictures. it sleeps when nothing moves */
  let raf = 0;
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  function frame(t0) {
    raf = 0;
    const t = performance.now();
    if (S.page === "motion") {
      [...$("mlist").children].forEach((b, i) => {
        const v = S.mods[i] ? mval[i] : 0,
          e = b.lastChild;
        e.style.setProperty("--a", v < 0 ? 50 + v * 50 : 50);
        e.style.setProperty("--b", Math.max(S.mods[i] ? 2 : 0, Math.abs(v) * 50));
      });
      if (S.mods[msel]?.k === 3 && S.playing) drawShape();
      if (S.mods.some(Boolean) && (ctx || Host.on)) setTimeout(wake, 30);
    }
    let b = benchKeys() ? false : drawStage(t);
    b = drawGraph(t) || b;
    if (S.page === "rhythm" && S.playing) drawSteps();
    const n = Math.round(clamp((20 * Math.log10(lvl + 1e-5) + 48) / 48, 0, 1) * 16);
    [...$("meter").children].forEach((m, i) => (m.style.background = i < n ? (i > 14 ? "var(--c7)" : "var(--c2)") : ""));
    $("load").textContent = (alive ? alive + " ringing" : "") + (load0 > 0.005 ? (alive ? ", " : "") + Math.round(load0 * 100) + "% cpu" : "");
    if (S.page === "mixer" && (alive || S.playing)) mixLevels();
    if (drawBench(t)) b = true;
    if (b || S.playing || alive) wake();
  }
  for (let i = 0; i < 16; i++) $("meter").append(el("i"));

  /* ---------- hands on ---------- */
  const say = (x) => ($("info").textContent = x);
  const IDLE = "click a drum, a key, or press a. nothing plays by itself";
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest?.("[data-i]");
    if (t && t.id !== "kb") say(t.dataset.i);
    else if (!t) say(IDLE);
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target.closest?.("[data-i]");
    if (t) say(t.dataset.i);
  });
  {
    const c = $("stage");
    let g = null;
    /* what is under the pointer: a drum, you, the way you look, or one of them in the height strip */
    const under = (e) => {
      const r = R(c),
        x = PX(e) - r.left,
        y = PY(e) - r.top,
        G = geo(r.width, r.height);
      if (x > G.w + 2) {
        const hx = G.w + 6,
          hw = STRIP - 8,
          zs = Math.min(8, (hw - 16) / S.seats.length);
        let b = { what: "you up", y0: G.hy - S.you.z * G.hk },
          bd = Math.abs(y - b.y0) + Math.abs(x - hx - hw + 6) * 1.5;
        S.seats.forEach((s, i) => {
          const py = G.hy - s.h * G.hk,
            d = Math.abs(y - py) + Math.abs(x - hx - 5 - (i + 0.5) * zs) * 1.5;
          if (d < bd) {
            bd = d;
            b = { what: "up", i, y0: py };
          }
        });
        return bd < 40 ? { ...b, G, x, y } : null;
      }
      const [ux, uy] = spot(G, S.you.x, S.you.y),
        ta = (S.you.turn * Math.PI) / 180;
      if (Math.hypot(x - ux - Math.sin(ta) * 23, y - uy + Math.cos(ta) * 23) < 9) return { what: "turn", ux, uy, G, x, y };
      let b = null,
        bd = 40;
      S.seats.forEach((s, i) => {
        const [px, py] = spot(G, ...flatOf(s)),
          d = Math.hypot(x - px, (y - py - 2) * 0.9);
        if (d < bd) {
          bd = d;
          b = { what: "drum", i, dx: x - px, dy: y - py, G, x, y };
        }
      });
      const du = Math.hypot(x - ux, y - uy);
      if (du < 15 && du < bd + 6) return { what: "you", dx: x - ux, dy: y - uy, G, x, y };
      return b;
    };
    const metres = (v) => Math.abs(v).toFixed(1) + " m";
    c.addEventListener("pointerdown", (e) => {
      g = under(e);
      if (!g) return;
      view.held = true;
      c.setPointerCapture(e.pointerId);
      g.moved = false;
      if (g.i !== undefined) {
        pickSeat(g.i);
        if (g.what === "drum") strike(g.i, 0, 0.75);
      }
    });
    c.addEventListener("pointermove", (e) => {
      if (!g) {
        const u = under(e);
        c.style.cursor = !u ? "default" : u.what === "up" || u.what === "you up" ? "ns-resize" : "grab";
        say(
          !u
            ? c.dataset.i
            : u.what === "you"
              ? "this is you. drag yourself anywhere, also among the drums or behind them. double-click to go back"
              : u.what === "turn"
                ? "drag to look another way"
                : u.what === "you up"
                  ? "your height. lift yourself above the drums, or go below them"
                  : u.what === "up"
                    ? "the height of " + seatName(S.seats[u.i]) + ". below the line it is under you, above it over your head"
                    : seatName(S.seats[u.i]) + ". drag it anywhere around you, click to hear it",
        );
        return;
      }
      const r = R(c),
        x = PX(e) - r.left,
        y = PY(e) - r.top,
        G = g.G;
      if (!g.moved && Math.hypot(x - g.x, y - g.y) < 4) return;
      g.moved = true;
      c.style.cursor = "grabbing";
      if (g.what === "drum") {
        const s = S.seats[g.i],
          mx = (x - g.dx - G.x0) / G.k,
          my = (G.y0 - y + g.dy) / G.k;
        s.d = clamp(Math.hypot(mx, my), 0.5, 16);
        s.a = (Math.atan2(mx, my) * 180) / Math.PI;
        say(seatName(s) + ": " + metres(s.d) + " away, " + dirText(s.a));
      } else if (g.what === "you") {
        S.you.x = clamp((x - g.dx - G.x0) / G.k, -10, 10);
        S.you.y = clamp((G.y0 - y + g.dy) / G.k, -10, 10);
        if (Math.hypot(S.you.x, S.you.y) < 0.35) S.you.x = S.you.y = 0;
        say("you: " + youText());
      } else if (g.what === "turn") {
        let a = (Math.atan2(x - g.ux, g.uy - y) * 180) / Math.PI;
        if (Math.abs(a) < 4) a = 0;
        S.you.turn = a;
        say("you look " + dirText(a));
      } else {
        const h = clamp((G.hy - (g.y0 + y - g.y)) / G.hk, -6, 6),
          v = Math.abs(h) < 0.2 ? 0 : +h.toFixed(2);
        if (g.what === "up") S.seats[g.i].h = v;
        else S.you.z = v;
        say((g.what === "up" ? seatName(S.seats[g.i]) : "you") + ": " + upText(v));
      }
      sync();
      if (S.page === "place") plUI();
      wake();
    });
    c.addEventListener("dblclick", (e) => {
      const u = under(e);
      if (u && (u.what === "you" || u.what === "turn" || u.what === "you up")) {
        S.you = { x: 0, y: 0, z: 0, turn: 0 };
        sync();
        if (S.page === "place") plUI();
        wake();
      } else if (u?.what === "up") {
        S.seats[u.i].h = 0;
        sync();
        wake();
      }
    });
    const u = () => {
      g = null;
      view.held = false;
      wake();
    };
    c.addEventListener("pointerup", u);
    c.addEventListener("pointercancel", u);
  }
  const LET = "asdfghjkl;";
  document.addEventListener("keydown", (e) => {
    if (e.target.matches?.("input") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " ") {
      e.preventDefault();
      if (e.repeat) return;
      if (Host.on && !Host.info.alone)
        Host.send({ space: 1 }); // in live the space bar belongs to live
      else toggle();
      return;
    }
    if (e.key === "Escape") {
      $("elist").hidden = true;
      return;
    }
    if (e.repeat) return;
    const n = +e.key;
    if (n >= 1 && n <= S.seats.length && !benchKeys()) {
      pickSeat(n - 1);
      return;
    }
    const k = LET.indexOf(e.key.toLowerCase());
    const on = benchKeys() ? -1 : S.sel;
    if (k >= 0 && k < (on < 0 ? benchStrokes() : strokes(on)).length) down("k" + k, on, k, e.shiftKey ? 0.98 : 0.66);
  });
  document.addEventListener("keyup", (e) => {
    const k = LET.indexOf(e.key.toLowerCase());
    if (k >= 0) up("k" + k);
  });
  addEventListener("blur", () => {
    for (const id of [...held.keys()]) up(id);
  });
  ["single", "flam", "drag", "ruff", "roll", "endless roll"].forEach((n, i) => {
    if (i) $("orn").append(el("i", "", "/"));
    const b = el("button", i === 0 ? "on" : "", n);
    b.onclick = () => {
      S.orn = i;
      tell({ way: i });
      [...$("orn").querySelectorAll("button")].forEach((x) => x.classList.toggle("on", x === b));
      say(
        [
          "one stroke",
          "a soft stroke just before the main one",
          "two soft strokes before it",
          "three strokes that lead into it",
          "hold a key. they roll until you let go, and lower on the key is louder",
          "press a key and they roll on. press it again and they stop. long rolls on the life page give it a shape",
        ][i],
      );
    };
    $("orn").append(b);
  });
  slash(
    $("klay"),
    [
      [
        "an octave each",
        "octaves",
        "every drum has an octave of its own and keeps it when others come and go. c is always its low stroke, d its high one, e the sharp one, f the small one. a clip still fits when you change the ensemble",
      ],
      ["side by side", "row", "one key for every stroke, one drum after another without gaps. good for pads"],
    ],
    () => S.keys,
    (v) => {
      S.keys = v;
      drawKeys();
      rebuild();
    },
  );
  $("play").onclick = () => toggle();
  $("stop").onclick = () => {
    toggle(false);
    rolling.clear();
    tell({ hush: 1 });
  };
  barsUp.push(
    hbar(
      $("vol").parentNode,
      "volume",
      "--c2",
      () => S.vol,
      (x) => {
        S.vol = x;
        sync();
      },
      () => pc(S.vol),
      "how loud everything is",
      0.8,
    ),
  );
  $("vol").remove();
  const step = (d) => {
    const L = every(),
      i = L.findIndex((e) => e[0] === S.name.replace(/ \*$/, ""));
    load(L[(i + d + L.length) % L.length]);
  };
  $("eprev").onclick = () => step(-1);
  $("enext").onclick = () => step(1);
  $("ename").onclick = (e) => {
    const b = $("elist");
    if (!b.hidden) {
      b.hidden = true;
      return;
    }
    b.replaceChildren();
    let g = null;
    const fv = FAV.e.map((n) => every().find((q) => q[0] === n)).filter(Boolean);
    for (const q of [...fv.map((q) => Object.assign([...q], { fav: true, q })), ...every()]) {
      const h = q.fav ? "favourites" : own.includes(q) ? "yours" : q[1] || (g === "favourites" ? "the cultures of syntkiestra" : g);
      if (h !== g) {
        b.append(el("h3", "", h));
        g = h;
      }
      const x = el("button", q[0] === strip(S.name) ? "on" : "", q[0]);
      x.onclick = () => {
        hushTaste();
        load(q.q || q);
        b.hidden = true;
      };
      star(x, "e", q[0]);
      taste(x, () => tasteEnsemble(q.q || q));
      b.append(x);
      if (own.includes(q)) {
        const z = el("i", "", "\u00d7");
        z.title = "throw it away";
        z.onclick = (e) => {
          e.stopPropagation();
          own.splice(own.indexOf(q), 1);
          Host.keep("own", own);
          x.remove();
          say(q[0] + " is gone from the list");
        };
        x.append(z);
      }
    }
    const r = R($("ename"));
    b.hidden = false;
    b.style.left = clamp(r.left, 8, Math.max(8, innerWidth / Z.k - b.offsetWidth - 8)) + "px";
    b.style.top = r.bottom + scrollY / Z.k + 4 + "px";
  };
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#elist,#ename")) $("elist").hidden = true;
  });
  /* keep it under a name */
  let asked = null;
  function askName(from, was, then) {
    const b = $("nbox"),
      r = R(from);
    if (!b.hidden && asked?.from === from) {
      b.hidden = true;
      return;
    }
    asked = { from, then };
    $("nin").value = was;
    b.hidden = false;
    b.style.left = clamp(r.left, 8, Math.max(8, innerWidth / Z.k - b.offsetWidth - 8)) + "px";
    b.style.top = Math.min(r.bottom + 4, innerHeight / Z.k - 60) + scrollY / Z.k + "px";
    $("nin").focus();
    $("nin").select();
  }
  const named1 = () => {
    const nm = $("nin").value.trim().toLowerCase().slice(0, 32);
    if (!nm) return;
    $("nbox").hidden = true;
    asked?.then(nm);
  };
  $("save").onclick = () => {
    let n = 1;
    while (own.some((o) => o[0] === "mine " + n)) n++;
    const now = strip(S.name);
    askName($("save"), own.some((o) => o[0] === now) ? now : "mine " + n, keepAs);
  };
  const keepAs = (nm) => {
    if (ENS.some((e) => e[0] === nm)) nm += " 2";
    S.name = nm;
    const e = [
        nm,
        "yours",
        S.seats.map((s) => [s.id, s.n, s.a / 65.9, s.d, { a: s.a, h: s.h, o: s.o }]),
        null,
        { ...JSON.parse(snap()), base: null },
      ],
      i = own.findIndex((o) => o[0] === nm);
    if (i >= 0) own[i] = e;
    else own.push(e);
    const kept = Host.keep("own", own);
    say(
      kept
        ? "kept as " + nm + " with all its settings, " + (Host.on ? "for every project" : "in this browser")
        : "kept as " + nm + " until you close the page",
    );
    $("ename").textContent = nm;
    setBase();
    touched();
  };
  $("nok").onclick = named1;
  $("nin").onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") named1();
    if (e.key === "Escape") $("nbox").hidden = true;
  };
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#nbox") && !asked?.from.contains(e.target)) $("nbox").hidden = true;
  });
  $("rand").onclick = () => {
    const ids = Object.keys(D),
      pick = () => ids[(Math.random() * ids.length) | 0],
      n = 3 + ((Math.random() * 3) | 0),
      got = new Set();
    while (got.size < n) got.add(pick());
    const L = [...got],
      e = [
        "random mix",
        "",
        L.map((id, i) => [
          id,
          D[id].b[0].kind && id !== "hands" ? 1 : 1 + ((Math.random() * 4) | 0),
          ((i / (n - 1)) * 2 - 1) * 0.7,
          4 + Math.random() * 4.5,
          { vol: 2 },
        ]),
      ];
    if (Math.random() < 0.4) e[2][(Math.random() * n) | 0][4].stroke = pick();
    const f = (e[3] = {}),
      r = (a, b) => +(a + Math.random() * (b - a)).toFixed(2),
      may = (p) => Math.random() < p;
    if (may(0.4)) {
      f.char = r(0.55, 0.85);
      f.layer = 1 + ((Math.random() * 4) | 0);
      f.kind = (Math.random() * 4) | 0;
      f.hand = r(0.05, 0.35);
    }
    for (const k of ["silk", "wool", "poly"]) if (may(0.28)) f[k] = r(-0.8, 0.8);
    if (may(0.25)) f.ring = r(-0.5, 0.6);
    if (may(0.15)) f.drive = r(0.1, 0.45);
    if (may(0.1)) f.skip = r(0.15, 0.4);
    if (may(0.1)) f.back = r(0.1, 0.3);
    if (may(0.15)) f.spring = r(0.2, 0.5);
    f.tex = (Math.random() * 4) | 0;
    f.pace = r(3, 10);
    f.together = r(0.2, 0.9);
    if (may(0.4)) {
      const k = [1, 2, 3, 6, 7][(Math.random() * 5) | 0];
      e[5] = {
        mods: [newMod(k)],
        links: [{ m: 0, d: [1, 2, 4, 9, 10, 11, 12][(Math.random() * 7) | 0], s: -1, a: r(0.25, 0.7) * (may(0.5) ? 1 : -1) }],
      };
      if (k === 1) e[5].mods[0].v[1] = [2, 4, 8, 16][(Math.random() * 4) | 0];
    }
    load(e);
    say("on stage: " + L.map((i) => D[i].n).join(", "));
  };
  /* midi, where the browser lets the page have it */
  if (
    !Host.on &&
    navigator.requestMIDIAccess &&
    (document.featurePolicy?.allowsFeature ? document.featurePolicy.allowsFeature("midi") : window.top === window)
  ) {
    const b = $("midi");
    b.hidden = false;
    b.onclick = async () => {
      start();
      try {
        const a = await navigator.requestMIDIAccess();
        const hook = () => {
          let n = 0;
          for (const i of a.inputs.values()) {
            n++;
            i.onmidimessage = (m) => {
              if (m.data[0] < 0xf0) tell({ midi: [m.data[0], m.data[1] || 0, m.data[2] || 0] });
            };
          }
          b.classList.toggle("on", n > 0);
          say(
            n
              ? "midi is on: " +
                  n +
                  " input" +
                  (n > 1 ? "s" : "") +
                  ". the first drum starts at c1, note 36. on a seaboard, glide bends the skin and slide moves along it"
              : "no midi keyboard found",
          );
        };
        hook();
        a.onstatechange = hook;
      } catch (e) {
        say("this browser did not allow midi");
      }
    };
  }
  let lastTouch = 0;
  /* ---------- a pattern of your own ---------- */
  const clone = (x) => JSON.parse(JSON.stringify(x)),
    strip = (n) => n.replace(/ \*$/, ""),
    dirty = () => {
      S.name = strip(S.name) + " *";
      $("ename").textContent = S.name;
    };
  /* a lane belongs to a drum by its number and to a stroke by what kind it is. with other drums on the stage it finds its nearest relatives */
  const madeOf = (i) => S.seats[i].stroke || S.seats[i].id,
    newLane = (i, k, n) => ({ s: S.seats[i].o, k, r: strokes(i)[k].role, of: madeOf(i), n, st: Array(n).fill(null) }),
    laneAt = (l) => {
      const i = seatAt(l.s);
      if (i >= 0) return i;
      const by = [...S.seats.keys()].sort((a, b) => S.seats[a].o - S.seats[b].o);
      return by[l.s % by.length];
    },
    laneStroke = (l, i) => (!l.of || l.of === madeOf(i) ? Math.min(l.k, strokes(i).length - 1) : roleOf(i, l.r, ...(alt[l.r] || [])));
  function ownPattern() {
    const o = S.own,
      per = o.per,
      at = (x) => x / per;
    return {
      bpm: S.bpm,
      lanes: o.lanes.map((l) => {
        const i = laneAt(l),
          k = laneStroke(l, i);
        return {
          len: l.n / per,
          step: 1 / per,
          grid: per % 2 === 0 ? 2 / per : 0,
          hits: l.st
            .slice(0, l.n)
            .flatMap((q, j) => {
              if (!q) return [];
              let t = at(j + (q[3] || 0));
              if (t < 0) t += l.n / per;
              return [[t, i, k, q[0], q[2] || 0, q[1], 0]];
            })
            .sort((a, b) => a[0] - b[0]),
        };
      }),
    };
  }
  function toOwn() {
    const w = find(S.rh),
      q = parts(w),
      per = PER[w[4]],
      p = pattern();
    const L = new Map();
    for (const h of p.lanes[0].hits) {
      if (h[5] < 1) continue;
      const id = h[1] + "." + h[2],
        i = Math.round(h[0] * per) % q.len;
      if (!L.has(id)) L.set(id, newLane(h[1], h[2], q.len));
      L.get(id).st[i] = [+Math.min(1, h[3]).toFixed(2), 1, h[4], +(h[0] * per - Math.round(h[0] * per)).toFixed(3)];
    }
    S.own = { name: "after " + S.rh, per, lanes: [...L.values()].slice(0, 16) };
    lane = 0;
    ownUI();
    replay();
    touched();
  }
  let lane = 0,
    layer = 0,
    edB = null;
  const blank = () => ({ name: "my own", per: 4, lanes: S.seats.slice(0, 6).map((_, i) => newLane(i, 0, 16)) });
  const LX = 112;
  const edGeo = () => {
    const r = R($("ed")),
      n = Math.max(1, S.own.lanes.length),
      lh = Math.min(28, (r.height - 4) / n),
      mx = Math.max(4, ...S.own.lanes.map((l) => l.n));
    return { W: r.width, H: r.height, n, lh, mx, cw: (r.width - LX - 4) / mx };
  };
  function drawEd() {
    const f = fit($("ed"));
    if (!f || !S.own) return;
    const { g } = f,
      { W, lh, mx, cw } = edGeo(),
      o = S.own;
    o.lanes.forEach((l, j) => {
      const y = 2 + j * lh,
        si = laneAt(l),
        c = col(si),
        on = j === lane;
      if (on) {
        g.fillStyle = "#33373a";
        g.fillRect(0, y, W, lh - 1);
      }
      g.fillStyle = c;
      g.fillRect(0, y + lh / 2 - 4, 7, 7);
      g.fillStyle = on ? "#eeeeec" : "#9a9ea1";
      let nm = strokes(si)[laneStroke(l, si)].n.toLowerCase();
      while (nm.length > 3 && g.measureText(nm).width > LX - 24) nm = nm.slice(0, -1);
      g.fillText(nm, 13, y + lh / 2 + 4);
      const now = S.playing && beat >= 0 ? Math.floor((((beat * o.per) % l.n) + l.n) % l.n) : -1;
      for (let i = 0; i < l.n; i++) {
        const x = LX + i * cw,
          q = l.st[i];
        g.fillStyle = i === now ? "#5a5f63" : i % o.per === 0 ? "#45494c" : "#393d40";
        g.fillRect(x, y + 1, Math.max(1, cw - 2), lh - 3);
        if (q) {
          const v = layer === 1 ? q[1] : q[0],
            h = Math.max(3, (lh - 5) * Math.min(1, v));
          g.globalAlpha = layer === 1 ? 1 : 0.45 + 0.55 * q[1];
          g.fillStyle = i === now ? "#eeeeec" : c;
          const s = (q[3] || 0) * cw;
          g.fillRect(x + 1 + s, y + lh - 3 - h, Math.max(1, cw - 4), h);
          g.globalAlpha = 1;
          if (q[2]) {
            g.fillStyle = "#eeeeec";
            for (let k = 0; k < q[2]; k++) g.fillRect(x + 2 + k * 4, y + 3, 2.5, 2.5);
          }
        }
      }
    });
  }
  {
    const c = $("ed");
    let d = null;
    const at = (e) => {
      const r = R(c),
        G = edGeo(),
        j = Math.floor((PY(e) - r.top - 2) / G.lh),
        i = Math.floor((PX(e) - r.left - LX) / G.cw);
      return { j, i, G };
    };
    c.addEventListener("pointerdown", (e) => {
      const { j, i } = at(e),
        l = S.own?.lanes[j];
      if (!l) return;
      lane = j;
      edUI();
      if (i < 0) {
        const si = laneAt(l);
        pickSeat(si);
        strike(si, laneStroke(l, si), 0.75);
        return;
      }
      if (i >= l.n) return;
      c.setPointerCapture(e.pointerId);
      const was = l.st[i];
      d = { j, i, y: PY(e), was: was && was.slice(), moved: false, paint: !was, seen: new Set([i]) };
      if (!was) {
        l.st[i] = [0.75, 1, 0, 0];
        const si = laneAt(l);
        if (!S.playing) strike(si, laneStroke(l, si), 0.75);
      } else if (layer === 2) {
        was[2] = ((was[2] || 0) + 1) % 4;
        d.moved = true;
      }
      replay();
    });
    c.addEventListener("pointermove", (e) => {
      if (!d) return;
      const l = S.own.lanes[d.j],
        { i } = at(e);
      if (i !== d.i && i >= 0 && i < l.n && d.paint && Math.abs(PY(e) - d.y) < 14) {
        if (!d.seen.has(i)) {
          d.seen.add(i);
          if (!l.st[i]) l.st[i] = [0.75, 1, 0, 0];
          replay();
        }
        return;
      }
      if (d.seen.size > 1) return;
      const dy = d.y - PY(e);
      if (Math.abs(dy) < 4 && !d.moved) return;
      d.moved = true;
      const q = l.st[d.i];
      if (!q || layer === 2) return;
      const k = layer === 1 ? 1 : 0,
        v0 = d.was ? d.was[k] : k ? 1 : 0.75;
      q[k] = +clamp(v0 + dy / 90, 0.05, 1).toFixed(2);
      say((k ? "how likely: " : "how hard: ") + pc(q[k]));
      replay();
    });
    const up = () => {
      if (d && !d.moved && d.was) {
        S.own.lanes[d.j].st[d.i] = null;
        replay();
      }
      d = null;
      touched();
    };
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
  }
  function slash(box, list, get, set, help) {
    const w = el("span", "slash");
    if (help) w.dataset.i = help;
    list.forEach(([n, v, h], i) => {
      if (i) w.append(el("i", "", "/"));
      const b = el("button", "", n);
      if (h) b.dataset.i = h;
      b.onclick = () => {
        set(v);
        up();
        touched();
      };
      b.v = v;
      w.append(b);
    });
    const up = () => {
      for (const b of w.querySelectorAll("button")) b.classList.toggle("on", b.v === get());
    };
    box.append(w);
    up();
    return up;
  }
  function edUI() {
    edB?.();
    drawEd();
  }
  {
    const c = $("edctl"),
      ups = [];
    ups.push(
      slash(
        c,
        [
          ["how hard", 0],
          ["how likely", 1],
          ["before it", 2],
        ],
        () => layer,
        (v) => {
          layer = v;
          drawEd();
        },
        "what a drag up or down changes. before it: click a stroke for a flam, a drag or a ruff",
      ),
    );
    ups.push(
      slash(
        c,
        [
          ["2", 2],
          ["3", 3],
          ["4", 4],
          ["6", 6],
        ],
        () => S.own?.per,
        (v) => {
          S.own.per = v;
          replay();
        },
        "steps in one beat",
      ),
    );
    ups.push(
      hbar(
        c,
        "steps",
        "--c8",
        () => ((S.own?.lanes[lane]?.n || 16) - 1) / 47,
        (x) => {
          const l = S.own?.lanes[lane];
          if (!l) return;
          l.n = Math.round(1 + x * 47);
          while (l.st.length < l.n) l.st.push(null);
          replay();
        },
        () => S.own?.lanes[lane]?.n || "",
        "how long the chosen lane is. lanes of different lengths shift against each other",
      ),
    );
    const B = (n, h, f) => {
      const b = el("button", "chip", n);
      b.dataset.i = h;
      b.onclick = f;
      c.append(b);
      return b;
    };
    B("add lane", "a new lane for the chosen drum", () => {
      if (S.own.lanes.length >= 16) return;
      const i = S.sel,
        used = S.own.lanes.filter((l) => laneAt(l) === i).map((l) => laneStroke(l, i)),
        k = strokes(i).findIndex((_, q) => !used.includes(q)),
        n = S.own.lanes[lane]?.n || 16;
      S.own.lanes.push(newLane(i, Math.max(0, k), n));
      lane = S.own.lanes.length - 1;
      edUI();
      touched();
    });
    B("remove lane", "take the chosen lane out", () => {
      if (S.own.lanes.length < 2) return;
      S.own.lanes.splice(lane, 1);
      lane = Math.max(0, lane - 1);
      edUI();
      replay();
      touched();
    });
    B("clear", "empty all lanes", () => {
      for (const l of S.own.lanes) l.st.fill(null);
      edUI();
      replay();
      touched();
    });
    const rec = B("play it in", "while the rhythm plays, everything you play by hand is written into it, with your timing", () => {
      S.rec = !S.rec;
      rec.classList.toggle("on", S.rec);
      if (S.rec && !S.playing) toggle(true);
    });
    edB = () => {
      ups.forEach((f) => f());
    };
  }
  function ownUI() {
    const o = !!S.own;
    $("steps").hidden = o;
    $("rstory").hidden = o;
    $("ed").hidden = !o;
    $("edctl").hidden = !o;
    if (o) {
      $("rname").textContent = S.own.name;
      $("rmeta").textContent = "yours";
      for (const b of $("rlist").querySelectorAll("button[data-n]")) b.classList.remove("on");
    }
    $("toown").textContent = o ? "leave it" : "change it";
    $("blank").hidden = o;
    $("rkeep").hidden = !o;
    for (const x of document.querySelectorAll(".wonly")) x.hidden = o;
    edUI();
    if (!o) drawSteps();
  }
  {
    const c = $("rctl"),
      b = el("button", "chip", "change it");
    b.id = "toown";
    b.dataset.i = "turn this rhythm into a pattern of your own, with a lane for every stroke";
    b.onclick = () => {
      if (S.own) {
        leaveOwn();
        rhythm(S.rh, true);
        ownUI();
        fitsUI();
        touched();
      } else {
        toOwn();
        fitsUI();
      }
    };
    const e = el("button", "chip", "empty one");
    e.id = "blank";
    e.dataset.i = "start a pattern of your own from nothing";
    e.onclick = () => {
      leaveOwn();
      S.own = blank();
      lane = 0;
      ownUI();
      fitsUI();
      replay();
      touched();
    };
    const k = el("button", "chip", "keep");
    k.id = "rkeep";
    k.style.color = "var(--c1)";
    k.dataset.i = "keep this rhythm under a name of yours. it stays in the list, for every ensemble and every project";
    k.onclick = () =>
      askName(
        k,
        RYS.some((q) => q.name === S.own.name) ? S.own.name : S.own.name.startsWith("after ") || S.own.name === "my own" ? "" : S.own.name,
        (n) => {
          S.own.name = n;
          const q = { name: n, per: S.own.per, lanes: clone(S.own.lanes), bpm: Math.round(S.bpm * 10) / 10, swing: S.swing },
            i = RYS.findIndex((x) => x.name === n);
          if (i >= 0) RYS[i] = q;
          else RYS.push(q);
          if (S.shelf && sameLanes(S.shelf, q)) S.shelf = null;
          const ok = Host.keep("rhythms", RYS);
          ownUI();
          fitsUI();
          touched();
          say(ok ? "kept as " + n + (Host.on ? ", for every project" : ", in this browser") : "kept as " + n + " until you close the page");
        },
      );
    c.append(b, e, k);
  }
  let beatAt = 0;
  function wrote(o, k, v, when) {
    const i = seatAt(o);
    if (!S.rec || !S.playing || !S.own || when < 0 || i < 0 || !strokes(i)[k]) return;
    let l = S.own.lanes.find((l) => laneAt(l) === i && laneStroke(l, i) === k);
    if (!l) {
      if (S.own.lanes.length >= 16) return;
      l = newLane(i, k, S.own.lanes[0]?.n || 16);
      S.own.lanes.push(l);
    }
    const x = (when * S.own.per) % l.n,
      j = Math.round(x);
    l.st[j % l.n] = [+v.toFixed(2), 1, S.orn < 4 ? S.orn : 0, +clamp(x - j, -0.5, 0.5).toFixed(3)];
    rebuild();
    edUI();
    touched();
  }

  /* ---------- tuning ---------- */
  const NOTE = ["c", "c♯", "d", "e♭", "e", "f", "f♯", "g", "a♭", "a", "b♭", "b"],
    noteOf = (hz) => {
      const m = 69 + 12 * Math.log2(hz / 440),
        r = Math.round(m),
        c = Math.round((m - r) * 100);
      return NOTE[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1) + (Math.abs(c) > 3 ? " " + (c > 0 ? "+" : "−") + Math.abs(c) : "");
    };
  {
    const box = $("tutile"),
      t = el("div", "tile"),
      lb = el("div", "lb");
    lb.append(el("span", "dot"), "in tune");
    const bar = el("div", "bar"),
      i = el("i"),
      v = el("div", "v");
    bar.style.height = "170px";
    bar.append(i);
    t.style.setProperty("--c", "var(--c4)");
    t.append(lb, bar, v, el("div", "k", "drums to song"));
    t.tabIndex = 0;
    t.setAttribute("role", "slider");
    t.setAttribute("aria-label", "in tune");
    t.dataset.i = "how far every drum that has a note is pulled to the nearest note of the scale. at zero they stay as they are";
    const set = (x) => {
      S.tun.on = x < 0.02 ? 0 : x;
      sync();
      tuUI();
      rebuild();
    };
    t.addEventListener("pointerdown", (e) => drag(e, () => S.tun.on, set));
    t.addEventListener("dblclick", () => set(0));
    ctl(t, { name: "in tune", get: () => S.tun.on, set, text: () => pc(S.tun.on), home: () => set(0) });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        set(clamp(S.tun.on + d, 0, 1));
      }
    });
    box.append(t);
    NOTE.forEach((n, k) => {
      const b = el("button", "", n);
      b.dataset.i = "the first note of the scale";
      b.onclick = () => {
        S.tun.root = k;
        if (!S.tun.on) S.tun.on = 1;
        tuUI();
        rebuild();
      };
      $("roots").append(b);
    });
    const scUI = () => {
      const b = $("scales");
      b.replaceChildren();
      let g = "";
      SCALES.forEach((c, k) => {
        if (c[2] !== g) {
          g = c[2];
          b.append(el("h3", "", g));
        }
        const x = el("button", "", c[0]);
        x.append(el("small", "", c[1].length + (c[1].length === 1 ? " note" : " notes")));
        x.v = k;
        x.onclick = () => {
          S.tun.scale = k;
          if (!S.tun.on) S.tun.on = 1;
          tuUI();
          rebuild();
        };
        b.append(x);
      });
    };
    scUI();
    const by = el("button", "chip", "play notes");
    by.dataset.i = "the keyboard plays the chosen drum as notes. with several players, each takes the next note on a drum of their own";
    by.onclick = () => {
      S.tun.byNote = !S.tun.byNote;
      tuUI();
      drawKeys();
      touched();
    };
    const sc = el("label", "chip", "scala file");
    sc.dataset.i = "read a scale from a .scl file";
    const f = el("input");
    f.type = "file";
    f.accept = ".scl,text/plain";
    f.hidden = true;
    sc.append(f);
    f.onchange = async () => {
      const x = f.files[0];
      f.value = "";
      if (!x) return;
      const c = readScala(await x.text());
      if (!c) {
        say("that is not a scala file");
        return;
      }
      SCALES = SCALES.filter((q) => q[2] !== "from a file");
      SCALES.push([c.name || x.name.replace(/\.scl$/i, ""), c.steps, "from a file"]);
      S.tun.scala = SCALES.at(-1);
      S.tun.scale = SCALES.length - 1;
      if (!S.tun.on) S.tun.on = 1;
      scUI();
      tuUI();
      rebuild();
      touched();
    };
    $("tuctl").append(by, sc);
    window.__scUI = scUI;
    const tuUI = () => {
      i.style.height = S.tun.on * 100 + "%";
      v.textContent = S.tun.on ? pc(S.tun.on) : "as they are";
      t.setAttribute("aria-valuetext", v.textContent);
      [...$("roots").children].forEach((b, k) => b.classList.toggle("on", S.tun.on > 0 && k === S.tun.root));
      for (const b of $("scales").querySelectorAll("button")) b.classList.toggle("on", S.tun.on > 0 && b.v === S.tun.scale);
      by.classList.toggle("on", S.tun.byNote);
      const L = $("lands");
      L.replaceChildren();
      S.seats.forEach((s, k) => {
        const r = el("button", "st" + (k === S.sel ? " on" : ""));
        r.style.setProperty("--c", COL[s.o]);
        const o = [];
        skinOf(s).b.forEach((_, b) => {
          if (!sung(s, b)) return;
          const h = lowOf(s, b);
          o.push(noteOf(h * (S.tun.on ? (land(h) / h) ** S.tun.on : 1)));
        });
        r.append(el("span", "sq"), seatName(s), el("small", "", o.length ? o.join(", ") : "no note of its own"));
        r.onclick = () => {
          pickSeat(k);
          strike(k, 0, 0.75);
        };
        L.append(r);
      });
    };
    PAGEUI.tuning = tuUI;
    extraUI.push(tuUI);
  }
  function readScala(t) {
    const L = t.split(/\r?\n/).filter((l) => !l.startsWith("!"));
    if (L.length < 3) return null;
    const n = parseInt(L[1]);
    if (!(n > 0 && n <= 128)) return null;
    const c = [0];
    for (const l of L.slice(2, 2 + n)) {
      const q = l.trim().split(/\s+/)[0];
      if (!q) return null;
      let v;
      if (q.includes(".")) v = parseFloat(q);
      else if (q.includes("/")) {
        const [a, b] = q.split("/").map(Number);
        v = 1200 * Math.log2(a / b);
      } else v = 1200 * Math.log2(+q);
      if (!isFinite(v)) return null;
      c.push(v);
    }
    if (Math.abs(c.at(-1) - 1200) > 1) return null;
    c.pop();
    return { name: L[0].trim().toLowerCase().slice(0, 40), steps: c.sort((a, b) => a - b) };
  }

  /* ---------- motion ---------- */
  const BEATS = [0.125, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32],
    bt = (x) => (x < 1 ? { 0.125: "1/32", 0.25: "1/16", 0.5: "1/8", 0.75: "dotted 1/8" }[x] || x : x === 1 ? "1 beat" : x + " beats"),
    lg = (a, b) => [(v) => Math.log(v / a) / Math.log(b / a), (x) => a * (b / a) ** x],
    inB = [(v) => Math.max(0, BEATS.indexOf(v)) / (BEATS.length - 1), (x) => BEATS[Math.round(x * (BEATS.length - 1))]],
    sec = (v) => (v < 1 ? Math.round(v * 1000) + " ms" : v.toFixed(1) + " s");
  const KIND = [
    null,
    ["wave", "goes round and round, with the song or over again from every stroke", [0, 2, 0], [["one turn", 1, ...inB, bt]]],
    ["drift", "wanders by itself and never repeats", [2], [["pace", 0, ...lg(0.05, 20), sec]]],
    [
      "steps",
      "a row of heights, drawn by you",
      [8, 0.5],
      [
        ["how many", 0, (v) => (v - 1) / 15, (x) => Math.round(1 + x * 15), (v) => v],
        ["each", 1, ...inB, bt],
      ],
    ],
    [
      "follow",
      "goes where another drum goes: louder there is more here",
      [0, 0.2],
      [
        [
          "drum",
          0,
          (v) => Math.max(0, seatAt(v)) / Math.max(1, S.seats.length - 1),
          (x) => S.seats[Math.round(x * (S.seats.length - 1))].o,
          (v) => (seatAt(v) < 0 ? "none" : seatName(S.seats[seatAt(v)])),
        ],
        ["fade", 1, ...lg(0.01, 3), sec],
      ],
    ],
    ["touch", "how hard the last stroke was", [], []],
    ["dice", "something new for every stroke", [], []],
    ["fall", "jumps up at every stroke and falls again", [0.3], [["time", 0, ...lg(0.02, 6), sec]]],
    ["rise", "climbs over some beats, then starts again", [16], [["over", 0, ...inB, bt]]],
    ["pressure", "how hard you press the key", [], []],
    ["wheel", "the mod wheel. it still sets how hard the rhythm is played", [], []],
  ];
  let msel = 0;
  const newMod = (k) => ({ k, v: KIND[k][2].slice(), pt: k === 3 ? [1, -0.4, 0.3, -1, 0.7, 0, -0.6, 0.4, 1, -0.4, 0.3, -1, 0.7, 0, -0.6, 0.4] : [] });
  const mTell = () => rebuild();
  function linkTo(m, d, s) {
    const k = S.links.findIndex((l) => l.m === m && l.d === d && l.s === s);
    if (k >= 0) {
      S.links.splice(k, 1);
    } else {
      if (!S.mods[m]) {
        S.mods[m] = newMod(1);
      }
      S.links.push({ m, d, s, a: 0.5 });
      say(KIND[S.mods[m].k][0] + " moves " + DEST[d][0] + " of " + (s < 0 ? "every drum" : seatName(S.seats[seatAt(s)])));
    }
    mTell();
    moUI();
    touched();
  }
  let mscope = "all";
  function moUI() {
    const L = $("mlist");
    L.replaceChildren();
    for (let i = 0; i < 8; i++) {
      const m = S.mods[i],
        b = el("button", "ms" + (i === msel ? " on" : ""));
      b.append(el("small", "", i + 1), el("span", "", m ? KIND[m.k][0] : "empty"), el("i"));
      b.dataset.i = m ? KIND[m.k][1] + ". drag it onto any control" : "an empty place. choose what it should be";
      b.onpointerdown = (e) => grab(e, i);
      b.onclick = () => {
        msel = i;
        moUI();
      };
      b.onkeydown = (e) => {
        if (e.key === "Enter") {
          msel = i;
          moUI();
        }
      };
      L.append(b);
    }
    const m = S.mods[msel],
      K = $("mkind");
    K.replaceChildren();
    [["nothing", 0], ...KIND.slice(1).map((k, i) => [k[0], i + 1, k[1]])].forEach(([n, k, h], i) => {
      if (i) K.append(el("i", "", "/"));
      const b = el("button", (m?.k || 0) === k ? "on" : "", n);
      b.dataset.i = h || "take it out";
      b.onclick = () => {
        if (k) S.mods[msel] = newMod(k);
        else {
          S.mods[msel] = null;
          S.links = S.links.filter((l) => l.m !== msel);
        }
        mTell();
        moUI();
        touched();
      };
      K.append(b);
    });
    const C = $("mctl");
    C.replaceChildren();
    if (m) {
      if (m.k === 1) {
        slash(
          C,
          [
            ["round", 0],
            ["pointed", 1],
            ["rising", 2],
            ["falling", 3],
            ["on and off", 4],
          ],
          () => m.v[0],
          (v) => {
            m.v[0] = v;
            mTell();
            drawShape();
          },
        );
        slash(
          C,
          [
            ["with the song", 0],
            ["from every stroke", 1],
          ],
          () => m.v[2],
          (v) => {
            m.v[2] = v;
            mTell();
          },
        );
      }
      for (const [n, j, a, b, f] of KIND[m.k][3])
        hbar(
          C,
          n,
          "--c5",
          () => a(m.v[j]),
          (x) => {
            m.v[j] = b(x);
            mTell();
            drawShape();
          },
          () => f(m.v[j]),
          n,
        );
    }
    const U = $("mlinks");
    U.replaceChildren();
    const mineL = S.links.filter((l) => l.m === msel);
    if (!m) U.append(el("p", "hd", "eight things that move by themselves or by your hand. choose what this one is"));
    else if (!mineL.length)
      U.append(el("p", "hd", "it moves nothing yet. pick something on the right, or drag it from the list onto any control, on any page"));
    for (const l of mineL) {
      const r = el("div", "lk");
      r.append(el("span", "", DEST[l.d][0] + (l.s < 0 ? ", every drum" : ", " + (seatAt(l.s) >= 0 ? seatName(S.seats[seatAt(l.s)]) : "gone"))));
      hbar(
        r,
        "",
        "--c5",
        () => (l.a + 1) / 2,
        (x) => {
          l.a = Math.abs(x - 0.5) < 0.02 ? 0 : +(x * 2 - 1).toFixed(3);
          mTell();
        },
        () => (l.a > 0 ? "+" : "") + Math.round(l.a * 100) + "%",
        "how far it moves it. to the left it goes the other way",
      );
      const x = el("button", "", "×");
      x.setAttribute("aria-label", "remove");
      x.onclick = () => {
        S.links.splice(S.links.indexOf(l), 1);
        mTell();
        moUI();
        touched();
      };
      r.append(x);
      U.append(r);
    }
    const T = $("mdest");
    T.replaceChildren();
    {
      const h = el("div");
      slash(
        h,
        [
          ["every drum", "all"],
          ["chosen drum", "one"],
        ],
        () => mscope,
        (v) => {
          mscope = v;
          moUI();
        },
        "whose control it moves",
      );
      T.append(h);
      DEST.forEach((d, k) => {
        const s = mscope === "one" && !d[4] ? S.seats[S.sel].o : -1,
          b = el("button", S.links.some((l) => l.m === msel && l.d === k && l.s === s) ? "on" : "", d[0]);
        if (d[4]) b.append(el("small", "", "the stage"));
        b.dataset.i = d[3];
        b.onclick = () => linkTo(msel, k, s);
        T.append(b);
      });
    }
    drawShape();
  }
  function drawShape() {
    const f = fit($("mshape"));
    if (!f) return;
    const { g, w: W, h: H } = f,
      m = S.mods[msel],
      Y = (v) => H / 2 - v * (H / 2 - 5);
    g.fillStyle = "#383c3f";
    g.fillRect(0, H / 2, W, 1);
    if (!m) return;
    g.strokeStyle = "#9f81c1";
    g.fillStyle = "#9f81c1";
    g.lineWidth = 1.6;
    if (m.k === 3) {
      const n = m.v[0],
        w = W / n,
        p = S.playing && beat >= 0 ? Math.floor(beat / m.v[1]) % n : -1;
      for (let i = 0; i < n; i++) {
        const y = Y(m.pt[i]);
        g.fillStyle = i === p ? "#eeeeec" : "#9f81c1";
        g.fillRect(i * w + 1, Math.min(y, H / 2) - (Math.abs(y - H / 2) < 2 ? 1 : 0), w - 3, Math.max(2, Math.abs(y - H / 2)));
      }
      return;
    }
    g.beginPath();
    let r = 1;
    for (let x = 0; x <= W; x += 2) {
      const u = x / W,
        q = (u * 2) % 1;
      let y = 0;
      if (m.k === 1) y = [Math.sin(q * TAU2), q < 0.5 ? 4 * q - 1 : 3 - 4 * q, 2 * q - 1, 1 - 2 * q, q < 0.5 ? 1 : -1][m.v[0]];
      else if (m.k === 2) y = 0.55 * Math.sin(u * 9 + 1) + 0.35 * Math.sin(u * 23) + 0.1 * Math.sin(u * 51);
      else if (m.k === 6) y = Math.sin(Math.floor(u * 12) * 127.1) * 0.9;
      else if (m.k === 7) y = Math.exp(-((u * 4) % 1) * 3);
      else if (m.k === 8) y = (u * 2) % 1;
      else if (m.k === 4) y = Math.exp(-((u * 5) % 1) * 4) * (1 - 0.3 * Math.floor((u * 5) % 3));
      else y = u;
      const Yy = Y(y);
      if (!x) g.moveTo(x, Yy);
      else g.lineTo(x, Yy);
    }
    g.stroke();
  }
  {
    const c = $("mshape");
    const set = (e) => {
      const m = S.mods[msel];
      if (m?.k !== 3) return;
      const r = R(c),
        i = clamp((((PX(e) - r.left) / r.width) * m.v[0]) | 0, 0, m.v[0] - 1);
      m.pt[i] = +clamp(1 - (2 * (PY(e) - r.top - 4)) / (r.height - 8), -1, 1).toFixed(2);
      mTell();
      drawShape();
    };
    c.addEventListener("pointerdown", (e) => {
      c.setPointerCapture(e.pointerId);
      set(e);
      c.onpointermove = set;
    });
    for (const t of ["pointerup", "pointercancel"]) c.addEventListener(t, () => (c.onpointermove = null));
  }
  /* carry a modulator onto a control. pages open while you hold it over their names */
  const D2K = Object.fromEntries([
    ["char", 2],
    ["rattle", 3],
  ]);
  function grab(e, i) {
    msel = i;
    const x0 = e.clientX,
      y0 = e.clientY;
    let g = null,
      over = null,
      tab = 0;
    const id = e.pointerId;
    const mv = (q) => {
      if (q.pointerId !== id) return;
      if (!g) {
        if (Math.hypot(q.clientX - x0, q.clientY - y0) < 7 || !S.mods[i]) return;
        g = el("div", "", KIND[S.mods[i].k][0]);
        g.id = "ghost";
        document.body.append(g);
      }
      q.preventDefault();
      g.style.left = q.clientX + 12 + "px";
      g.style.top = q.clientY + 10 + "px";
      const u = document.elementFromPoint(q.clientX, q.clientY),
        k = u?.closest("[data-k]"),
        p = u?.closest("#tabs [data-p]");
      clearTimeout(tab);
      const gg = u?.closest("#tabs [data-g]");
      if (p && p.dataset.p !== S.page) tab = setTimeout(() => page(p.dataset.p), 350);
      else if (gg) tab = setTimeout(() => gg.click(), 350);
      if (over && over !== k) over.classList.remove("over");
      over = k && DEST.some((d) => d[5] === k.dataset.k) ? k : null;
      over?.classList.add("over");
    };
    const up = (q) => {
      if (q.pointerId !== id) return;
      clearTimeout(tab);
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      if (!g) {
        return;
      }
      g.remove();
      if (over) {
        over.classList.remove("over");
        const d = DEST.findIndex((d) => d[5] === over.dataset.k);
        linkTo(i, d, S.scope === "one" && SCOPED.has(over.dataset.k) && !DEST[d][4] ? S.seats[S.sel].o : -1);
      } else say("let it go over a control to put it there");
    };
    addEventListener("pointermove", mv, { passive: false });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  }
  PAGEUI.motion = moUI;
  extraUI.push(() => {
    S.links = S.links.filter((l) => l.s < 0 || seatAt(l.s) >= 0);
    if (S.page === "motion") moUI();
  });

  /* ---------- morph ---------- */
  function setMorph(x) {
    S.morph.x = x;
    moB();
    for (const k in P) show(k);
    sync();
    wake();
  }
  const moB = () => {
    const b = $("mbar"),
      i = b.querySelector("i");
    i.style.left = 0;
    i.style.width = S.morph.x * 100 + "%";
    b.setAttribute("aria-valuetext", pc(S.morph.x));
    $("mfrom").textContent = strip(S.name);
    $("mto").textContent = S.morph.to || (Object.keys(S.morph.one).length ? "one by one" : "choose where to");
    $("mfrom").classList.toggle("on", S.morph.x < 0.5);
    $("mto").classList.toggle("on", S.morph.x >= 0.5);
  };
  function mpUI() {
    moB();
    const Q = pairs(),
      box = $("mpairs");
    box.replaceChildren();
    S.seats.forEach((s, i) => {
      const q = Q?.[i],
        r = el("button", "st" + (i === S.sel ? " on" : ""));
      r.style.setProperty("--c", COL[s.o]);
      r.append(el("span", "sq"), seatName(s) + (q ? (q.t ? "  →  " + seatName(q.t) : "  →  leaves the stage") : "  stays"));
      if (S.morph.one[s.o]) r.append(el("small", "", "chosen by hand"));
      r.onclick = () => {
        pickSeat(i);
        mpUI();
        strike(i, 0, 0.75);
      };
      box.append(r);
    });
    const T = $("mtargets");
    if (!T.childElementCount || T.dataset.n !== String(own.length + LEARN.length)) {
      T.dataset.n = own.length + LEARN.length;
      T.replaceChildren(el("h3", "", "the whole stage slides to"));
      const no = el("button", "", "nowhere");
      no.v = null;
      no.onclick = () => {
        S.morph.to = null;
        S.morph.one = {};
        S.morph.x = 0;
        setMorph(0);
        rebuild();
        mpUI();
        touched();
      };
      T.append(no);
      for (const e of every()) {
        if (e[4]) continue;
        const b = el("button", "", e[0]);
        b.v = e[0];
        b.onclick = () => {
          S.morph.to = e[0];
          S.morph.one = {};
          rebuild();
          mpUI();
          touched();
          if (!S.morph.x) say("now move the bar");
        };
        T.append(b);
      }
      T.append(el("h3", "", "or only the chosen drum, to"));
      for (const id in D) {
        const b = el("button", "", D[id].n);
        b.d = id;
        b.onclick = () => {
          S.morph.one[S.seats[S.sel].o] = id;
          rebuild();
          mpUI();
          touched();
          if (!S.morph.x) say("now move the bar");
        };
        T.append(b);
      }
    }
    for (const b of T.querySelectorAll("button"))
      b.classList.toggle("on", b.d ? S.morph.one[S.seats[S.sel].o] === b.d : b.v === S.morph.to && (!!b.v || !Object.keys(S.morph.one).length));
  }
  {
    const b = $("mbar");
    b.addEventListener("pointerdown", (e) => {
      b.setPointerCapture(e.pointerId);
      const at = (q) => {
        const r = R(b);
        setMorph(clamp((PX(q) - r.left) / r.width, 0, 1));
      };
      at(e);
      b.onpointermove = at;
    });
    for (const t of ["pointerup", "pointercancel"]) b.addEventListener(t, () => (b.onpointermove = null));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 0.03, ArrowRight: 0.03, ArrowDown: -0.03, ArrowLeft: -0.03 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        setMorph(clamp(S.morph.x + d, 0, 1));
      }
    });
    $("mfrom").onclick = () => setMorph(0);
    $("mto").onclick = () => setMorph(1);
  }
  PAGEUI.morph = mpUI;
  extraUI.push(() => {
    if (S.page === "morph") mpUI();
  });

  /* ---------- place: where everybody is, and how the hall answers ---------- */
  const dirText = (a) => {
      a = ((((a + 180) % 360) + 360) % 360) - 180;
      const r = Math.round(Math.abs(a));
      return r < 3 ? "straight ahead" : r > 176 ? "behind" : r + "\u00b0 " + (a < 0 ? "left" : "right");
    },
    upText = (h) => (Math.abs(h) < 0.05 ? "on the floor" : Math.abs(h).toFixed(1) + " m " + (h > 0 ? "above" : "below")),
    youText = () => {
      const o = [];
      if (Math.abs(S.you.x) > 0.05) o.push(Math.abs(S.you.x).toFixed(1) + " m " + (S.you.x < 0 ? "left" : "right"));
      if (Math.abs(S.you.y) > 0.05) o.push(Math.abs(S.you.y).toFixed(1) + " m " + (S.you.y > 0 ? "closer" : "back"));
      return o.join(", ") || "in the middle";
    };
  let plUI = () => {};
  {
    const ups = [];
    /* an upright bar for any number. mid: it grows from the middle. lg: far away, a metre matters less */
    const vt = (name, color, unit, lo, hi, mid, get, set, text, home, help, eng) => {
      const t = el("div", "tile"),
        lb = el("div", "lb"),
        bar = el("div", "bar"),
        i = el("i"),
        v = el("div", "v"),
        k = el("div", "k", unit);
      lb.append(el("span", "dot"), name);
      bar.append(i);
      t.append(lb, bar, v, k);
      t.style.setProperty("--c", `var(${color})`);
      t.dataset.i = help;
      t.tabIndex = 0;
      t.setAttribute("role", "slider");
      t.setAttribute("aria-label", name);
      const to = (x) => (mid ? lo + (hi - lo) * x : lo * (hi / lo) ** x),
        from = (y) => clamp(mid ? (y - lo) / (hi - lo) : Math.log(y / lo) / Math.log(hi / lo), 0, 1),
        go = (x) => {
          let y = to(x);
          if (mid && Math.abs(x - from(home)) < 0.012) y = home;
          set(y);
          sync();
          plUI();
          wake();
        };
      t.addEventListener("pointerdown", (e) => drag(e, () => from(get()), go));
      t.addEventListener("dblclick", () => go(from(home)));
      ctl(t, { name, eng, seat: color !== "--c4", get: () => from(get()), set: go, text: () => text(get()), home: () => go(from(home)) });
      t.addEventListener("keydown", (e) => {
        const d = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02 }[e.key];
        if (d) {
          e.preventDefault();
          e.stopPropagation();
          go(clamp(from(get()) + d, 0, 1));
        }
      });
      ups.push(() => {
        const x = from(get()),
          m = mid ? from(home) : 0;
        i.style.bottom = Math.min(x, m) * 100 + "%";
        i.style.height = Math.max(mid ? 1.5 : 0, Math.abs(x - m) * 100) + "%";
        v.textContent = text(get());
        t.setAttribute("aria-valuetext", v.textContent);
      });
      $("t-place").append(t);
    };
    const s = () => S.seats[S.sel] || {};
    vt(
      "around",
      "--c1",
      "the drum",
      -180,
      180,
      true,
      () => s().a,
      (y) => (s().a = y),
      dirText,
      0,
      "where the chosen drum stands around you. all the way up or down is behind you",
      38,
    );
    vt(
      "distance",
      "--c1",
      "the drum",
      0.5,
      16,
      false,
      () => s().d,
      (y) => (s().d = y),
      (y) => y.toFixed(1) + " m",
      5,
      "how far away the chosen drum is. near is louder, brighter and dry, far is softer and has more hall in it",
      39,
    );
    vt(
      "height",
      "--c1",
      "the drum",
      -6,
      6,
      true,
      () => s().h,
      (y) => (s().h = y),
      upText,
      0,
      "lift the chosen drum over your head, or sink it below you",
      40,
    );
    vt(
      "loudness",
      "--c1",
      "the drum",
      -24,
      12,
      true,
      () => s().vol || 0,
      (y) => (s().vol = y),
      (y) => (y > 0 ? "+" : y < 0 ? MINUS : "") + Math.abs(y).toFixed(1) + " db",
      0,
      "how loud the chosen drum is, wherever it stands",
      21,
    );
    vt(
      "sideways",
      "--c4",
      "you",
      -10,
      10,
      true,
      () => S.you.x,
      (y) => (S.you.x = y),
      (y) => (Math.abs(y) < 0.05 ? "middle" : Math.abs(y).toFixed(1) + " m " + (y < 0 ? "left" : "right")),
      0,
      "walk to the left or to the right",
      41,
    );
    vt(
      "forward",
      "--c4",
      "you",
      -10,
      10,
      true,
      () => S.you.y,
      (y) => (S.you.y = y),
      (y) => (Math.abs(y) < 0.05 ? "middle" : Math.abs(y).toFixed(1) + " m " + (y < 0 ? "back" : "closer")),
      0,
      "walk towards the drums, through them, or away from them",
      42,
    );
    vt(
      "up",
      "--c4",
      "you",
      -6,
      6,
      true,
      () => S.you.z,
      (y) => (S.you.z = y),
      (y) => (Math.abs(y) < 0.05 ? "floor" : Math.abs(y).toFixed(1) + " m " + (y > 0 ? "up" : "down")),
      0,
      "go up, so that the drums are below you, or down, so that they are above",
      43,
    );
    vt(
      "turn",
      "--c4",
      "you",
      -180,
      180,
      true,
      () => S.you.turn,
      (y) => (S.you.turn = y),
      dirText,
      0,
      "look to the left, to the right or behind you",
      44,
    );
    const HEADS = [
        ["an average head", 1, "measured on a studio dummy head. fits most people"],
        ["another head", 2, "a second dummy head, with other ears"],
        ["larger ears", 3, "measured on a person with larger ears"],
        ["smaller ears", 4, "measured on a person with smaller ears"],
      ],
      L = $("plears");
    ups.push(
      slash(
        L,
        [
          ["loudspeakers", 0, "for loudspeakers: left and right are real, height and behind are colour, distance and the answer of the walls"],
          ["headphones", 1, "for headphones: every drum reaches each ear on its own way around your head, so it can be behind, above or below you"],
        ],
        () => (S.ears > 0 ? 1 : 0),
        (v) => setEars(v ? headWas : 0),
        "how you are listening now. choose the same as what you use, both are tuned equally",
      ),
    );
    const w = el("span");
    w.style.marginLeft = "22px";
    L.append(w);
    let headWas = S.ears || 1;
    const setEars = (v) => {
      if (v) headWas = v;
      S.ears = v;
      Host.keep("ears", v);
      sync();
      plUI();
    };
    ups.push(slash(w, HEADS, () => S.ears, setEars, "whose ears you borrow. if front and back sound the same to you, try another head"));
    ups.push(() => (w.hidden = !S.ears));
    plUI = () => {
      const x = S.seats[S.sel];
      if (!x) return;
      for (const f of ups) f();
      for (const t of [...$("t-place").children].slice(0, 4)) t.querySelector(".k").textContent = seatName(x);
      for (const t of [...$("t-place").children].slice(0, 4)) t.style.setProperty("--c", col(S.sel));
    };
    PAGEUI.place = plUI;
    extraUI.push(() => {
      if (S.page === "place") plUI();
    });
  }

  /* ---------- ears: teach, loop, ideas ---------- */
  const LEARN = [];
  let earE = null;
  const earsOn = () => {
    if (!earE) {
      const M = Math;
      earE = new WebAssembly.Instance(new WebAssembly.Module(bytes()), { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } })
        .exports;
      earE.init(48000);
      earE.param(13, 1);
      earE.param(7, 0.08);
      earE.param(0, 0);
      earE.param(45, 0);
    }
    return earE;
  };
  const mem = () => new Float32Array(earE.memory.buffer);
  function hearing(set, n, plays) {
    const e = earsOn();
    for (let i = 0; i < 37; i++) if (![13].includes(i) && set.par && i in set.par) e.param(i, set.par[i]);
    e.clear();
    set.seats.forEach((s, i) => {
      for (const [sl, l] of s.tau || []) mem().set(l, e.taught(sl) >> 2);
      mem().set(s.spec, e.inbox() >> 2);
      e.seatDrum(i, 1, s.x || 0, s.d || 3, s.g || 1, s.seed || 1);
      e.place(i, s.x || 0, s.d || 3, s.g || 1, 3);
      for (let k = 0; k < 37; k++) {
        const v = s.own?.[k];
        e.own(i, k, v ?? 0, v === undefined ? 0 : 1);
      }
    });
    const L = new Float32Array(n + 128),
      R = new Float32Array(n + 128),
      P0 = [...plays];
    for (let i = 0; i < n; i += 128) {
      while (P0.length && P0[0][0] <= i) {
        const q = P0.shift();
        e.hit(q[1], q[2], q[3], e.time(), 0, 0);
      }
      e.process(128);
      const f = mem(),
        a = e.outL() >> 2,
        b = e.outR() >> 2;
      L.set(f.subarray(a, a + 128), i);
      R.set(f.subarray(b, b + 128), i);
    }
    e.stop();
    /* something no drum should do. start with a clean one next time */
    if (!isFinite(L[n - 1]) || !isFinite(L[n >> 1])) earE = null;
    return [L, R];
  }
  const CALM = { 0: 0, 1: 0, 4: 0, 7: 0.08, 11: 0.45, 16: 0, 17: 0, 18: 0, 19: 0, 25: 0, 26: 0, 27: 0, 28: 0, 29: 0, 31: 0 };
  const mono = ([L, R]) => {
    const o = new Float32Array(L.length);
    for (let i = 0; i < o.length; i++) o[i] = (L[i] + R[i]) * 0.5;
    return o;
  };
  const EM = {
    one(c) {
      D.__t = { n: "", of: "", is: "", b: [c.body], s: [{ ...c.st, role: "D" }], res: c.res, rt: c.rt };
      const f = flat("__t");
      delete D.__t;
      f[0] = 1;
      return mono(hearing({ par: CALM, seats: [{ spec: f, tau: [[0, inOwn(c.list, c.body.f0)]] }] }, 52000, [[0, 0, 0, 0.8]]));
    },
  };
  const lvlOf = (id, st, par = {}) =>
    loudest(...hearing({ par: { ...CALM, ...par }, seats: [{ spec: spec({ id }), d: 4, tau: taus({ id }, 0) }] }, 48000, [[0, 0, st, 0.75]]));
  /* as loud as the others, and every end of the pairs and every synth as loud as itself */
  async function evenDrum(id) {
    const d = D[id],
      T = { D: 0, T: -1.5, S: -1, k: -6, c: -5 },
      g = d.s.map(() => 1);
    LEVELS[id] = 1;
    GAINS[id] = g;
    for (let it = 0; it < 4; it++) {
      LEVELS[id] *= 10 ** ((-14 - lvlOf(id, 0)) / 20);
      for (let i = 1; i < d.s.length; i++)
        g[i] = clamp(g[i] * 10 ** (clamp((-14 + (T[d.s[i].role] ?? -2) - lvlOf(id, i)) * 0.85, -12, 12) / 20), 0.05, 40);
      await slow();
    }
    const a = lvlOf(id, 0);
    PAIRS[id] = [17, 18, 19].map((k) => [-1, -0.5, 0.5, 1].map((v) => +(lvlOf(id, 0, { [k]: v }) - a).toFixed(1)));
    await slow();
    SYN[id] = [1, 1, 1, 1];
    for (let it = 0; it < 2; it++)
      for (let k = 0; k < 4; k++) SYN[id][k] = +(SYN[id][k] * 10 ** ((a - lvlOf(id, 0, { 1: 1, 3: k })) / 20)).toFixed(3);
  }
  const keepLearned = () => {
    Host.keep("learned", LEARN.map(whole));
  };
  const whole = (id) => [id, D[id], LEVELS[id], GAINS[id], PAIRS[id], SYN[id]];
  function putLearned([id, d, l, g, p, y]) {
    D[id] = d;
    LEVELS[id] = l;
    GAINS[id] = g;
    PAIRS[id] = p;
    SYN[id] = y;
    if (!LEARN.includes(id)) LEARN.push(id);
  }
  /* a name nobody else can have, because projects carry their drums with them */
  const freeId = () => "own" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  async function decode(file) {
    const b = await file.arrayBuffer(),
      C = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      a = await new C(1, 48000, 48000).decodeAudioData(b),
      n = Math.min(a.length, 48000 * 60),
      o = new Float32Array(n);
    for (let c = 0; c < a.numberOfChannels; c++) {
      const d = a.getChannelData(c);
      for (let i = 0; i < n; i++) o[i] += d[i] / a.numberOfChannels;
    }
    return o;
  }
  let hard = false;
  const nice = (n) =>
    n
      .replace(/\.[^.]+$/, "")
      .replace(/[_\-]+/g, " ")
      .toLowerCase()
      .trim()
      .slice(0, 24) || "taught";
  const bar1 = (x) => ($("d1").querySelector("i").style.width = x * 100 + "%"),
    bar2 = (x) => ($("d2").querySelector("i").style.width = x * 100 + "%");
  async function learn(rec, name) {
    if (hard) return;
    hard = true;
    earsOn();
    $("d1t").textContent = "listening, then trying out hundreds of drums";
    try {
      const d = await teach(rec, name, EM, rec.length > 1 ? 320 : 460, (x) => bar1(x * 0.92));
      if (!d) throw 0;
      const id = freeId();
      D[id] = d;
      await evenDrum(id);
      bar1(1);
      LEARN.push(id);
      keepLearned();
      libUI();
      const full = S.seats.length >= 8;
      if (full) S.seats[S.sel] = { ...newSeat(id, 1, 0, S.seats[S.sel].d), a: S.seats[S.sel].a, h: S.seats[S.sel].h, o: S.seats[S.sel].o };
      else {
        put(newSeat(id, 1, 0.1, 4, asLoud()));
      }
      dirty();
      all();
      leUI();
      touched();
      $("d1t").textContent =
        name +
        " is on the stage. it is " +
        d.fit +
        " db from the recording on average" +
        (d.fit > 6 ? ", which is rough: a cleaner single stroke would help" : "") +
        ". drop another any time";
      setTimeout(() => strike(S.sel, 0, 0.8), 200);
    } catch (e) {
      $("d1t").textContent = "that did not work. a single clean stroke, loud enough, works best";
    }
    bar1(0);
    hard = false;
  }
  async function apartLoop(x, name) {
    if (hard) return;
    hard = true;
    earsOn();
    $("d2t").textContent = "finding the strokes";
    await slow();
    try {
      let pk = 0;
      for (const v of x) pk = Math.max(pk, Math.abs(v));
      if (pk < 1e-4) throw 0;
      for (let i = 0; i < x.length; i++) x[i] /= pk;
      const on = strokesIn(x);
      if (on.length < 2) throw 0;
      bar2(0.08);
      const T = tempoOf(x, on),
        G = sortStrokes(x, on);
      bar2(0.14);
      const ids = [],
        lv = on.map((o, i) => level(x, o.t, Math.min(x.length, o.t + 7200, i < on.length - 1 ? on[i + 1].t : 1e9))),
        top = Math.max(...lv);
      for (let g = 0; g < G.length; g++) {
        $("d2t").textContent =
          "found " +
          on.length +
          " strokes of " +
          G.length +
          (G.length === 1 ? " kind, " : " kinds, ") +
          Math.round(T.bpm) +
          " bpm. learning number " +
          (g + 1);
        const best = G[g]
            .map((i) => {
              const end = i < on.length - 1 ? on[i + 1].t : x.length,
                before = i ? Math.max(1e-4, level(x, Math.max(0, on[i].t - 1200), on[i].t)) : 1e-3;
              return [i, Math.min(1, (end - on[i].t) / 24000) * 2 + Math.log10(lv[i] / before)];
            })
            .sort((a, b) => b[1] - a[1])[0][0],
          end = best < on.length - 1 ? on[best + 1].t - 40 : x.length,
          cut = x.slice(on[best].t, Math.min(end, on[best].t + 125000));
        for (let i = 1; i <= 240 && i < cut.length; i++) cut[cut.length - i] *= i / 240;
        const d = await teach([cut], name + " " + (g + 1), EM, 300, (q) => bar2(0.14 + (0.8 * (g + q)) / G.length));
        if (!d) continue;
        const id = freeId();
        D[id] = d;
        await evenDrum(id);
        LEARN.push(id);
        ids[g] = id;
      }
      if (!ids.some(Boolean)) throw 0;
      keepLearned();
      libUI();
      S.name = name;
      S.seats = [];
      const m = [];
      G.forEach((q, g) => {
        if (!ids[g]) return;
        m[g] = S.seats.length;
        put(newSeat(ids[g], 1, [0, 0.5, -0.5, 0.85, -0.85][g % 5], 4 + g * 0.4));
      });
      S.sel = 0;
      S.morph = { to: null, x: 0, one: {} };
      S.mods = [];
      S.links = [];
      for (const k in BASE) S.p[k] = BASE[k];
      S.p.mix = 0.18;
      S.p.size = 0.5;
      S.p.force = 0.72;
      S.bpm = Math.round(T.bpm * 10) / 10;
      S.fill = 0;
      S.swing = 0;
      S.p.human = 0;
      const per = T.g,
        n = Math.min(192, Math.round(T.n * per));
      S.own = { name, per, lanes: [] };
      G.forEach((q, g) => {
        if (m[g] === undefined) return;
        const l = newLane(m[g], 0, n);
        for (const i of q) {
          const p = ((((on[i].t - on[0].t) / 48000) * T.bpm) / 60) * per,
            j = Math.round(p),
            v = clamp(0.95 * (lv[i] / top) ** 0.645, 0.08, 1);
          if (j >= n) continue;
          if (!l.st[j] || l.st[j][0] < v) l.st[j] = [+v.toFixed(2), 1, 0, +(p - j).toFixed(3)];
        }
        S.own.lanes.push(l);
      });
      lane = 0;
      scopeUI();
      all();
      bpmUp?.();
      ownUI();
      leUI();
      touched();
      $("d2t").textContent =
        on.length +
        " strokes, " +
        G.length +
        (G.length === 1 ? " drum, " : " drums, ") +
        Math.round(T.bpm) +
        " bpm. press play, or open rhythm to change it. it keeps the timing of the loop, so human is at 0";
    } catch (e) {
      window.__why2 = String((e && e.stack) || e);
      $("d2t").textContent = "no strokes found in that. a short loop of drums alone works best";
    }
    bar2(0);
    hard = false;
  }
  for (const [d, f, go] of [
    [
      "d1",
      "f1",
      async (L) => {
        const r = [];
        for (const x of L.slice(0, 3)) r.push(await decode(x));
        learn(r, nice(L[0].name));
      },
    ],
    ["d2", "f2", async (L) => apartLoop(await decode(L[0]), nice(L[0].name))],
  ]) {
    const z = $(d),
      run = async (L) => {
        if (hard) {
          say("still busy with the last one");
          return;
        }
        try {
          await go(L);
        } catch (e) {
          $(d + "t").textContent = "this browser could not read that file";
        }
      };
    $(f).onchange = () => {
      const L = [...$(f).files];
      $(f).value = "";
      if (L.length) run(L);
    };
    z.addEventListener("dragover", (e) => {
      e.preventDefault();
      z.classList.add("over");
    });
    z.addEventListener("dragleave", () => z.classList.remove("over"));
    z.addEventListener("drop", (e) => {
      e.preventDefault();
      z.classList.remove("over");
      const L = [...e.dataTransfer.files];
      if (L.length) run(L);
    });
  }
  addEventListener("dragover", (e) => e.preventDefault());
  addEventListener("drop", (e) => e.preventDefault());
  function leUI() {
    const b = $("learned");
    b.replaceChildren();
    if (!LEARN.length) b.append(el("p", "hd", "nothing yet. taught drums appear here and in the ensemble page, under yours"));
    for (const id of LEARN) {
      const x = el("button", "", D[id].n);
      x.append(el("small", "", D[id].s.length > 3 && D[id].b.length === 1 ? "one stroke" : D[id].b.length + " strokes"));
      x.dataset.i = "put it on the stage";
      x.onclick = () => {
        if (S.seats.length >= 8) {
          say("the stage is full: remove a drum first");
          return;
        }
        put(newSeat(id, 1, 0.1, 4, asLoud()));
        dirty();
        all();
        touched();
        setTimeout(() => strike(S.sel, 0, 0.8), 120);
      };
      b.append(x);
    }
    $("tectl").hidden = !LEARN.length;
  }
  {
    const f = el("button", "chip", "forget the chosen one");
    f.dataset.i = "forget the chosen drum, if it was taught. it has to leave the stage first";
    f.onclick = () => {
      const id = S.seats[S.sel].id;
      if (!LEARN.includes(id)) {
        say("choose a taught drum on the stage first");
        return;
      }
      if (S.seats.length < 2) {
        say("it is the only drum on the stage");
        return;
      }
      S.seats = S.seats.filter((s) => s.id !== id && s.skin !== id && s.stroke !== id);
      if (!S.seats.length) load(ENS[7]);
      S.sel = 0;
      LEARN.splice(LEARN.indexOf(id), 1);
      keepLearned();
      for (const e of own) e;
      delete D[id];
      libUI();
      all();
      leUI();
      touched();
    };
    $("tectl").append(f);
  }
  PAGEUI.teach = leUI;
  /* forty tries in silence, and the four that differ most */
  let IDEAS = [],
    iwho = "one",
    ibusy = false,
    isel = -1;
  const pickR = (a) => a[(Math.random() * a.length) | 0],
    rn = (a, b) => a + Math.random() * (b - a);
  function idea() {
    const ids = Object.keys(D),
      skins = ids.filter((i) => !D[i].b[0].kind || Math.random() < 0.35),
      own = {},
      w = [];
    const maybe = (p, k, v, t) => {
      if (Math.random() < p) {
        own[k] = v;
        w.push(t);
      }
    };
    const one = (s) => {
      const q = { id: s.id, skin: s.skin, stroke: s.stroke, extra: s.extra, tune: s.tune || 0 };
      if (Math.random() < 0.5) q.skin = pickR(skins);
      if (Math.random() < 0.45) q.stroke = pickR(ids);
      if (Math.random() < 0.25) q.extra = pickR(ids.filter((i) => D[i].wn || D[i].jn));
      if (Math.random() < 0.5) q.tune = clamp(Math.round((s.tune || 0) + rn(-9, 9)), -12, 12);
      for (const k of ["skin", "stroke", "extra"]) if (q[k] === q.id || q[k] === undefined) delete q[k];
      return q;
    };
    maybe(0.35, "silk", +rn(-1, 1).toFixed(2), "silk");
    maybe(0.35, "wool", +rn(-1, 1).toFixed(2), "wool");
    maybe(0.35, "poly", +rn(-1, 1).toFixed(2), "poly");
    if (Math.random() < 0.45) {
      own.char = +rn(0.6, 0.95).toFixed(2);
      own.kind = (Math.random() * 4) | 0;
      own.layer = pickR([0, 1, 1, 2, 3, 4]);
      own.hand = +rn(0.05, 0.4).toFixed(2);
    }
    maybe(0.3, "ring", +rn(-0.7, 0.7).toFixed(2), "ring");
    maybe(0.22, "drive", +rn(0.15, 0.7).toFixed(2), "drive");
    maybe(0.15, "crush", +rn(0.15, 0.6).toFixed(2), "crush");
    maybe(0.1, "spring", +rn(0.3, 0.7).toFixed(2), "spring");
    return { one, own };
  }
  const words = (q, own) => {
    const o = [];
    const e = (k, a, b) => {
      if (own[k] !== undefined && Math.abs(own[k]) > 0.12) o.push(own[k] < 0 ? a : b);
    };
    e("silk", "silk", "rust");
    e("wool", "wool", "porcelain");
    e("poly", "polyester", "bark");
    if (own.char > 0.55) o.push(KINDS[own.kind][0] + " synth, " + LAYERS[own.layer][0]);
    e("ring", "short", "ringing");
    for (const k of ["drive", "crush", "spring"]) if (own[k]) o.push(k);
    if (q?.tune) o.push((q.tune > 0 ? "+" : "") + q.tune + " semitones");
    return o.join(", ") || "nothing else changed";
  };
  const show40 = (L) => L.map((r) => r.map((v) => v));
  const farN = (A, B) => {
    let s = 0,
      n = 0;
    for (let i = 0; i < A.length; i++) {
      s += Math.min(24, Math.abs(A[i] - B[i]));
      n++;
    }
    return s / n;
  };
  const face = (x) => {
    const h = heard(x, 48000, 0),
      o = [];
    let m = 1e-12;
    for (const r of h.slice(0, 4)) for (const v of r) m = Math.max(m, v);
    for (const r of h.slice(0, 4)) for (let k = 0; k < r.length; k += 2) o.push(Math.max(-42, 10 * Math.log10((r[k] + (r[k + 1] || 0)) / m + 1e-9)));
    return o;
  };
  async function forty() {
    if (ibusy) return;
    ibusy = true;
    isel = -1;
    idUI(0);
    earsOn();
    const s0 = S.seats[S.sel],
      base = iwho === "one" ? [s0] : S.seats,
      plays = (n) =>
        n === 1
          ? [
              [0, 0, 0, 0.85],
              [14400, 0, 1, 0.6],
            ]
          : base.map((_, i) => [i * 5200, i, 0, 0.8]),
      N = iwho === "one" ? 36000 : 48000,
      test = (seats, p) => {
        const x = hearing(
          {
            par: { ...num({ ...mixP(), ...p }), 0: 0.2, 7: 0.1 },
            seats: seats.map((s, i) => ({
              spec: spec(s, i * TAUS),
              tau: taus(s, i * TAUS),
              own: s.own ? num(mine(s)) : undefined,
              x: s.a / 65.9,
              d: 4,
              seed: s.seed,
            })),
          },
          N,
          plays(seats.length),
        );
        return x;
      };
    const now = face(mono(test(base, {}))),
      C = [];
    let t0 = performance.now();
    for (let k = 0; k < 40; k++) {
      const q = idea();
      let seats,
        own = q.own;
      if (iwho === "one")
        seats = [{ ...s0, ...{ skin: undefined, stroke: undefined, extra: undefined }, ...q.one(s0), own: { ...(s0.own || {}), ...own } }];
      else
        seats = base.map((s) => {
          const z = Math.random() < 0.45 ? q.one(s) : {};
          return { ...s, ...(Object.keys(z).length ? { skin: undefined, stroke: undefined, extra: undefined } : {}), ...z };
        });
      for (const z of seats) for (const x of ["skin", "stroke", "extra"]) if (z[x] === undefined) delete z[x];
      const w = test(seats, iwho === "one" ? {} : own),
        l = loudest(...w);
      let ok = isFinite(l) && l > -34 && l < 2;
      if (ok) C.push({ seats, own, f: face(mono(w)), x: mono(w), l });
      if (performance.now() - t0 > 14) {
        idUI(k / 40);
        await slow();
        t0 = performance.now();
      }
    }
    IDEAS = [];
    const pool = C;
    let ref = [now];
    while (IDEAS.length < 4 && pool.length) {
      let b = -1,
        bd = -1;
      pool.forEach((c, i) => {
        const d = Math.min(...ref.map((f) => farN(f, c.f)));
        if (d > bd) {
          bd = d;
          b = i;
        }
      });
      const c = pool.splice(b, 1)[0];
      ref.push(c.f);
      IDEAS.push(c);
    }
    ibusy = false;
    idUI();
  }
  const heard4 = (i) => {
    const c = IDEAS[i];
    if (!c) return;
    isel = i;
    idUI();
    keepA();
    const before = S.__b || ((S.__b = clone(S.seats)), (S.__p = { ...S.p }), S.__b);
    if (iwho === "one") S.seats[S.sel] = { ...before[S.sel], ...{ skin: undefined, stroke: undefined, extra: undefined }, ...clone(c.seats[0]) };
    else {
      S.seats = clone(c.seats);
      S.p = { ...S.__p };
      for (const k in c.own) S.p[k] = c.own[k];
    }
    for (const z of S.seats) for (const x of ["skin", "stroke", "extra"]) if (z[x] === undefined) delete z[x];
    sendAll();
    start();
    const go = () => {
      if (S.playing) return;
      if (iwho === "one") {
        strike(S.sel, 0, 0.85);
        setTimeout(() => strike(S.sel, Math.min(1, strokes(S.sel).length - 1), 0.6), 300);
      } else S.seats.forEach((_, k) => setTimeout(() => strike(k, 0, 0.8), k * 108));
    };
    setTimeout(go, 60);
  };
  const keepA = () => {};
  function backOff() {
    if (!S.__b) return;
    S.seats = S.__b;
    S.p = S.__p;
    delete S.__b;
    delete S.__p;
    isel = -1;
    sendAll();
    scopeUI();
  }
  function idUI(busy) {
    const b = $("idea");
    b.replaceChildren();
    const top = el("div");
    top.style.cssText = "grid-column:1/-1;background:none;padding:0;flex-direction:row;gap:6px 18px;align-items:center;flex-wrap:wrap;cursor:default";
    slash(
      top,
      [
        ["the chosen drum", "one"],
        ["the whole stage", "all"],
      ],
      () => iwho,
      (v) => {
        backOff();
        iwho = v;
        IDEAS = [];
        idUI();
      },
      "what the ideas are about",
    );
    const go = el("button", "chip", busy !== undefined ? "listening " + pc(busy || 0) : IDEAS.length ? "forty more" : "try forty ideas");
    go.style.color = "var(--c6)";
    go.dataset.i =
      "it makes forty versions, listens to all of them in silence, and shows the four that differ most from each other and from what you have";
    go.disabled = busy !== undefined;
    go.onclick = () => {
      backOff();
      forty();
    };
    top.append(go);
    if (isel >= 0) {
      const t = el("button", "chip", "take it");
      t.style.color = "var(--c1)";
      t.dataset.i = "keep the one you are hearing";
      t.onclick = () => {
        delete S.__b;
        delete S.__p;
        isel = -1;
        IDEAS = [];
        dirty();
        scopeUI();
        all();
        idUI();
        touched();
      };
      const n = el("button", "chip", "back to mine");
      n.dataset.i = "put back what you had";
      n.onclick = () => {
        backOff();
        idUI();
      };
      top.append(t, n);
    } else top.append(el("span", "", IDEAS.length ? "click one to hear it" : ""));
    b.append(top);
    IDEAS.forEach((c, i) => {
      const d = el("div", i === isel ? "on" : "");
      d.style.setProperty("--c", `var(--c${[3, 1, 8, 5][i]})`);
      d.tabIndex = 0;
      const q = c.seats[0];
      d.append(
        el(
          "b",
          "",
          iwho === "one"
            ? D[q.skin || q.id].n
            : c.seats.filter(
                (s, k) =>
                  JSON.stringify([s.skin, s.stroke, s.extra, s.tune]) !==
                  JSON.stringify([S.seats[k]?.skin, S.seats[k]?.stroke, S.seats[k]?.extra, S.seats[k]?.tune]),
              ).length + " drums changed",
        ),
      );
      const v = el("canvas");
      d.append(v);
      const t = [];
      if (iwho === "one") {
        if (q.stroke) t.push("struck like " + D[q.stroke].n);
        if (q.extra) t.push("rattles like " + D[q.extra].n);
      }
      t.push(words(q, c.own));
      d.append(el("p", "", t.join(". ")));
      d.onclick = () => heard4(i);
      d.onkeydown = (e) => {
        if (e.key === "Enter") heard4(i);
      };
      b.append(d);
      requestAnimationFrame(() => {
        const f = fit(v);
        if (!f) return;
        const { g, w: W, h: H } = f;
        g.fillStyle = ["#7091cd", "#63a270", "#bc834f", "#9f81c1"][i];
        const n = Math.floor(W / 3);
        for (let k = 0; k < n; k++) {
          let m = 0;
          const a = Math.floor((k * c.x.length) / n),
            z = Math.floor(((k + 1) * c.x.length) / n);
          for (let j = a; j < z; j++) m = Math.max(m, Math.abs(c.x[j]));
          const h = Math.max(1, Math.min(1, Math.sqrt(m) * 1.1) * H);
          g.fillRect(k * 3, (H - h) / 2, 2, h);
        }
      });
    });
  }
  PAGEUI.ideas = () => idUI();
  {
    const pg = page;
  }

  /* ---------- memory: undo, a and b ---------- */
  const inSong = () => Host.on && !Host.info.alone; // the tempo belongs to the song
  const KEEP = [
      ...["name", "seats", "sel", "p", "rh", "bpm", "who", "lilt", "fill", "swing", "own", "shelf", "mods", "links", "morph", "tun", "you"],
      ...["keys", "lock", "base", "work"],
    ],
    snap = () => {
      const o = {};
      for (const k of KEEP) if (k !== "bpm" || !inSong()) o[k] = S[k];
      /* drums you taught go along, so a project sounds the same on another computer */
      const used = new Set(S.seats.flatMap((s) => [s.id, s.skin, s.stroke, s.extra]).concat(Object.values(S.morph.one)));
      const L = LEARN.filter((id) => used.has(id));
      if (L.length) o.drums = L.map(whole);
      return JSON.stringify(o);
    };
  let past = [],
    future = [],
    cur = "",
    tt = 0;
  function touched() {
    clearTimeout(tt);
    tt = setTimeout(() => {
      if (S.__b) return;
      const n = snap();
      if (n === cur) return;
      if (cur) {
        past.push(cur);
        if (past.length > 120) past.shift();
        future = [];
      }
      cur = n;
      unUI();
      marks();
      if (Host.on) Host.send({ snap: n, page: S.page });
    }, 220);
  }
  const unUI = () => {
    $("undo").disabled = !past.length;
    $("redo").disabled = !future.length;
  };
  function restore(o) {
    o = typeof o === "string" ? JSON.parse(o) : clone(o);
    let fresh = false;
    for (const q of o.drums || [])
      if (Array.isArray(q) && !D[q[0]]) {
        putLearned(q);
        fresh = true;
      }
    if (fresh) {
      libUI();
      keepLearned();
    }
    /* before there were places, the decay was in seconds */
    if (o.p && !("place" in o.p) && o.p.decay) o.p.decay = clamp(o.p.decay / 2.2, 0.1, 4);
    for (const k of KEEP) if (k in o && (k !== "bpm" || !inSong())) S[k] = o[k];
    S.you = { x: 0, y: 0, z: 0, turn: 0, ...(S.you || {}) };
    for (const q of S.seats)
      if (q.a === undefined) {
        q.a = (q.x || 0) * 65.9;
        q.h ??= 0;
        delete q.x;
      }
    S.shelf ??= null;
    S.lock ??= {};
    S.keys ??= "octaves";
    S.seats = S.seats.filter((s) => D[s.id] && (!s.skin || D[s.skin]) && (!s.stroke || D[s.stroke]) && (!s.extra || D[s.extra]));
    if (!S.seats.length) S.seats = seatsOf(ENS[7]);
    numbered(S.seats);
    if (!S.base) setBase();
    for (const k in P) if (S.p[k] === undefined) S.p[k] = P[k][3];
    if (S.tun.scala) {
      SCALES = SCALES.filter((q) => q[2] !== "from a file");
      SCALES.push(S.tun.scala);
      window.__scUI();
    }
    S.tun.scale = Math.min(S.tun.scale, SCALES.length - 1);
    S.sel = Math.min(S.sel, S.seats.length - 1);
    lane = 0;
    if (!S.own) S.rec = false;
    rhythm(S.rh, true);
    ownUI();
    scopeUI();
    all();
    for (const f of barsUp) f();
    PAGEUI[S.page]?.();
  }
  $("undo").onclick = () => {
    if (!past.length) return;
    future.push(cur);
    cur = past.pop();
    restore(cur);
    unUI();
  };
  $("redo").onclick = () => {
    if (!future.length) return;
    past.push(cur);
    cur = future.pop();
    restore(cur);
    unUI();
  };
  let slot = 0,
    twoS = [null, null];
  $("ab").onclick = () => {
    const n = snap();
    twoS[slot] = n;
    slot = 1 - slot;
    if (twoS[slot]) restore(twoS[slot]);
    else twoS[slot] = n;
    cur = snap();
    $("ab").textContent = slot ? "b / a" : "a / b";
    $("ab").classList.toggle("on", !!slot);
    say(slot ? "this is b. change what you like, a waits as it was" : "this is a");
  };
  document.addEventListener("pointerup", () => touched());
  document.addEventListener("keyup", () => touched());
  /* find */
  function findUI() {
    const b = $("fbox");
    if (!b.hidden) {
      b.hidden = true;
      return;
    }
    const r = R($("find"));
    b.hidden = false;
    b.style.left = clamp(r.left, 8, Math.max(8, innerWidth / Z.k - b.offsetWidth - 8)) + "px";
    b.style.top = r.bottom + scrollY / Z.k + 4 + "px";
    $("fin").value = "";
    look();
    $("fin").focus();
  }
  const plain = (x) =>
    x
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f‘’']/g, "");
  function look() {
    const q = plain($("fin").value.trim()),
      o = [];
    const add = (n, w, f, also = "") => {
      const a = plain(n + " " + also);
      if (q && !q.split(/\s+/).every((t) => a.includes(t))) return;
      o.push([n, w, f, plain(n).startsWith(q) ? 0 : 1]);
    };
    for (const k in P)
      add(
        P[k][0],
        "control",
        () => {
          const pg = {
            drive: "effects",
            crush: "effects",
            skip: "effects",
            spring: "effects",
            back: "effects",
            backLen: "effects",
            rattle: "life",
            ring: "life",
            answer: "life",
            tex: "life",
            pace: "life",
            together: "life",
            depth: "life",
            layer: "synth",
            hand: "synth",
            kind: "synth",
            silk: "material",
            wool: "material",
            poly: "material",
            decay: "room",
            tone: "room",
            dist: "room",
            place: "room",
            human: "rhythm",
          }[k];
          if (pg) page(pg);
          const t = document.querySelector(`[data-k="${k}"]`);
          if (t) {
            t.classList.add("over");
            t.focus?.();
            setTimeout(() => t.classList.remove("over"), 1600);
          }
          say(P[k][5] || P[k][0]);
        },
        P[k][5] + " " + P[k][2],
      );
    for (const [p, , n] of PAGES) add(n, "page", () => page(p), groupOf(p)?.[0] || "");
    PLACES.forEach((c, k) =>
      add(
        c[0],
        "place",
        () => {
          page("room");
          setPick("place", k);
          PAGEUI.room();
        },
        c[2],
      ),
    );
    if (q) {
      for (const e of every()) add(e[0], "ensemble", () => load(e), e[1]);
      for (const id in D)
        add(
          D[id].n,
          "drum",
          () => {
            if (S.seats.length >= 8) {
              say("the stage is full: remove a drum first");
              return;
            }
            put(newSeat(id, 1, 0.1, 5, asLoud()));
            dirty();
            all();
            touched();
            setTimeout(() => strike(S.sel, 0, 0.8), 120);
          },
          D[id].is + " " + D[id].of,
        );
      for (const w of WORLD)
        add(
          w[0],
          "rhythm",
          () => {
            leaveOwn();
            rhythm(w[0]);
            ownUI();
            page("rhythm");
            touched();
          },
          w[1] + " " + w[2],
        );
      SCALES.forEach((c, k) =>
        add(
          c[0],
          "scale",
          () => {
            S.tun.scale = k;
            S.tun.on = S.tun.on || 1;
            page("tuning");
            rebuild();
            touched();
          },
          c[2],
        ),
      );
    }
    o.sort((a, b) => a[3] - b[3]);
    const F = $("fout");
    F.replaceChildren();
    for (const [n, w, f] of o.slice(0, 40)) {
      const b = el("button", "", n);
      b.append(el("small", "", w));
      b.onclick = () => {
        $("fbox").hidden = true;
        f();
      };
      F.append(b);
    }
    if (!o.length) F.append(el("p", "hd", "nothing by that name"));
  }
  $("find").onclick = findUI;
  $("fin").oninput = look;
  $("fin").onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") $("fout").querySelector("button")?.click();
    if (e.key === "Escape") $("fbox").hidden = true;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      $("fout").querySelector("button")?.focus();
    }
  };
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#fbox,#find")) $("fbox").hidden = true;
  });
  /* the rest of the window, from desk.js and work.js */
  /*MORE*/
  /* begin */
  const hot = window.claude?.hot;
  function boot(d, stay) {
    quietly = Host.on;
    libUI();
    load(ENS[7]);
    rhythm(S.rh, true);
    ownUI();
    if (d && d.seats) {
      try {
        restore(d);
      } catch (e) {
        load(ENS[7]);
      }
    }
    /* the workshop silences the stage, so nobody finds it open: a project that was saved there opens on its ensemble */
    page(
      PAGES.some((p) => p[0] === d?.page) && (stay || groupOf(d.page)?.[0] !== "workshop")
        ? d.page
        : groupOf(S.page)?.[0] === "workshop"
          ? "ensemble"
          : S.page,
    );
    scopeUI();
    cur = snap();
    past = [];
    future = [];
    unUI();
    for (const k in P) show(k);
    say(IDLE);
    drawKeys();
    playUI();
    quietly = false;
  }
  /* the few things only a plugin has */
  let hostUI = () => {};
  if (Host.on) {
    const box = $("hostbox"),
      ups = [];
    box.hidden = false;
    const sw = (get, set, on, off, help) => {
      const b = el("button", "chip");
      b.dataset.i = help;
      b.onclick = () => {
        set(!get());
        sync();
        hostUI();
      };
      ups.push(() => {
        b.classList.toggle("on", get());
        b.textContent = get() ? on : off;
      });
      box.append(b);
    };
    sw(
      () => S.look,
      (v) => (S.look = v),
      "look ahead",
      "no look ahead",
      "with look ahead, midi clips are played with human timing too, because the players know what comes. it adds a delay that live makes up for. switch it off while you play by hand",
    );
    sw(
      () => S.apart,
      (v) => (S.apart = v),
      "outputs apart",
      "one output",
      "send every drum to an output of its own, outputs 3 to 18. the hall stays in the main output",
    );
    hostUI = () => ups.forEach((f) => f());
    hostUI();
    /* the plugin is there first: it knows all numbers, and everything else as it was when the project was saved */
    const begin = (m) => {
      Object.assign(Host.info, m.info || {});
      Host.store = m.store || Host.store;
      for (const k in Host.store) if (typeof Host.store[k] === "string") Host.store[k] = JSON.parse(Host.store[k] || "null");
      for (const q of Host.store.learned || []) if (!D[q[0]]) putLearned(q);
      own = Host.store.own || [];
      RYS = Host.store.rhythms || [];
      Object.assign(FAV, Host.store.fav || {});
      tasteOn = Host.store.taste !== 0;
      libUI();
      leUI();
      sentQ = {};
      sentP = [];
      const inShop = bench.on === 2;
      Object.assign(bench, { on: 0, q: {}, p: [] });
      S.orn = m.way || 0;
      [...$("orn").querySelectorAll("button")].forEach((x, i) => x.classList.toggle("on", i === S.orn));
      let d = null;
      try {
        d = m.snap ? { ...JSON.parse(m.snap), page: m.page } : null;
      } catch (e) {}
      boot(d, inShop);
      const q = {};
      for (let i = 0; i < (m.q || []).length; i += 2) q[m.q[i]] = m.q[i + 1];
      take(q);
      $("hint").textContent =
        "a s d f g play the chosen drum, shift is louder. 1 to 8 choose a drum. space " + (Host.info.alone ? "plays the rhythm" : "starts the song");
      $("play").dataset.i = "play the rhythm. when the song runs, it goes with the song";
      cur = snap();
      sendAll();
      if (!m.snap) Host.send({ snap: cur, page: S.page });
      bpmUp?.();
    };
    Host.listen((m) => {
      if (m.begin) begin(m);
      else fromEngine(m);
    });
    boot(null);
    Host.send({ ready: 1 });
  } else {
    for (const q of Host.store.learned || []) putLearned(q);
    if (LEARN.length) libUI();
    hot?.snapshot?.(() => ({ ...JSON.parse(snap()), page: S.page }));
    if (hot?.ready) hot.ready(boot);
    else boot(hot?.data);
  }
  addEventListener("resize", () => {
    drawKeys();
    drawSteps();
    drawParts();
    wake();
  });
  document.fonts?.ready.then(() => {
    drawKeys();
    drawSteps();
    wake();
  });
  window.__t = {
    setP,
    log,
    tell,
    S,
    P,
    D,
    ENS,
    load,
    pattern,
    core,
    num,
    mixP,
    mine,
    numbersNow,
    pieces,
    sync,
    take,
    fromEngine,
    midiFile,
    pairs,
    bytes,
    rhythm,
    WORLD,
    strokes,
    own,
    learn,
    apartLoop,
    forty,
    heard4,
    IDEASof: () => IDEAS,
    toOwn,
    ownUI,
    all,
    page,
    rebuild,
    setMorph,
    restore,
    snap,
    linkTo,
    newMod,
    moUI,
    LEARN,
    PAGES,
    SCALES,
    DEST,
    sendAll,
    strike,
    down,
    up,
    decode,
    touched,
    PARTS,
    isChanged,
    putBack,
    keyOf,
    layout,
    seatAt,
    every,
    setBase,
    withLocks,
    typeInto,
    CTL,
    openMenu,
    takeOwn,
    leaveOwn,
    rhythmsOf: () => RYS,
    bench,
    W1,
    brewed,
    surprise,
    keepDrum,
    sheetOf,
    blankSheet,
    openable,
    levelBench,
    tasteDrum,
    tasteRhythm,
    tasteEnsemble,
    lay,
    setPick,
    earsOn,
    hearing,
    CALM,
    loudest,
    spec,
    taus,
    put,
    newSeat,
    strokesAt: strokes,
    seen,
    PLACES,
    FITS,
  };
}
