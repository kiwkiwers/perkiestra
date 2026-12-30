/* part of app.js, put in its place by tools/build_ui.py: the modulators, in a panel at the right edge of the window.
   Round and bright is a modulator, square is a drum. Closed, the panel is a row of badges in the margin; open, the window is wider and everything about them is there.
   A badge can be carried onto any control, on any page. A control that is moved wears the badge, shows how far it goes and where it is right now. */

const MCOL = ["#e0b36a", "#7cc9b5", "#8db4ea", "#e5937f", "#bfa2e6", "#cfce74", "#e29bbf", "#9ccb82"],
  PANEL = 300;
const blend = (a, b, x) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * x + parseInt(b.slice(i, i + 2), 16) * (1 - x))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
MCOL.forEach((c, i) => {
  document.documentElement.style.setProperty("--m" + i, c);
  document.documentElement.style.setProperty("--n" + i, blend(c, "#2c2f32", 0.5));
});
/* which way it can go: from the middle both ways, or only up */
const BOTH = new Set([1, 2, 3, 6]);
/* everything that can be moved, in groups, and the page where its control is */
const DGROUPS = [
    ["place", ["volume", "pan", "direction", "distance", "height", "reverb send"]],
    ["the stroke", ["pitch", "attack", "sustain", "decay", "damping", "strike position", "stick hardness", "noise", "resonance", "variation"]],
    ["tone", ["silk or rust", "wool or porcelain", "polyester or bark", "character", "crossfade", "morph"]],
    ["effects", ["drive", "crush", "stutter", "spring reverb", "reverse", "reverse length"]],
    ["players", ["player timing", "player tone", "player spacing", "roll depth", "roll sync", "roll speed"]],
    ["rhythm", ["dynamics", "density", "ghost notes", "humanize"]],
    ["room", ["reverb", "reverb length", "reverb tone", "reverb distance"]],
    ["you", ["you, sideways", "you, forward", "you, up and down", "you, turning"]],
  ],
  DAT = Object.fromEntries(DEST.map((d, i) => [d[0], i])),
  DPAGE = {
    volume: "mixer",
    "reverb send": "mixer",
    direction: "place",
    distance: "place",
    height: "place",
    pitch: "shape",
    attack: "shape",
    sustain: "shape",
    decay: "shape",
    noise: "shape",
    resonance: "shape",
    "silk or rust": "material",
    "wool or porcelain": "material",
    "polyester or bark": "material",
    crossfade: "synth",
    morph: "morph",
    drive: "effects",
    crush: "effects",
    stutter: "effects",
    "spring reverb": "effects",
    reverse: "effects",
    "reverse length": "effects",
    "player timing": "players",
    "player tone": "players",
    "player spacing": "players",
    "roll depth": "life",
    "roll sync": "life",
    "roll speed": "life",
    density: "seq",
    "ghost notes": "seq",
    humanize: "seq",
    "reverb length": "room",
    "reverb tone": "room",
    "reverb distance": "room",
    "you, sideways": "place",
    "you, forward": "place",
    "you, up and down": "place",
    "you, turning": "place",
  };
const modName = (m) => m + 1 + " " + KIND[S.mods[m].k][0],
  pct = (a) => (a > 0 ? "+" : a < 0 ? MINUS : "") + Math.abs(Math.round(a * 100)) + "%",
  whose = (d, s) => (DEST[d][4] ? "" : s < 0 ? "every drum" : seatAt(s) >= 0 ? shortName(S.seats[seatAt(s)]) : "gone"),
  linkName = (l) => DEST[l.d][0] + (whose(l.d, l.s) ? ", " + whose(l.d, l.s) : ""),
  linksOf = (m) => S.links.filter((l) => l.m === m),
  emptyMod = () => [0, 1, 2, 3, 4, 5, 6, 7].find((i) => !S.mods[i]);

/* ---------- what a control has to do with it ---------- */
/* the thing a control moves and the drum it belongs to. -1: all of them */
function destOf(t) {
  const c = t && CTL.get(t);
  if (!c || c.bench) return null;
  const d = DEST.findIndex((q) => (c.k ? q[5] === c.k : c.eng && q[1] === c.eng));
  if (d < 0) return null;
  const s = DEST[d][4] ? -1 : c.of ? c.of() : S.scope === "one" && SCOPED.has(c.k) ? S.seats[S.sel].o : -1;
  return { d, s, c, t };
}
/* where the control would be if this much came on top. in the units of the engine */
function posWith(c, x) {
  if (c.at) return clamp(c.at(x), 0, 1);
  if (c.k === "char") {
    const y = Math.max(0, getP("char") - 0.5) * 2 + x;
    return y <= 0 ? Math.min(getP("char"), 0.5) : 0.5 + Math.min(1, y) / 2;
  }
  if (c.k) {
    const [lo, hi] = RNG[c.k] || [P[c.k][7] ?? 0, 1];
    return clamp(norm(c.k, clamp(getP(c.k) + x, lo, hi)), 0, 1);
  }
  return clamp(c.get() + x / (c.span || 1), 0, 1);
}
/* what every link brings right now. links are kept as they are, so this stands beside them */
let linkVal = new Map(),
  trail = [];
