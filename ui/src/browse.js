/* perkiestra: the preset browser. one and the same for ensembles, rhythms and drums, after the one in syntkiestra.
   part of app.js, put in its place by tools/build_ui.py. What comes with the plugin cannot be changed, thrown away or written over: only what is yours can. */

const CATCOL = {
  europe: "--c3",
  asia: "--c5",
  "middle east": "--c8",
  africa: "--c7",
  americas: "--c1",
  "world mixes": "--c2",
  hybrid: "--c6",
  "in motion": "--c4",
  "in space": "--c2",
  "arab world": "--c8",
  "north africa": "--c8",
  "turkey and persia": "--c5",
  balkans: "--c3",
  "west africa": "--c7",
  "central and south africa": "--c7",
  "big drums": "--c7",
  "stick drums": "--c8",
  "hand drums": "--c1",
  "frame drums": "--c2",
  "cymbals, gongs": "--c4",
  "small percussion": "--c6",
};
/* names are the same whether they are written large or small, and with or without accents */
const sameName = (a, b) => plainText(a) === plainText(b),
  isMine = {
    e: (n) => own.some((o) => sameName(o[0], n)),
    r: (n) => RYS.some((o) => sameName(o.name, n)),
    d: (n) => LEARN.some((id) => sameName(D[id].n, n)),
  },
  isFactory = {
    e: (n) => ENS.some((o) => sameName(o[0], n)),
    r: (n) => WORLD.some((o) => sameName(o[0], n)),
    d: (n) => FACTORY.some((id) => sameName(D[id].n, n)),
  };

/* ---------- what there is ---------- */
/* n: name. cat: where it stands. more: other places it stands. tags. use: choose it */
/* what came with the plugin. D also holds drums that were saved over, so that undo finds them */
const FACTORY = Object.keys(D),
  shelfIds = () => [...LEARN, ...FACTORY];
