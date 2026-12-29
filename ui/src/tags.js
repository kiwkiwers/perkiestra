/* perkiestra: what the browser sorts by. part of app.js, put in its place by tools/build_ui.py.
   Every drum has a kind and an origin, every ensemble a group and a mood, every rhythm a region, a metre and what it is for. The rest is worked out from what they are. */

/* id: [kind, origins, more words] */
const DRUMTAG = {
  timpani: ["big drums", "europe", "low tuned sticks orchestral long"],
  grancassa: ["big drums", "europe", "low sticks orchestral long cinematic"],
  snare: ["stick drums", "europe", "high sticks orchestral wires march"],
  cymbal: ["cymbals, gongs", "europe middle-east", "metal bright sticks orchestral long"],
  tamtam: ["cymbals, gongs", "asia europe", "metal dark sticks orchestral long cinematic"],
  tanggu: ["big drums", "asia", "low sticks wood cinematic"],
  bangu: ["small percussion", "asia", "high sticks wood short dry"],
  luo: ["cymbals, gongs", "asia", "metal bright sticks bending"],
  khets: ["frame drums", "asia", "low sticks jingles ritual cinematic"],
  tabla: ["hand drums", "asia", "hands tuned bending melodic"],
  mridangam: ["hand drums", "asia", "hands tuned melodic"],
  darbuka: ["hand drums", "middle-east africa", "hands high dance"],
  daf: ["frame drums", "middle-east", "hands low jingles"],
  bodhran: ["frame drums", "europe", "low sticks bending dance"],
  janggu: ["stick drums", "asia", "sticks hands dance"],
  buk: ["stick drums", "asia", "low sticks wood"],
  jing: ["cymbals, gongs", "asia", "metal sticks long bending"],
  tapan: ["big drums", "europe middle-east", "low sticks dance"],
  framedrum: ["frame drums", "europe", "low sticks ritual cinematic"],
  tabor: ["stick drums", "europe", "sticks wires dance"],
  nakers: ["stick drums", "europe", "high sticks tuned march"],
  buben: ["frame drums", "europe", "hands jingles dance"],
  hands: ["small percussion", "everywhere", "hands dry body"],
  suitcase: ["small percussion", "europe americas", "brushes low dry quiet"],
  box: ["small percussion", "everywhere", "electronic short dry"],
  riq: ["frame drums", "middle-east", "hands high jingles bright"],
  congas: ["hand drums", "americas", "hands tuned dance"],
  bongos: ["hand drums", "americas", "hands high dance"],
  pandeiro: ["frame drums", "americas", "hands jingles dance"],
  surdo: ["big drums", "americas", "low sticks dance march"],
  repique: ["stick drums", "americas", "high sticks dance bright"],
  cajon: ["hand drums", "americas europe", "hands wood wires dry"],
  bells: ["small percussion", "africa americas", "metal wood high sticks bright"],
  shakers: ["small percussion", "everywhere", "high dry quiet"],
  djembe: ["hand drums", "africa", "hands high dance"],
  dunun: ["big drums", "africa", "low sticks dance metal"],
  talking: ["stick drums", "africa", "sticks bending melodic"],
  taiko: ["big drums", "asia", "low sticks wood cinematic march"],
};
/* the word on the button, and what it means */
const TAGSAY = { "middle-east": "middle east" },
  tagSay = (t) => TAGSAY[t] || t;