function heardMods(m) {
  const t = performance.now();
  trail.push([t, m.mv.slice()]);
  while (trail.length && t - trail[0][0] > 4300) trail.shift();
  linkVal = new Map();
  if (m.ml) activeLinks().forEach((l, i) => i < m.ml.length && linkVal.set(l, m.ml[i]));
}

/* ---------- links ---------- */
function addLink(m, d, s, a = 0.5) {
  const have = S.links.find((l) => l.m === m && l.d === d && l.s === s);
  if (have) {
    say(modName(m) + " moves " + linkName(have) + " already, by " + pct(have.a) + ". drag its badge up or down for more or less");
    return have;
  }
  const l = { m, d, s, a };
  S.links.push(l);
  msel = m;
  modsChanged();
  say(modName(m) + " moves " + linkName(l) + " now. drag the round badge on the control up or down for more or less. double-click takes it off");
  return l;
}
function dropLink(l) {
  const k = S.links.indexOf(l);
  if (k < 0) return;
  S.links.splice(k, 1);
  modsChanged();
  say(modName(l.m) + " does not move " + linkName(l) + " any more");
}
/* on and off, for the menu of a control */
function linkTo(m, d, s) {
  const have = S.links.find((l) => l.m === m && l.d === d && l.s === s);
  if (have) dropLink(have);
  else addLink(m, d, s);
}
function addMod(k, at = emptyMod()) {
  if (at === undefined) {
    say("all eight are in use. take one out first");
    return -1;
  }
  S.mods[at] = newMod(k);
  msel = at;
  return at;
}
function removeMod(m) {
  S.links = S.links.filter((l) => l.m !== m);
  S.mods[m] = null;
  if (msel === m) msel = Math.max(0, S.mods.findIndex(Boolean));
  modsChanged();
}
function modsChanged() {
  rebuild();
  modsUI();
  dress();
  touched();
  wake();
}

/* ---------- controls that are moved wear it ---------- */
let dressed = [],
  litMod = -1,
  carrying = null; // what is being carried right now