const uniq = (L) => [...new Set(L.filter(Boolean))];
function ensembleItem(q) {
  const mineQ = own.includes(q),
    t = mineQ ? null : ENSTAG[q[0]],
    seats = q[2],
    dr = seats.map((s) => DRUMTAG[s[0]]).filter(Boolean),
    all = seats.reduce((a, s) => a + s[1], 0),
    has = (w, share = 0.5) => dr.length && dr.filter((d) => d[2].split(" ").includes(w)).length / dr.length >= share,
    kinds = uniq(dr.map((d) => d[0])),
    set = q[4]?.p || q[3] || {},
    from = mineQ ? null : t?.[0] || "hybrid";
  return {
    kind: "e",
    key: q[0],
    n: q[0],
    cat: from || "yours",
    mine: mineQ,
    tags: uniq([
      ...(t?.[1].split(" ") || []),
      all <= 3 ? "small" : all >= 9 ? "large" : "",
      has("hands", 0.7) ? "hands" : has("sticks", 0.7) ? "sticks" : "",
      has("low", 0.6) ? "low" : has("high", 0.6) ? "high" : "",
      kinds.length === 1 ? kinds[0] : "",
      (set.char ?? 0.5) > 0.55 ? "electronic" : "",
      (q[4]?.mods || q[5]?.mods || []).some(Boolean) ? "moving" : "",
    ]),
    q,
    use: () => {
      hushTaste();
      load(q);
      say(q[0] + ": " + seats.map((s) => D[s[0]]?.n || "a drum").join(", "));
    },
    taste: () => tasteEnsemble(q),
    text: "",
    facts: [["players", all]],
  };
}
function rhythmItem(w) {
  const t = TEMPO[w[0]],
    mid = t ? (t[0] + t[1]) / 2 : 104,
    q = parts(w),
    per = PER[w[4]],
    beats = q.len / per,
    n = q.lines.reduce((a, [, l]) => a + l.length, 0) / Math.max(1, q.lines.length) / beats,
    m = metreOf(w[3]),
    lil = LILT.some((l) => l.of?.includes(w[0]));
  return {
    kind: "r",
    key: w[0],
    n: w[0],
    cat: w[2].toLowerCase(),
    more: [m],
    tags: uniq([
      ...Object.keys(USE).filter((k) => USE[k].has(w[0])),
      m,
      /3\+3\+2/.test(w[3]) ? "3+3+2" : "",
      w[4] === "t" ? "triplet" : "",
      mid < 88 ? "slow" : mid > 122 ? "fast" : "medium",
      n < 1.3 ? "sparse" : n > 2.6 ? "busy" : "",
      q.lines.length > 2 ? "several parts" : "",
      beats > 8 ? "long" : "",
      lil ? "own groove" : "",
    ]),
    q: w,
    use: () => (hushTaste(), browse.only >= 0 ? useRhythm(w, browse.only) : useRhythm(w)),
    taste: () => tasteRhythm(w[0]),
    text: w[6] + (lil ? " " + LILT.find((l) => l.of?.includes(w[0])).i : ""),
    facts: [
      ["from", w[1].toLowerCase()],
      ["metre", w[3]],
      ["tempo", t ? t[0] + " to " + t[1] + " bpm" : ""],
      ["strokes after", SRC[w[7]] || ""],
    ],
  };
}
function myRhythm(q) {
  const w = q.rh && WORLD.find((x) => x[0] === q.rh);
  return {
    kind: "r",
    key: q.name,
    n: q.name,
    cat: "yours",
    mine: true,
    tags: w ? rhythmItem(w).tags.filter((t) => t !== "own groove") : [],
    q,
    use: () => (hushTaste(), browse.only >= 0 ? useRhythm(q, browse.only) : useRhythm(q)),
    taste: () => tasteRhythm(q),
    text: "",
    facts: [
      ["began as", q.rh || "an empty pattern"],
      ["tempo", q.bpm ? Math.round(q.bpm) + " bpm" : ""],
    ],
  };
}
function drumItem(id, open) {
  const d = D[id],
    t = DRUMTAG[id],
    mineQ = LEARN.includes(id),
    w = d.w,
    kind = t?.[0] || "yours";
  const f = Math.min(...d.b.map((b) => b.f0));
  return {
    kind: "d",
    key: id,
    n: d.n,
    id,
    cat: mineQ ? "yours" : kind,
    more: t ? (t[1] === "everywhere" ? ["europe", "asia", "middle east", "africa", "americas"] : t[1].split(" ").map(tagSay)) : [],
    mine: mineQ,
    tags: t
      ? uniq(t[2].split(" "))
      : uniq([w ? "workshop" : "recorded", w?.r.shape, f < 110 ? "low" : f > 240 ? "high" : "", d.jn ? "jingles" : "", d.wn ? "wires" : ""]),
    use: () => (open ? open(id) : putDrum(id)),
    taste: () => tasteDrum(id),
    text:
      d.is +
      (d.how === "m"
        ? ". fitted to recordings of the real one."
        : d.how === "r"
          ? ". fitted to recordings of its closest relatives."
          : d.how === "t" || w
            ? ""
            : ". an estimate: no recording of it yet."),
    facts: [
      ["from", w ? "the workshop" : mineQ ? "a recording" : d.of],
      ["strokes", d.s.map((s) => s.n).join(", ")],
    ],
  };
}
const SHELF = {
  e: {
    title: "ensembles",
    all: () => [...own.map(ensembleItem), ...ENS.map(ensembleItem)],
    heads: [
      ["traditional", ["europe", "asia", "middle east", "africa", "americas"]],
      ["new", ["world mixes", "hybrid", "in motion", "in space"]],
    ],
    now: () => strip(S.name),
  },
  r: {
    title: "rhythms",
    all: () => [...RYS.map(myRhythm), ...WORLD.map(rhythmItem)],
    heads: [
      [
        "from",
        ["arab world", "north africa", "turkey and persia", "balkans", "europe", "west africa", "central and south africa", "americas", "asia"],
      ],
      ["metre", ["in two and four", "in three", "uneven"]],
    ],
    now: () => strip(patName()),
  },
  d: {
    title: "drums",
    all: () => shelfIds().map((id) => drumItem(id)),
    heads: [
      ["kind", ["big drums", "hand drums", "stick drums", "frame drums", "cymbals, gongs", "small percussion"]],
      ["from", ["europe", "asia", "middle east", "africa", "americas"]],
    ],
    now: () => "",
  },
};
SHELF.w = {
  ...SHELF.d,
  title: "open a drum in the workshop",
  all: () => SHELF.d.all().flatMap((x) => (openable(x.id) ? [drumItem(x.id, openDrum)] : [])),
  now: () => (W1().src && D[W1().src]?.n) || "",
};
/* rhythms that suit the drums on the stage come first. an ensemble of your own asks its drums where they are from */
function suits() {
  const L = FITS[strip(S.name)];
  if (L) return new Set(L);
  const votes = {};
  for (const s of S.seats)
    for (const e in FITS) {
      const q = ENS.find((x) => x[0] === e);
      if (q?.[2].some((x) => x[0] === s.id)) votes[e] = (votes[e] || 0) + 1 / q[2].length;
    }
  return new Set(
    Object.entries(votes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .flatMap(([e]) => FITS[e]),
  );
}
const plainText = (x) =>
  x
    .toLowerCase()
    .normalize("NFD")
    .replace(/ł/g, "l")
    .replace(/[\u0300-\u036f‘’']/g, "");
/* what is asked for in every kind of list */
const ASK = { e: { cat: "all", q: "", tags: new Set() }, r: { cat: "all", q: "", tags: new Set() }, d: { cat: "all", q: "", tags: new Set() } };
ASK.w = { cat: "all", q: "", tags: new Set() };
function pickOut(items, ask, kind, but) {
  const w = plainText(ask.q.trim()).split(/\s+/).filter(Boolean),
    fit = kind === "r" && ask.cat === "suits" ? suits() : null;
  const L = items.filter((x) => {
    if (but !== "cat") {
      if (
        ask.cat === "favourites"
          ? !FAV[x.kind].includes(x.key)
          : ask.cat === "yours"
            ? !x.mine
            : fit
              ? !fit.has(x.key)
              : ask.cat !== "all" && x.cat !== ask.cat && !x.more?.includes(ask.cat)
      )
        return false;
    }
    if (but !== "tags") for (const t of ask.tags) if (!x.tags.includes(t)) return false;
    if (!w.length) return true;
    const h = (x.hay ??= plainText([x.n, x.cat, ...(x.more || []), ...x.tags.map(tagSay), x.text, ...x.facts.map((f) => f[1])].join(" ")));
    return w.every((t) => h.includes(t));
  });
  if (!w.length) return L;
  /* what is called that comes before what only mentions it */
  const all = w.join(" "),
    rank = (x) => {
      const n = plainText(x.n);
      return n === all
        ? 0
        : n.startsWith(all)
          ? 1
          : w.every((t) => n.includes(t))
            ? 2
            : w.every((t) => (x.cat + " " + x.tags.join(" ")).includes(t))
              ? 3
              : 4;
    };
  return L.map((x, i) => [rank(x), i, x])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map((q) => q[2]);
}
/* for the arrows beside a name: what the browser shows, or everything if what is loaded is not among it */
function browseList(kind) {
  const items = SHELF[kind].all(),
    L = pickOut(items, ASK[kind], kind);
  return L.some((x) => x.n === SHELF[kind].now()) ? L : items;
}

/* ---------- the list itself ---------- */
/* box: where it goes. o.close: it lies over the window and can be closed. o.info: a column that tells more */
function makeBrowser(box, kind, o = {}) {
  const ask = ASK[kind],
    K = SHELF[kind],
    head = el("div", "bh"),
    inp = el("input"),
    tagsB = el("div", "btags"),
    cats = el("div", "bcats scr"),
    list = el("div", "blist scr"),
    info = el("div", "binfo scr"),
    count = el("small", "bcount");
  let items = [],
    shown = [],
    at = -1;
  inp.type = "text";
  inp.placeholder = "search " + (kind === "w" ? "drums" : K.title);
  inp.spellcheck = false;
  inp.autocomplete = "off";
  inp.setAttribute("aria-label", inp.placeholder);
  inp.dataset.i = "a name, a place, a tag. several words narrow it down";
  const title = el("b", "btitle", o.title || K.title);
  head.append(title, inp, count);
  if (o.close) {
    const x = el("button", "chip", "close");
    x.onclick = o.close;
    head.append(x);
  }
  box.classList.add("browser");
  box.classList.toggle("noinfo", !o.info);
  box.replaceChildren(head, tagsB, cats, list);
  if (o.info) box.append(info);
  const reset = () => {
    ask.q = inp.value = "";
    ask.tags.clear();
    ask.cat = "all";
    draw();
  };
  function draw(keep) {
    items = K.all();
    shown = pickOut(items, ask, kind);
    if (kind === "r" && ask.cat === "all" && !ask.q && !ask.tags.size) {
      const s = suits();
      shown = [...shown.filter((x) => s.has(x.key)), ...shown.filter((x) => !s.has(x.key))];
      shown.fit = s;
    }
    if (inp.value !== ask.q) inp.value = ask.q;
    count.textContent = shown.length + " of " + items.length;
    drawCats();
    drawTags();
    drawList(keep);
  }
  function drawCats() {
    const base = pickOut(items, ask, kind, "cat"),
      n = (c) => pickOut(base, { cat: c, q: "", tags: new Set() }, kind).length,
      row = (c, name = c) => {
        const k = n(c),
          b = el("button", (ask.cat === c ? "on" : "") + (k ? "" : " none"));
        b.style.setProperty("--c", CATCOL[c] ? `var(${CATCOL[c]})` : "var(--faint)");
        b.append(el("i", "dot"), el("span", "", name), el("small", "", k));
        b.onclick = () => {
          ask.cat = ask.cat === c && c !== "all" ? "all" : c;
          draw();
        };
        return b;
      };
    const L = [row("all"), row("favourites"), row("yours")];
    if (kind === "r") L.push(row("suits", "suits these drums"));
    for (const [h, cs] of K.heads) L.push(el("h3", "", h), ...cs.map((c) => row(c)));
    const top = cats.scrollTop;
    cats.replaceChildren(...L);
    cats.scrollTop = top;
  }
  function drawTags() {
    /* only tags that would still leave something, the most common first */
    const n = {};
    for (const x of shown) for (const t of x.tags) n[t] = (n[t] || 0) + 1;
    const L = [
      ...ask.tags,
      ...Object.keys(n)
        .filter((t) => !ask.tags.has(t) && n[t] < shown.length)
        .sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1)),
    ].slice(0, o.tags || 16);
    tagsB.replaceChildren(
      ...L.map((t) => {
        const b = el("button", ask.tags.has(t) ? "on" : "", tagSay(t));
        b.setAttribute("aria-pressed", ask.tags.has(t));
        b.onclick = () => {
          if (ask.tags.has(t)) ask.tags.delete(t);
          else ask.tags.add(t);
          draw();
        };
        return b;
      }),
    );
    if (ask.tags.size || ask.q || ask.cat !== "all") {
      const b = el("button", "clear", "clear");
      b.onclick = reset;
      tagsB.append(b);
    }
  }
  function drawList(keep) {
    const top = list.scrollTop,
      now = K.now();
    if (!keep) at = shown.findIndex((x) => x.n === now);
    list.replaceChildren(
      ...shown.map((x, i) => {
        const b = el("div", "bi" + (x.n === now ? " now" : "") + (i === at ? " at" : ""));
        b.setAttribute("role", "button");
        b.tabIndex = -1;
        star(b, x.kind, x.key);
        const nm = el("span", "nm");
        if (x.id) nm.append(icon(x.id));
        nm.append(x.n);
        b.append(nm);
        if (shown.fit?.has(x.key)) b.append(el("em", "", "suits these drums"));
        b.append(el("small", "", x.mine ? "yours" : kind === "r" ? x.facts[0][1] : x.cat));
        b.onpointerenter = () => tell1(x);
        b.onclick = () => choose(i);
        if (o.close)
          b.ondblclick = () => {
            o.close();
          };
        if (o.drag) o.drag(b, x);
        taste(b, x.taste);
        return b;
      }),
    );
    if (!shown.length) {
      const p = el(
        "p",
        "hd",
        ask.cat === "yours"
          ? "nothing of your own yet. save one and it stands here"
          : ask.cat === "favourites"
            ? "no favourites yet. click a star"
            : "nothing like that",
      );
      list.append(p);
    }
    list.scrollTop = keep ? top : 0;
    if (!keep && at > 3) list.children[at]?.scrollIntoView({ block: "center" });
    tell1(shown[at] || shown[0]);
  }
  function choose(i) {
    const x = shown[i];
    if (!x) return;
    at = i;
    [...list.children].forEach((b, k) => b.classList.toggle("at", k === i));
    x.use();
    const now = K.now();
    [...list.children].forEach((b, k) => b.classList.toggle("now", shown[k]?.n === now));
    tell1(x);
  }
  let told = null;
  function tell1(x) {
    told = x;
    if (!o.info) return;
    if (!x) return info.replaceChildren();
    const L = [el("h2", "", x.n)],
      where = el("p", "bwhere", x.mine ? "yours" : x.cat);
    where.style.setProperty("--c", CATCOL[x.cat] ? `var(${CATCOL[x.cat]})` : "var(--dim)");
    L.push(where);
    if (x.kind === "e") {
      const w = el("div", "bseats");
      for (const s of x.q[2]) {
        const r = el("span");
        r.append(D[s[0]] ? icon(s[0]) : "", (s[1] > 1 ? s[1] + " " : "") + (D[s[0]]?.n || "a drum"));
        w.append(r);
      }
      L.push(w);
    }
    if (x.text) L.push(el("p", "btext", x.text));
    const f = el("dl");
    for (const [k, v] of x.facts) if (v) f.append(el("dt", "", k), el("dd", "", String(v)));
    L.push(f);
    const fit = x.kind === "e" && FITS[x.n];
    if (fit) {
      const w = el("div", "bfit");
      w.append(el("small", "", "rhythms that suit it"));
      for (const n of fit) {
        const b = el("button", "chip", n);
        b.dataset.i = "take this rhythm";
        b.onclick = () => rhythm(n);
        taste(b, () => tasteRhythm(n));
        w.append(b);
      }
      L.push(w);
    }
    const t = el("div", "btags in");
    for (const q of x.tags) {
      const b = el("button", ask.tags.has(q) ? "on" : "", tagSay(q));
      b.onclick = () => {
        if (ask.tags.has(q)) ask.tags.delete(q);
        else ask.tags.add(q);
        draw();
      };
      t.append(b);
    }
    L.push(t);
    const c = el("div", "chips");
    if (o.close) {
      const b = el("button", "chip main", kind === "w" ? "open" : "load");
      b.onclick = () => {
        x.use();
        o.close();
      };
      c.append(b);
    }
    if (x.mine) c.append(...mineButtons(x, () => draw(true)));
    L.push(c);
    info.replaceChildren(...L);
  }
  inp.oninput = () => {
    ask.q = inp.value;
    draw();
    if (ask.q) at = -1;
  };
  inp.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      if (ask.q) {
        ask.q = inp.value = "";
        draw();
      } else (o.close || (() => inp.blur()))();
    } else if (e.key === "Enter") {
      choose(at < 0 ? 0 : at);
      o.close?.();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const i = clamp(at + (e.key === "ArrowDown" ? 1 : -1), 0, shown.length - 1);
      /* in a list of presets every step loads. among drums it only moves: they would pile up on the stage */
      if (kind === "d") {
        at = i;
        [...list.children].forEach((b, k) => b.classList.toggle("at", k === i));
        tell1(shown[i]);
      } else choose(i);
      list.children[i]?.scrollIntoView({ block: "nearest" });
    }
  };
  return { draw, focus: () => (inp.focus(), inp.select()), title: (t) => (title.textContent = t), reset };
}
/* rename and delete, for what is yours. deleting asks once more on the button itself */
function mineButtons(x, done) {
  const r = el("button", "chip", "rename"),
    z = el("button", "chip", "delete");
  r.onclick = () =>
    askName(r, x.n, (n) => {
      rename(x, n);
      done();
    });
  let sure = false;
  z.onclick = () => {
    if (!sure) {
      sure = true;
      z.textContent = "really delete?";
      z.classList.add("warn");
      setTimeout(() => {
        sure = false;
        z.textContent = "delete";
        z.classList.remove("warn");
      }, 2600);
      return;
    }
    if (drop(x)) done();
  };
  return [r, z];
}
const favMove = (k, a, b) => {
  const L = FAV[k],
    i = L.indexOf(a);
  if (i < 0) return;
  if (b === null) L.splice(i, 1);
  else L[i] = b;
  Host.keep("fav", FAV);
};
function rename(x, to) {
  to = freeName(x.kind, to, x.n);
  if (x.kind === "e") {
    if (strip(S.name) === x.n) S.name = S.name.replace(x.n, to);
    x.q[0] = to;
    if (x.q[4]) x.q[4].name = to;
    Host.keep("own", own);
    favMove("e", x.n, to);
    $("ename").textContent = S.name;
  } else if (x.kind === "r") {
    for (const P of S.pats) if (P.own?.name === x.n) P.own.name = to;
    x.q.name = to;
    Host.keep("rhythms", RYS);
    favMove("r", x.n, to);
    seqUI();
  } else {
    D[x.id].n = to;
    if (D[x.id].w) D[x.id].w.name = to;
    if (S.work && S.work.name === x.n) S.work.name = to;
    keepLearned();
    all();
  }
  say("it is called " + to + " now");
}
function drop(x) {
  if (x.kind === "e") {
    own.splice(own.indexOf(x.q), 1);
    Host.keep("own", own);
    favMove("e", x.n, null);
  } else if (x.kind === "r") {
    RYS.splice(RYS.indexOf(x.q), 1);
    Host.keep("rhythms", RYS);
    favMove("r", x.n, null);
  } else {
    const at = S.seats.filter((s) => [s.id, s.skin, s.stroke, s.extra].includes(x.id));
    if (at.length) {
      say(x.n + " is on the stage. take it off first");
      return false;
    }
    LEARN.splice(LEARN.indexOf(x.id), 1);
    keepLearned();
    favMove("d", x.id, null);
    if (S.morph.one) for (const k in S.morph.one) if (S.morph.one[k] === x.id) delete S.morph.one[k];
    delete D[x.id];
    leUI();
    libUI();
  }
  say(x.n + " is gone");
  return true;
}