/* name: [group, moods] */
const ENSTAG = {
  symphony: ["europe", "orchestral cinematic"],
  chinese: ["asia", "bright driving"],
  mongolian: ["asia", "dark ritual cinematic"],
  choir: ["europe", "dry body"],
  "balkan choir": ["europe", "dance driving"],
  "old north": ["europe", "dark ritual cinematic"],
  indian: ["asia", "melodic intimate"],
  "middle east": ["middle east", "dance"],
  irish: ["europe", "dance"],
  korean: ["asia", "driving ritual"],
  medieval: ["europe", "dance march"],
  guinea: ["africa", "dance driving"],
  yoruba: ["africa", "melodic dance"],
  havana: ["americas", "dance"],
  rio: ["americas", "dance driving"],
  andalusia: ["europe", "dry intimate"],
  japanese: ["asia", "driving cinematic"],
  parlour: ["europe", "quiet intimate dry"],
  "early electric": ["americas", "electronic dry"],
  carpathian: ["europe", "dance"],
  "river crossing": ["world mixes", "dark cinematic"],
  "north by east": ["world mixes", "dark cinematic"],
  atlantic: ["world mixes", "dance"],
  "silk road": ["world mixes", "driving"],
  "quiet table": ["world mixes", "quiet intimate"],
  "iron weather": ["hybrid", "dark metal cinematic"],
  "glass skins": ["hybrid", "bright strange"],
  "silk machines": ["hybrid", "electronic melodic"],
  "rust and bark": ["hybrid", "dark strange"],
  "porcelain rain": ["hybrid", "bright quiet"],
  "deep machine": ["hybrid", "dark electronic"],
  "carnival engine": ["hybrid", "dance electronic"],
  "temple machine": ["hybrid", "ritual cinematic electronic"],
  "fog drums": ["hybrid", "dark quiet cinematic"],
  "slow weather": ["in motion", "dark cinematic swells"],
  wildfire: ["in motion", "driving cinematic swells"],
  "running back": ["in motion", "strange reversed"],
  "stuck disc": ["in motion", "strange electronic"],
  "breathing machines": ["in motion", "electronic strange"],
  "every stroke new": ["in motion", "strange"],
  "in one key": ["in motion", "melodic tuned"],
  "walking round you": ["in space", "driving"],
  "echo across": ["in space", "cinematic"],
  "drums in the pit": ["in space", "dark cinematic"],
  "in the middle": ["in space", "intimate"],
  "rain on the roof": ["in space", "quiet"],
};
/* what a rhythm is for, from its story */
const USE = {
  dance:
    "Baladi|Sa‘idi|Wahda w-nuss|Malfuf|Nawari|Khaliji|Fox|Arabic rumba|Moroccan sha‘bi|Çiftetelli|Laz|Karşılama|Zeybek|Persian six|Paidushko|Rachenitsa|Kalamatianos|Čoček|Kopanitsa|Krivo horo|Buchimish|Kuku|Makru|Djole|Dununba|Gahu|Soukous|Habanera|Son clave 3-2|Son clave 2-3|Rumba clave|Son montuno|Tumbao|Cumbia|Samba|Batucada|Candombe|Keherwa|Gutgeori|Bulería|Tangos|Krakowiak|Mazurka|Tiriba|Türk aksağı|Fallahi",
  ritual: "Ayyub|Hacha‘|Soli|Tiriba|Kakilambe|Gutgeori|Adi tala|Djole|Matsuri|Standard bell",
  procession: "Zaffa|Lamba|Sofa|Batucada|Candombe|Matsuri",
  classical:
    "Masmudi kabir|Sudasi|Sama‘i darij|Dawr hindi|Nawakht|Aqsaq|Aqsaq, second form|Jurjina|Sama‘i thaqil|Mudawwar shami|‘Awis|Das‘a kabir|Mudawwar masri|Dharafat|Murabba‘|Muhajjar|Mukhammas|Nawakht hindi|Khosh rang|Fakhit|Btayhi|Insiraf|Khlas|Yürük semai|Khafif-e ramal|Tintal|Dadra|Rupak|Jhaptal|Dipchandi|Ektal|Adi tala|Mazurka",
  songs:
    "Wahda|Maqsum|Karachi|Venda clapping|Aka necklace|Keherwa|Dadra|Dipchandi|Ektal|Semachi|Jajinmori|Eotmori|Soleá|Siguiriya|Bossa nova|Masmudi kabir",
  work: "Kassa|Kuku|Sunu|Fallahi|Sinte",
  popular:
    "Maqsum|Malfuf|Fox|Arabic rumba|Moroccan sha‘bi|Čoček|Soukous|Tresillo|Son montuno|Tumbao|Cumbia|Bossa nova|Samba|Batucada|Keherwa|Wahda saghira",
};
for (const k in USE) USE[k] = new Set(USE[k].split("|"));
/* in two and four, in three, or uneven, from how it is written down */
function metreOf(m) {
  const as = m
      .match(/as ([\d+]+)/)?.[1]
      .split("+")
      .map(Number),
    n = +m.match(/^\d+/)[0];
  if (as && new Set(as).size === 1) return as[0] % 3 ? "in two and four" : "in three";
  if ([2, 4, 8, 16].includes(n)) return "in two and four";
  if ([3, 6, 12].includes(n) || (n === 24 && !as)) return "in three";
  return "uneven";
}