function badge(m, cls = "mbd") {
  const b = el("button", cls, m + 1);
  b.style.setProperty("--m", `var(--m${m})`);
  b.style.setProperty("--n", `var(--n${m})`);
  return b;
}
function dress() {
  for (const x of dressed) {
    for (const e of x.els) e.remove();
    x.t.classList.remove("moved", "lit");
  }
  dressed = [];
  for (const e of document.querySelectorAll(".can")) e.classList.remove("can");
  const L = activeLinks();
  if (!L.length && !carrying) return;
  for (const t of document.querySelectorAll("#plug [data-ctl]")) {
    if (t.offsetParent === null) continue;
    const q = destOf(t);
    if (!q) continue;
    if (carrying) t.classList.add("can");
    /* its own, those for every drum, and on a control for every drum also those for one of them */
    const mine = L.filter((l) => l.d === q.d && (l.s === q.s || l.s < 0 || q.s < 0));
    if (!mine.length) continue;
    const box = el("span", "mbs"),
      side = t.classList.contains("tile") || t.classList.contains("fader"),
      track =
        t.classList.contains("tile") || t.classList.contains("fader")
          ? t.querySelector(".bar")
          : t.classList.contains("mac")
            ? t.querySelector(".g")
            : t,
      marks = el("span", "mlv" + (side ? " up" : t.classList.contains("mac") ? " mc" : t.classList.contains("hb") ? "" : " fat"));
    for (const l of mine) {
      const b = badge(l.m),
        part = l.s >= 0 && q.s < 0;
      if (part) {
        b.classList.add("part");
        b.style.setProperty("--c", COL[l.s]);
      }
      b.tabIndex = -1;
      b.dataset.i =
        modName(l.m) +
        " moves this" +
        (part ? " for " + whose(l.d, l.s) : "") +
        " by " +
        pct(l.a) +
        ". drag up or down for more or less, click to see it, double-click to take it off";
      b.addEventListener("pointerdown", (e) => howMuch(e, l, b));
      b.addEventListener("pointerenter", () => light(l.m));
      b.addEventListener("pointerleave", () => light(-1));
      b.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        dropLink(l);
      });
      box.append(b);
    }
    const bands = mine.map((l) => {
        const u = el("u", "bn");
        u.style.setProperty("--m", `var(--m${l.m})`);
        marks.append(u);
        return [l, u];
      }),
      tick = el("u", "tk");
    marks.append(tick);
    const lb = t.querySelector(".lb");
    if (t.classList.contains("tile")) t.append(box);
    else if (lb) lb.append(box);
    else if (t.classList.contains("hb")) t.firstChild.after(box);
    else t.append(box);
    if (!lb && !t.classList.contains("hb")) box.classList.add("on1");
    track.append(marks);
    t.classList.add("moved");
    const x = { t, q, mine, bands, tick, side, els: [box, marks] };
    dressed.push(x);
    bandsOf(x);
  }
  light(litMod);
  modsLive();
}
function bandsOf(x) {
  for (const [l, u] of x.bands) {
    const k = S.mods[l.m]?.k,
      A = l.a * DEST[l.d][2],
      a = posWith(x.q.c, BOTH.has(k) ? -Math.abs(A) : 0),
      b = posWith(x.q.c, BOTH.has(k) ? Math.abs(A) : A),
      lo = Math.min(a, b) * 100,
      w = Math.abs(b - a) * 100;
    if (x.side) ((u.style.bottom = lo + "%"), (u.style.height = Math.max(1, w) + "%"));
    else ((u.style.left = lo + "%"), (u.style.width = Math.max(0.7, w) + "%"));
  }
}
/* the moving parts, for every picture of the clock */
function modsLive() {
  for (const x of dressed) {
    let y = 0;
    for (const l of x.mine) if (!(l.s >= 0 && x.q.s < 0)) y += (linkVal.get(l) || 0) * l.a * DEST[l.d][2];
    const p = posWith(x.q.c, y) * 100;
    if (x.side) x.tick.style.bottom = p + "%";
    else x.tick.style.left = p + "%";
  }
  for (const e of $("mods").querySelectorAll("[data-m]")) {
    const m = +e.dataset.m,
      v = mval[m] || 0;
    e.style.setProperty("--v", S.mods[m] ? clamp(BOTH.has(S.mods[m].k) ? 50 + v * 50 : v * 100, 0, 100) + "%" : "0%");
  }
  if (panelOn) for (const f of cardUps) f();
}
/* light up what a modulator moves, and the pages where that is */
function light(m) {
  litMod = m;
  for (const x of dressed) {
    const on = x.mine.some((l) => l.m === m);
    x.t.classList.toggle("lit", on);
    if (on) x.t.style.setProperty("--m", `var(--m${m})`);
  }
  const at = new Set(m < 0 ? [] : linksOf(m).map((l) => DPAGE[DEST[l.d][0]]));
  for (const w of names.children) w.classList.toggle("lit", at.has(w.dataset.of));
  for (const b of tabRow.children)
    b.classList.toggle(
      "lit",
      GROUPS.find((g) => g[0] === b.dataset.g)[2].some(([p]) => at.has(p)),
    );
  $("views").lastElementChild.classList.toggle("lit", at.has("seq"));
  for (const e of $("mods").querySelectorAll(".mcard")) e.classList.toggle("lit", +e.dataset.of === m);
  for (const e of [...names.children, ...tabRow.children, $("views").lastElementChild]) if (m >= 0) e.style.setProperty("--m", `var(--m${m})`);
  wake();
}
/* the badge on a control: up is more, down is less and then the other way round */
function howMuch(e, l, b) {
  if (e.button) return;
  e.preventDefault();
  e.stopPropagation();
  const y0 = e.clientY,
    x0 = e.clientX,
    a0 = l.a,
    id = e.pointerId;
  let moved = false;
  const mv = (q) => {
      if (q.pointerId !== id) return;
      const d = (y0 - q.clientY + (q.clientX - x0) * 0.6) / Z.k;
      if (!moved && Math.abs(d) < 3) return;
      moved = true;
      const a = clamp(a0 + (d / 130) * (q.shiftKey ? 0.25 : 1), -1, 1);
      l.a = Math.abs(a) < 0.015 ? 0 : +a.toFixed(3);
      rebuild();
      for (const x of dressed) if (x.mine.includes(l)) bandsOf(x);
      for (const f of rowUps) f();
      say(modName(l.m) + " moves " + linkName(l) + " by " + pct(l.a));
      wake();
    },
    up = (q) => {
      if (q.pointerId !== id) return;
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      if (moved) {
        dress();
        touched();
      } else {
        msel = l.m;
        if (panelOn) {
          modsUI();
          $("mods").querySelector(`.mcard[data-of="${l.m}"]`)?.scrollIntoView({ block: "nearest" });
        }
      }
    };
  addEventListener("pointermove", mv);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}