/* ---------- names: what comes with the plugin is never written over ---------- */
/* a name nobody has. mine: the key of what may keep it, because it is the same thing */
function freeName(kind, n, mine) {
  const taken = (q) => isFactory[kind](q) || (isMine[kind](q) && !(mine && sameName(q, mine)));
  if (!taken(n)) return n;
  const b = n.replace(/ \d+$/, "");
  let i = 2;
  while (taken(b + " " + i)) i++;
  return b + " " + i;
}
/* the little box that asks for a name. one of yours with that name is replaced, one from the factory makes the name move on by a number */
function saveAs(kind, from, was, keep) {
  /* what is replaced keeps the spelling it has */
  const yours = (n) => {
      const L = kind === "e" ? own.map((o) => o[0]) : kind === "r" ? RYS.map((o) => o.name) : LEARN.map((id) => D[id].n);
      return L.find((q) => sameName(q, n));
    },
    first = yours(was) || freeName(kind, was.toLowerCase() || "mine 1");
  askName(
    from,
    first,
    (n) => keep(yours(n) || freeName(kind, n)),
    "save",
    (n) => (!n ? "" : yours(n) ? "replaces yours" : isFactory[kind](n) ? "that one comes with perkiestra. yours will be " + freeName(kind, n) : ""),
  );
}