/* ---------- carried onto a control. pages open while you hold it over their names ---------- */
/* what: { m } one that is there, or { k } a new one of this kind */
function carryMod(e, what) {
  if (e.button) return;
  const x0 = e.clientX,
    y0 = e.clientY,
    id = e.pointerId,
    color = () => MCOL[what.m ?? emptyMod() ?? 0],
    title = () => KIND[what.m === undefined || !S.mods[what.m] ? (what.k ?? 1) : S.mods[what.m].k][0];
  let g = null,
    over = null, // a control, or what is under the pointer on the stage
    tab = 0,
    last = null;
  const clear = () => {
    over?.t?.classList.remove("over");
    over = null;
    view.aim = null;
  };
  const mv = (q) => {
    if (q.pointerId !== id) return;
    if (!g) {
      if (Math.hypot(q.clientX - x0, q.clientY - y0) < 6) return;
      if (what.m === undefined && emptyMod() === undefined) {
        say("all eight are in use. take one out first");
        return end();
      }
      g = el("div", "ghost round");
      document.body.append(g);
      carrying = what;
      document.body.classList.add("carrying");
      document.documentElement.style.setProperty("--cm", color());
      dress();
    }
    q.preventDefault();
    const u = document.elementFromPoint(q.clientX, q.clientY),
      t = u?.closest("[data-ctl]"),
      pull = u?.closest("#tabs [data-p]") || u?.closest("#tabs [data-g]") || u?.closest("#views [data-v]");
    if (pull !== last) {
      clearTimeout(tab);
      last = pull;
      if (pull) tab = setTimeout(() => (pull.click(), setTimeout(dress, 60)), 320);
    }
    clear();
    const d = destOf(t);
    let word = "";
    if (d) {
      over = d;
      t.classList.add("over");
      word = linkName(d);
    } else {
      const h = u?.id === "stage" ? stageUnder(q) : null,
        s = h ? null : u?.closest("[data-seat]");
      if (s) over = { seat: +s.dataset.seat };
      else if (h?.what === "drum") over = { seat: S.seats[h.i].o };
      else if (h?.what === "up") over = { d: DAT.height, s: S.seats[h.i].o };
      else if (h?.what === "you up") over = { d: DAT["you, up and down"], s: -1 };
      else if (h?.what === "turn") over = { d: DAT["you, turning"], s: -1 };
      else if (h?.what === "you") over = { you: true };
      if (over) {
        word = over.you ? "you" : over.d === undefined ? shortName(S.seats[seatAt(over.seat)]) : linkName(over);
        view.aim = over.you ? "you" : (over.seat ?? over.s);
      }
    }
    g.textContent = title() + (word ? " \u2192 " + word : "");
    g.classList.toggle("yes", !!over);
    g.style.left = q.clientX + 14 + "px";
    g.style.top = q.clientY + 12 + "px";
    say(
      over
        ? over.d !== undefined
          ? "let go, and " + title() + " moves " + word
          : "let go, and choose what of " + word + " it moves"
        : "carry it onto a control, or onto a drum on the stage. hold it over the name of a page to open that page",
    );
    wake();
  };
  const end = () => {
      clearTimeout(tab);
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      if (!g) return;
      g.remove();
      carrying = null;
      document.body.classList.remove("carrying");
      document.documentElement.style.removeProperty("--cm");
    },
    up = (q) => {
      if (q.pointerId !== id) return;
      const o = over,
        had = !!g;
      clear();
      end();
      if (!had) return;
      held1 = performance.now();
      dress();
      if (!o || q.type !== "pointerup") {
        say("let it go over a control, or over a drum on the stage");
        return;
      }
      const put = (d, s) => {
        let m = what.m;
        if (m === undefined || !S.mods[m]) m = addMod(what.k ?? 1, m ?? emptyMod());
        if (m >= 0) addLink(m, d, s);
      };
      if (o.d !== undefined) put(o.d, o.s);
      else if (o.you) pop(q, [DGROUPS.at(-1)[1].map((n) => [n.replace("you, ", ""), () => put(DAT[n], -1), false])], title() + " moves you");
      else destMenu(q, o.seat, (d) => put(d, o.seat), title() + " moves, of " + shortName(S.seats[seatAt(o.seat)]));
    };
  addEventListener("pointermove", mv, { passive: false });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}
let held1 = -1e9; // a carry has just ended: the click that comes with it means nothing
const justCarried = () => performance.now() - held1 < 60;
/* a list of what can be moved. s: of this drum, -1: of every drum, and of the room and of you */
function destMenu(e, s, f, title, top) {
  const L = top ? [top] : [];
  for (const [h, N] of DGROUPS) {
    const of = N.filter((n) => (s < 0 ? true : !DEST[DAT[n]][4]));
    if (of.length)
      L.push(
        h,
        of.map((n) => [n.replace("you, ", ""), () => f(DAT[n]), false]),
      );
  }
  pop(e, L, title);
  const b = $("cmenu");
  b.classList.add("wide");
  putAt(b, PX(e), PY(e));
}
/* go to the control something is moved with */
function showDest(l) {
  const p = DPAGE[DEST[l.d][0]],
    i = l.s >= 0 ? seatAt(l.s) : -1;
  if (i >= 0) pickSeat(i);
  if (p === "seq") turnTo("seq");
  else {
    if (S.view === "seq") turnTo("sound");
    if (p) page(p);
  }
  setTimeout(() => {
    dress();
    const x = dressed.find((x) => x.mine.includes(l) && (l.s < 0 || x.q.s === l.s)) || dressed.find((x) => x.mine.includes(l));
    if (x) {
      x.t.classList.add("over");
      x.t.style.setProperty("--cm", MCOL[l.m]);
      setTimeout(() => {
        x.t.classList.remove("over");
        x.t.style.removeProperty("--cm");
      }, 1400);
    } else say(DEST[l.d][0] + " has no control of its own. " + modName(l.m) + " moves it by " + pct(l.a));
  }, 80);
}

/* ---------- the panel ---------- */
let panelOn = false,
  cardUps = [],
  rowUps = [];