/* ---------- over the window: ensembles, rhythms, and drums for the workshop ---------- */
let over = null;
const overs = {};
function browse(kind, q = {}) {
  if (over === kind) return closeBrowse();
  closeBrowse();
  hushTaste();
  closeMenu();
  browse.only = q.only ?? -1;
  const b = $("browse");
  if (!overs[kind]) {
    const d = el("div", "bover");
    overs[kind] = { d, b: makeBrowser(d, kind, { info: true, close: closeBrowse }) };
  }
  b.replaceChildren(overs[kind].d);
  b.hidden = false;
  over = kind;
  overs[kind].b.title(browse.only >= 0 ? "a rhythm for " + seatName(S.seats[browse.only]) : SHELF[kind].title);
  overs[kind].b.draw();
  overs[kind].b.focus();
  document.body.classList.add("browsing");
}
browse.only = -1;
function closeBrowse() {
  if (!over) return;
  over = null;
  hushTaste();
  $("browse").hidden = true;
  document.body.classList.remove("browsing");
  document.activeElement?.blur?.();
}
document.addEventListener("pointerdown", (e) => {
  if (over && !e.target.closest("#browse,#ename,#rname,#nbox,#wname,#cmenu,#eprev,#enext,#rprev,#rnext,#undo,#redo,#play,#stop,#keys,footer"))
    closeBrowse();
});