function openPanel(on, quietly1) {
  if (on === panelOn) return;
  const go = () => {
    panelOn = on;
    panelW = on ? PANEL : 0;
    $("plug").classList.toggle("wide", on);
    fitZ();
    modsUI();
    drawKeys();
    drawParts();
    drawSteps();
    dress();
    wake();
  };
  if (Host.on && !quietly1) {
    /* the window grows first, then the page fills it. if it may not grow, everything gets a little smaller */
    Host.send({ panel: on ? 1 : 0 });
    if (on) {
      let done = false;
      const once = () => {
        if (done) return;
        done = true;
        removeEventListener("resize", once);
        go();
      };
      addEventListener("resize", once);
      setTimeout(once, 180);
      return;
    }
  }
  go();
}
/* its picture: the last four seconds */
function drawTrail(c, m) {
  const f = fit(c),
    q = S.mods[m];
  if (!f || !q) return;
  const { g, w: W, h: H } = f,
    both = BOTH.has(q.k),
    Y = (v) => (both ? H / 2 - v * (H / 2 - 2) : H - 1.5 - v * (H - 3)),
    now = performance.now();
  g.fillStyle = "#404447";
  g.fillRect(0, both ? H / 2 : H - 1, W, 1);
  g.strokeStyle = MCOL[m];
  g.lineWidth = 1.5;
  g.beginPath();
  if (trail.length > 3 && now - trail.at(-1)[0] < 1500) {
    trail.forEach(([t, v], i) => {
      const x = W - 4 - ((trail.at(-1)[0] - t) / 4000) * (W - 4);
      if (i) g.lineTo(x, Y(v[m]));
      else g.moveTo(x, Y(v[m]));
    });
    g.stroke();
    g.fillStyle = MCOL[m];
    g.beginPath();
    g.arc(W - 4, Y(trail.at(-1)[1][m]), 3, 0, 7);
    g.fill();
    return;
  }
  /* nothing runs yet: what it will look like */
  g.globalAlpha = 0.55;
  for (let x = 0; x <= W; x += 2) {
    const u = x / W,
      p = (u * 2) % 1;
    let y = 0;
    if (q.k === 1) y = [Math.sin(p * TAU2), p < 0.5 ? 4 * p - 1 : 3 - 4 * p, 2 * p - 1, 1 - 2 * p, p < 0.5 ? 1 : -1][q.v[0]];
    else if (q.k === 2) y = 0.55 * Math.sin(u * 9 + 1) + 0.35 * Math.sin(u * 23) + 0.1 * Math.sin(u * 51);
    else if (q.k === 3) y = q.pt[Math.floor(p * q.v[0]) % q.v[0]];
    else if (q.k === 6) y = Math.sin(Math.floor(u * 8) * 127.1) * 0.9;
    else if (q.k === 7) y = Math.exp(-((u * 3) % 1) * 4);
    else if (q.k === 8) y = p;
    else if (q.k === 4) y = Math.exp(-((u * 4) % 1) * 4) * (1 - 0.3 * Math.floor((u * 4) % 3));
    else y = [0.5, 0.8, 0.35, 0.65][Math.floor(u * 4) % 4];
    if (x) g.lineTo(x, Y(y));
    else g.moveTo(x, Y(y));
  }
  g.stroke();
  g.globalAlpha = 1;
}
/* the steps, to be drawn into */
function drawModSteps(c, m) {
  const f = fit(c),
    q = S.mods[m];
  if (!f || !q) return;
  const { g, w: W, h: H } = f,
    n = q.v[0],
    w = W / n,
    p = S.playing && beat >= 0 ? Math.floor(beat / q.v[1]) % n : -1;
  g.fillStyle = "#404447";
  g.fillRect(0, H / 2, W, 1);
  for (let i = 0; i < n; i++) {
    const y = H / 2 - q.pt[i] * (H / 2 - 3);
    g.fillStyle = i === p ? "#eeeeec" : MCOL[m];
    g.fillRect(i * w + 1, Math.min(y, H / 2) - (Math.abs(y - H / 2) < 2 ? 1 : 0), Math.max(2, w - 3), Math.max(2, Math.abs(y - H / 2)));
  }
}
/* small pictures of the five waves */
function waveIcon(k) {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
    p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  c.setAttribute("viewBox", "0 0 22 14");
  c.setAttribute("width", 22);
  c.setAttribute("height", 14);
  p.setAttribute("d", ["M1 7C4 -1 8 -1 11 7S18 15 21 7", "M1 7L6 2L16 12L21 7", "M1 12L11 2V12L21 2", "M1 2L11 12V2L21 12", "M1 12V2H11V12H21V2"][k]);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", "currentColor");
  p.setAttribute("stroke-width", 1.6);
  c.append(p);
  return c;
}
/* the kinds as words. one click adds it, and it can be carried onto a control right away */
function kindWords() {
  const w = el("div", "mwrap adds");
  KIND.forEach((k, i) => {
    if (!k) return;
    const q = el("button", "", k[0]);
    q.dataset.i = k[1] + ". click to add it, or carry it onto a control";
    q.onpointerdown = (e) => carryMod(e, { k: i });
    q.onclick = () => {
      if (justCarried()) return;
      if (addMod(i) >= 0) modsChanged();
    };
    w.append(q);
  });
  return w;
}
function modsUI() {
  const box = $("mods"),
    top = box.querySelector(".mlist")?.scrollTop || 0;
  box.replaceChildren();
  cardUps = [];
  rowUps = [];
  if (S.mods[msel] === undefined || !S.mods[msel]) msel = Math.max(0, S.mods.findIndex(Boolean));
  const here = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => S.mods[i]);
  const grip = (i, cls) => {
    const b = badge(i, cls);
    b.dataset.m = i;
    b.dataset.i = panelOn
      ? "carry it onto a control or onto a drum on the stage, and it moves that as well"
      : modName(i) +
        (linksOf(i).length ? " moves " + listed(linksOf(i).map(linkName)) : " moves nothing yet") +
        ". carry it onto a control, click for more";
    b.setAttribute("aria-label", modName(i));
    b.onpointerdown = (e) => carryMod(e, { m: i });
    b.onclick = () => {
      if (justCarried()) return;
      msel = i;
      if (panelOn) modsUI();
      else openPanel(true);
    };
    b.onpointerenter = () => light(i);
    b.onpointerleave = () => light(-1);
    return b;
  };
  /* closed: a row of badges in the margin */
  if (!panelOn) {
    const a = el("button", "marr", "\u2039");
    a.setAttribute("aria-label", "open the modulators");
    a.dataset.i = "open the modulators: things that move controls by themselves or by your hand";
    a.onclick = () => openPanel(true);
    const w = el("button", "mword", "modulators");
    w.dataset.i = a.dataset.i;
    w.onclick = a.onclick;
    box.append(a, w);
    for (const i of here) box.append(grip(i, "mbd big"));
    if (here.length < 8) {
      const p = el("button", "mbd big add", "+");
      p.dataset.i = "a new modulator. carry this onto a control, or click to choose what it is";
      p.setAttribute("aria-label", "a new modulator");
      p.onpointerdown = (e) => carryMod(e, { k: 1 });
      p.onclick = () => justCarried() || openPanel(true);
      box.append(p);
    }
    return;
  }
  /* open */
  const h = el("div", "mhead"),
    a = el("button", "marr", "\u203a");
  a.setAttribute("aria-label", "close the modulators");
  a.dataset.i = "close this panel. what moves goes on moving, and the badges stay in the margin";
  a.onclick = () => openPanel(false);
  h.append(a, el("span", "mt", "modulators"), modTools());
  box.append(h);
  const L = el("div", "mlist scr");
  box.append(L);
  if (!here.length)
    L.append(el("p", "mnone", "nothing moves by itself yet."), el("p", "mnone", "carry one of these onto any control, or onto a drum on the stage:"));
  for (const i of here) L.append(card(i, grip));
  if (here.length < 8) {
    if (here.length) L.append(el("p", "hd madd", "add another"));
    L.append(kindWords());
  }
  L.scrollTop = top;
  requestAnimationFrame(() => {
    for (const f of cardUps) f();
    for (const f of rowUps) f();
  });
}
function card(i, grip) {
  const m = S.mods[i],
    on = i === msel,
    b = el("div", "mcard" + (on ? " on" : "")),
    top = el("div", "mtop"),
    kind = el("button", "mkind", KIND[m.k][0]),
    x = el("button", "mx", "\u00d7");
  b.dataset.of = i;
  b.style.setProperty("--m", `var(--m${i})`);
  b.addEventListener("pointerenter", () => light(i));
  b.addEventListener("pointerleave", () => light(-1));
  kind.dataset.i = KIND[m.k][1] + (on ? ". click to make it something else" : ". click to open it");
  kind.onclick = (e) => {
    if (!on) {
      msel = i;
      modsUI();
      return;
    }
    pop(
      e,
      KIND.flatMap((k, j) =>
        k
          ? [
              [
                k[0],
                () => {
                  S.mods[i] = newMod(j);
                  modsChanged();
                },
                k[1],
              ],
            ]
          : [],
      ),
      "what it is",
    );
  };
  x.dataset.i = "take this modulator out, and everything it moves stands still. undo brings it back";
  x.setAttribute("aria-label", "remove " + modName(i));
  x.onclick = () => removeMod(i);
  top.append(grip(i, "mbd big"), kind);
  const pic = el("canvas");
  if (!on) {
    pic.className = "mini";
    pic.onclick = () => ((msel = i), modsUI());
    top.append(pic);
    cardUps.push(() => drawTrail(pic, i));
  }
  top.append(x);
  b.append(top);
  if (on) {
    if (m.k === 3) {
      pic.className = "mbig";
      pic.dataset.i = "draw the steps";
      const set = (e) => {
        const r = R(pic),
          j = clamp((((PX(e) - r.left) / r.width) * m.v[0]) | 0, 0, m.v[0] - 1);
        m.pt[j] = +clamp(1 - (2 * (PY(e) - r.top - 3)) / (r.height - 6), -1, 1).toFixed(2);
        if (Math.abs(m.pt[j]) < 0.05) m.pt[j] = 0;
        rebuild();
        drawModSteps(pic, i);
      };
      pic.addEventListener("pointerdown", (e) => {
        pic.setPointerCapture(e.pointerId);
        set(e);
        pic.onpointermove = set;
      });
      for (const t of ["pointerup", "pointercancel"]) pic.addEventListener(t, () => (pic.onpointermove = null));
      b.append(pic);
      cardUps.push(() => drawModSteps(pic, i));
      const p2 = el("canvas", "mthin");
      b.append(p2);
      cardUps.push(() => drawTrail(p2, i));
    } else {
      pic.className = "mbig";
      b.append(pic);
      cardUps.push(() => drawTrail(pic, i));
    }
    const C = el("div", "mctl");
    if (m.k === 1) {
      const w = el("div", "waves");
      ["sine", "triangle", "saw up", "saw down", "square"].forEach((n, k) => {
        const q = el("button", m.v[0] === k ? "on" : "");
        q.append(waveIcon(k));
        q.dataset.i = n;
        q.setAttribute("aria-label", n);
        q.onclick = () => {
          m.v[0] = k;
          rebuild();
          touched();
          for (const z of w.children) z.classList.toggle("on", z === q);
        };
        w.append(q);
      });
      C.append(w);
      slash(
        C,
        [
          ["with the song", 0, "it goes round with the beat"],
          ["from every stroke", 1, "it starts over when a drum is struck"],
        ],
        () => m.v[2],
        (v) => {
          m.v[2] = v;
          rebuild();
        },
      );
    }
    for (const [n, j, from, to, f] of KIND[m.k][3])
      hbar(
        C,
        n,
        "--m" + i,
        () => from(m.v[j]),
        (x) => {
          m.v[j] = to(x);
          rebuild();
        },
        () => f(m.v[j]),
        n + " of this " + KIND[m.k][0],
      );
    if (C.childElementCount) b.append(C);
  }
  /* what it moves */
  const T = el("div", "mto"),
    mineL = linksOf(i);
  for (const l of mineL) {
    const r = el("div", "mlk");
    const up = midbar(
      r,
      linkName(l),
      "--m" + i,
      () => (l.a + 1) / 2,
      (v) => {
        l.a = Math.abs(v - 0.5) < 0.012 ? 0 : +(v * 2 - 1).toFixed(3);
        rebuild();
        for (const q of dressed) if (q.mine.includes(l)) bandsOf(q);
        wake();
      },
      () => pct(l.a),
      "how far it moves " + linkName(l) + ". to the left it goes the other way. click the name to go there",
    );
    rowUps.push(up);
    const hb = r.lastChild,
      nm = hb.firstChild;
    nm.classList.add("nm");
    if (l.s >= 0) {
      const q = el("span", "sq");
      q.style.setProperty("--c", COL[l.s]);
      hb.prepend(q);
    }
    let x0 = 0;
    hb.addEventListener("pointerdown", (e) => (x0 = Math.hypot(e.clientX, e.clientY)));
    hb.addEventListener("click", (e) => {
      const q = nm.getBoundingClientRect();
      if (Math.abs(Math.hypot(e.clientX, e.clientY) - x0) < 2 && e.clientX < q.right) showDest(l);
    });
    const z = el("button", "", "\u00d7");
    z.dataset.i = "it does not move this any more";
    z.setAttribute("aria-label", "remove");
    z.onclick = () => dropLink(l);
    r.append(z);
    T.append(r);
  }
  if (on || !mineL.length) {
    const q = el("button", "mplus", mineL.length ? "+ something else" : "+ what should it move");
    q.dataset.i = "choose from a list what it moves. or carry the round badge onto a control";
    q.onclick = (e) => moreMenu(e, i);
    T.append(q);
  }
  b.append(T);
  return b;
}
let moreOne = false;
function moreMenu(e, m) {
  const at = { clientX: e.clientX, clientY: e.clientY },
    s = S.seats[S.sel],
    again = (v) => () => {
      moreOne = v;
      setTimeout(() => moreMenu(at, m), 0);
    };
  destMenu(at, moreOne ? s.o : -1, (d) => addLink(m, d, moreOne && !DEST[d][4] ? s.o : -1), modName(m) + " moves", [
    ["of every drum", again(false), !moreOne],
    ["only of " + shortName(s), again(true), moreOne],
  ]);
}
/* put back and lock, as on every page */
function modTools() {
  const w = el("span", "ptools"),
    m = el("button", "mark"),
    l = el("button", "lockw", "lock");
  m.id = "mmark";
  m.append(el("i"), "put back");
  m.dataset.i = "the modulators are not as the ensemble had them. click to put them back";
  m.onclick = () => putBack("motion");
  l.id = "mlock";
  l.onclick = () => {
    if (S.lock.motion) delete S.lock.motion;
    else S.lock.motion = true;
    modMarks();
    touched();
  };
  w.append(m, l);
  setTimeout(modMarks, 0);
  return w;
}
function modMarks() {
  const l = $("mlock"),
    on = !!S.lock?.motion;
  if (!l) return;
  $("mmark").hidden = !isChanged("motion");
  l.textContent = on ? "locked" : "lock";
  l.classList.toggle("on", on);
  l.dataset.i = on
    ? "locked: another ensemble or a random mix leaves the modulators alone. click to open them again"
    : "lock the modulators, so that another ensemble or a random mix leaves them as they are";
}
/* what the info line adds for a control that is moved */
const movedBy = (t) => {
  const x = dressed.find((x) => x.t === t);
  return x
    ? ". moved by " + listed(x.mine.map((l) => modName(l.m) + " (" + pct(l.a) + (l.s >= 0 && x.q.s < 0 ? ", " + whose(l.d, l.s) : "") + ")"))
    : "";
};
extraUI.push(() => {
  S.links = S.links.filter((l) => l.s < 0 || seatAt(l.s) >= 0);
  modsUI();
  requestAnimationFrame(dress);
});
/* controls come and go with their pages. whatever is new on the page gets its marks */
{
  let due = 0;
  new MutationObserver((L) => {
    if (due || (!S.links.length && !carrying)) return;
    if (
      L.every(
        (r) =>
          r.target.closest?.("#mods,.mbs,.mlv,#cmenu,#info,#browse,#fbox,#rng,#nows,#nowb,#load") ||
          [...r.addedNodes, ...r.removedNodes].every((n) => n.nodeType !== 1 || /^(mbs|mlv)/.test(n.className)),
      )
    )
      return;
    due = requestAnimationFrame(() => {
      due = 0;
      if (!document.querySelector("body.carrying") || carrying) dress();
    });
  }).observe($("plug"), { childList: true, subtree: true });
}