/* ---------- drums, on and off the stage ---------- */
/* where the next one goes, or which one it takes the place of */
let dropAt = null,
  swapAt = -1;
function putDrum(id, spot) {
  hushTaste();
  if (swapAt >= 0 && S.seats[seatAt(swapAt)]) {
    const s = S.seats[seatAt(swapAt)];
    const was = seatVal({ id: s.id, skin: s.skin }, "odd");
    s.id = id;
    if (Math.abs((s.odd ?? was) - was) < 1e-3) delete s.odd;
    delete s.skin;
    delete s.stroke;
    delete s.extra;
    S.sel = S.seats.indexOf(s);
    dirty();
    all();
    touched();
    setTimeout(() => strike(S.sel, 0, 0.8), 120);
    return;
  }
  if (S.seats.length >= 8) {
    say("the stage is full: eight drums. remove one first");
    return;
  }
  const at = spot || dropAt,
    n = S.seats.length,
    s = newSeat(id, 1, [-0.6, 0.6, -0.3, 0.3, 0, -0.8, 0.8, 0.15][n], 5 + (n % 3), asLoud());
  if (at) {
    s.a = at.a;
    s.d = at.d;
  }
  const k = put(s);
  dropAt = null;
  dirty();
  all();
  touched();
  libTitle();
  setTimeout(() => strike(k, 0, 0.8), 120);
}
function removeDrum(i = S.sel) {
  if (S.seats.length < 2) {
    say("one drum has to stay");
    return;
  }
  const n = seatName(S.seats[i]);
  S.seats.splice(i, 1);
  S.sel = clamp(S.sel > i ? S.sel - 1 : S.sel, 0, S.seats.length - 1);
  swapAt = -1;
  dirty();
  all();
  touched();
  libTitle();
  say(n + " has left the stage. undo brings it back");
}
function doubleDrum(i) {
  if (S.seats.length >= 8) {
    say("the stage is full: eight drums. remove one first");
    return;
  }
  const s = clone(S.seats[i]);
  s.a = ((s.a + 12 + 540) % 360) - 180;
  s.seed = 1 + Math.floor(Math.random() * 9000);
  put(s);
  dirty();
  all();
  touched();
}
/* the drum collection beside the stage */
const drumBox = makeBrowser($("lib"), "d", {
  title: "add a drum",
  tags: 9,
  drag: (b, x) => {
    b.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest(".fav")) return;
      const x0 = PX(e),
        y0 = PY(e);
      let g = null;
      const mv = (q) => {
          if (!g && Math.hypot(PX(q) - x0, PY(q) - y0) < 6) return;
          if (!g) {
            hushTaste();
            g = el("div", "ghost");
            g.append(icon(x.id), x.n);
            $("plug").append(g);
          }
          g.style.left = PX(q) + 10 + "px";
          g.style.top = PY(q) + 8 + "px";
          view.drop = stageAt(q);
          wake();
        },
        up = (q) => {
          removeEventListener("pointermove", mv);
          removeEventListener("pointerup", up);
          removeEventListener("pointercancel", up);
          if (!g) return;
          g.remove();
          view.drop = null;
          wake();
          /* the click that follows is not meant */
          b.addEventListener("click", (c) => (c.stopImmediatePropagation(), c.preventDefault()), { capture: true, once: true });
          setTimeout(() => b.isConnected && b.replaceWith(b.cloneNode(true)), 0);
          const at = q.type === "pointerup" && stageAt(q);
          if (at) {
            swapAt = -1;
            putDrum(x.id, at);
          }
          drumBox.draw(true);
        };
      addEventListener("pointermove", mv);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
  },
});
/* the place on the stage under the pointer */
function stageAt(e) {
  const c = $("stage"),
    r = R(c),
    x = PX(e) - r.left,
    y = PY(e) - r.top;
  if (x < 0 || y < 0 || x > r.width || y > r.height) return null;
  const G = geo(r.width, r.height);
  if (x > G.w) return null;
  const mx = (x - G.x0) / G.k,
    my = (G.y0 - y) / G.k;
  return { x, y, a: +((Math.atan2(mx, my) * 180) / Math.PI).toFixed(1), d: +clamp(Math.hypot(mx, my), 0.5, 16).toFixed(2) };
}
function libTitle() {
  const full = S.seats.length >= 8;
  drumBox.title(
    swapAt >= 0 && S.seats[seatAt(swapAt)]
      ? "in place of " + shortName(S.seats[seatAt(swapAt)])
      : full
        ? "the stage is full"
        : dropAt
          ? "add it here"
          : "add a drum",
  );
  view.drop = dropAt;
  wake();
}
const libUI = () => {
  drumBox.draw(true);
  libTitle();
};
/* the collection for one spot, or for one drum that is to go */
function collection(at, swap = -1) {
  dropAt = at;
  swapAt = swap;
  view_("sound");
  page("ensemble");
  libTitle();
  drumBox.focus();
}
const view_ = (v) => S.view !== v && turnTo(v);
function stageMenu(e, hit) {
  const at = stageAt(e);
  if (!hit) {
    if (at) collection(at);
    return;
  }
  const i = hit.i,
    s = S.seats[i];
  pickSeat(i);
  pop(
    e,
    [
      ["swap for another", () => collection(null, s.o), "choose from the collection what stands here instead. place, loudness and rhythm stay"],
      ["duplicate", () => doubleDrum(i)],
      [s.mute ? "unmute" : "mute", () => $("mute").click()],
      [s.solo ? "solo off" : "solo", () => $("solo").click()],
      ["a rhythm for this drum", () => (view_("seq"), browse("r", { only: i }))],
      [
        "open in the workshop",
        () => (openable(s.id) ? (openDrum(s.id), page("make")) : say("this one was taught from a recording. the workshop cannot open it")),
      ],
      ["remove", () => removeDrum(i), "the delete key does the same"],
      ...keysMenu(i),
    ],
    seatName(s),
  );
}
function openDrum(id) {
  hushTaste();
  S.work = sheetOf(id);
  for (const f of extraUI) f();
  touched();
  if (S.page === "make" && !(S.playing && state >= 2)) setTimeout(() => benchHit(0, 0.8), 140);
}
