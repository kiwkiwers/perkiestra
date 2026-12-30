/* part of app.js, put in its place by tools/build_ui.py: what makes the window easier to live with.
   locks, marks and putting back, favourites, the menu behind the right mouse button, the mixer, the room, tastes, and the bench they are played on */

/* ---------- parts of a setup, one for every page. what a mark compares, what putting back puts back, what a lock holds ---------- */
const rnd3 = (v) => (typeof v === "number" ? +v.toFixed(3) : v),
  some = (keys) => ({
    get: () => ({
      p: Object.fromEntries(keys.map((k) => [k, rnd3(S.p[k])])),
      own: Object.fromEntries(
        S.seats.map((s) => [s.o, Object.fromEntries(keys.filter((k) => s.own?.[k] !== undefined).map((k) => [k, rnd3(s.own[k])]))]),
      ),
    }),
    put: (v) => {
      Object.assign(S.p, v.p);
      for (const s of S.seats) {
        for (const k of keys) if (s.own) delete s.own[k];
        if (v.own?.[s.o] && Object.keys(v.own[s.o]).length) s.own = { ...(s.own || {}), ...v.own[s.o] };
      }
    },
  }),
  perSeat = (keys, more = [], pk = []) => ({
    get: () => ({
      s: Object.fromEntries(
        S.seats.map((s) => [
          s.o,
          keys.map((k) => rnd3(s[k] ?? (k === "wet" ? 1 : k === "a" || k === "d" || k === "h" || k === "vol" ? 0 : null)) ?? null),
        ]),
      ),
      m: Object.fromEntries(more.map((k) => [k, clone(S[k])])),
      p: Object.fromEntries(pk.map((k) => [k, rnd3(S.p[k])])),
    }),
    put: (v) => {
      for (const s of S.seats)
        if (v.s[s.o])
          keys.forEach((k, i) => {
            if (v.s[s.o][i] === null) delete s[k];
            else s[k] = v.s[s.o][i];
          });
      for (const k in v.m) S[k] = clone(v.m[k]);
      Object.assign(S.p, v.p);
    },
  }),
  PARTS = {
    ensemble: {
      get: () =>
        S.seats
          .map((s) => [s.o, s.id, s.n, s.skin || null, s.stroke || null, s.extra || null, ...(s.r === undefined ? [] : [s.r])])
          .sort((a, b) => a[0] - b[0]),
      put: (v) => {
        const was = Object.fromEntries(S.seats.map((s) => [s.o, s]));
        S.seats = v.map(([o, id, n, skin, stroke, extra, r], i) => {
          const s = was[o] || newSeat(id, n, [0, 0.5, -0.5, 0.8, -0.8, 0.25, -0.25, 0.1][i], 5, asLoud()),
            q = { ...s, id, n, o };
          for (const [k, x] of [
            ["skin", skin],
            ["stroke", stroke],
            ["extra", extra],
          ])
            if (x) q[k] = x;
            else delete q[k];
          if (r === undefined) delete q.r;
          else q.r = r;
          return q;
        });
        S.sel = Math.min(S.sel, S.seats.length - 1);
      },
    },
    players: {
      get: () => Object.fromEntries(S.seats.map((s) => [s.o, ["loose", "odd", "wide"].map((k) => rnd3(seatVal(s, k)))])),
      put: (v) => {
        for (const s of S.seats) if (v[s.o]) [s.loose, s.odd, s.wide] = v[s.o];
      },
    },
    mixer: perSeat(["vol", "mute", "solo", "wet"]),
    morph: { get: () => clone(S.morph), put: (v) => (S.morph = clone(v)) },
    place: perSeat(["a", "d", "h"], ["you"]),
    room: { get: () => some(["place", "mix", "decay", "tone", "dist"]).get().p, put: (v) => Object.assign(S.p, v) },
    material: some(["silk", "wool", "poly"]),
    synth: some(["char", "layer", "hand", "kind"]),
    effects: some(["drive", "crush", "skip", "spring", "back", "backLen"]),
    shape: (() => {
      const a = perSeat(["coarse", "fine", "att", "sus"]),
        b = some(["rattle", "ring", "answer"]);
      return { get: () => ({ a: a.get(), b: b.get() }), put: (v) => (a.put(v.a), b.put(v.b)) };
    })(),
    life: some(["tex", "pace", "together", "depth"]),
    motion: {
      get: () => ({ mods: clone(S.mods.map((m) => m || null)), links: clone(S.links) }),
      put: (v) => {
        S.mods = clone(v.mods);
        S.links = clone(v.links);
      },
    },
  };
function setBase() {
  S.base = Object.fromEntries(Object.entries(PARTS).map(([k, q]) => [k, JSON.stringify(q.get())]));
}
/* a drum that came or went is a change of the ensemble, not of every other page */
const alike = (a, b) => {
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return a === b;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => alike(x, b[i]));
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => (/^[0-7]$/.test(k) && !(k in a && k in b)) || alike(a[k], b[k]));
};
const isChanged = (p) => {
  if (!PARTS[p] || !S.base?.[p]) return false;
  if (p === "motion" && !S.links.length && JSON.parse(S.base[p]).links.length === 0) return false;
  return !alike(PARTS[p].get(), JSON.parse(S.base[p]));
};
function lockOf(p) {
  return PARTS[p] ? p : null;
}
/* what is locked stays, whatever happens in between */
function withLocks(f) {
  const kept = Object.keys(S.lock || {})
    .filter((k) => PARTS[k])
    .map((k) => [k, clone(PARTS[k].get())]);
  const lock = { ...S.lock },
    keys = S.keys;
  f();
  S.lock = lock;
  S.keys = keys;
  kept.sort((a, b) => (a[0] === "ensemble" ? -1 : b[0] === "ensemble" ? 1 : 0));
  for (const [k, v] of kept) PARTS[k].put(v);
}
function putBack(p) {
  if (!S.base?.[p]) return;
  PARTS[p].put(JSON.parse(S.base[p]));
  if (p === "ensemble") S.name = strip(S.name);
  scopeUI();
  all();
  for (const f of barsUp) f();
  PAGEUI[S.page]?.();
  touched();
  say("as the ensemble had it. undo brings your version again");
}
/* small marks beside the names of pages that are not as they were, and the lock */
function marks() {
  for (const w of names.children) {
    const c = isChanged(w.dataset.of);
    w.children[1].hidden = !c;
  }
  for (const b of tabRow.children) {
    const g = GROUPS.find((q) => q[0] === b.dataset.g);
    b.classList.toggle(
      "ch",
      g[2].some(([p]) => isChanged(p)),
    );
    b.classList.toggle(
      "lk1",
      g[2].some(([p]) => S.lock?.[p]),
    );
  }
  for (const w of names.children) w.classList.toggle("lk1", !!S.lock?.[w.dataset.of]);
  modMarks();
  const p = lockOf(S.page),
    l = $("lock"),
    on = !!(p && S.lock?.[p]);
  l.hidden = !p;
  l.textContent = on ? "locked" : "lock";
  l.classList.toggle("on", on);
  l.dataset.i = on
    ? "this page is locked: choosing another ensemble, a random mix or an idea leaves it alone. click to open it again"
    : "lock this page, so that another ensemble or a random mix leaves it as it is";
  const g = groupOf(S.page),
    one = $("mark1");
  one.hidden = !(g && g[2].length < 2 && isChanged(S.page));
}
{
  const m = el("button", "mark");
  m.id = "mark1";
  m.append(el("i"), "put back");
  m.dataset.i = "something here is not as it usually is. click to put it back";
  m.onclick = () => putBack(S.page);
  tools.prepend(m);
}

/* ---------- favourites, and small crosses ---------- */
function star(b, kind, name) {
  const i = el("i", "fav" + (FAV[kind].includes(name) ? " on" : ""));
  i.dataset.i = "a favourite: it also stands at the top of the list";
  i.onclick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const L = FAV[kind],
      k = L.indexOf(name);
    if (k >= 0) L.splice(k, 1);
    else L.push(name);
    Host.keep("fav", FAV);
    i.classList.toggle("on", k < 0);
    say(k < 0 ? name + " is a favourite now" : name + " is not a favourite any more");
  };
  b.append(i);
}
function cross(f, help) {
  const z = el("i", "x", "×");
  z.dataset.i = help;
  z.onclick = (e) => {
    e.stopPropagation();
    f();
  };
  return z;
}

/* ---------- the menu behind the right mouse button ---------- */
/* what a text says as a number: 1.2 khz, 40 left, -6 db, real 30. unit: what is meant when none is written */
const wordy = /\b(left|shorter|real|below|down|back|silk|wool|polyester|behind)\b/,
  zero = /^(natural|neutral|middle|floor|on the floor|straight|straight ahead|off|none|as they are|as it is)$/;
function numberIn(t, unit) {
  t = t
    .toLowerCase()
    .replace(/\u2212/g, "-")
    .replace(",", ".")
    .trim();
  if (zero.test(t)) return 0;
  if (t === "all" || t === "as one") return 100;
  if (t === "behind") return 180;
  const m = t.match(/-?\d+(\.\d+)?/);
  if (!m) return null;
  let v = +m[0];
  const u = (t.match(/khz|hz|ms|\bs\b|%/) || [unit || ""])[0];
  if (u === "khz") v *= 1000;
  if (u === "ms") v /= 1000;
  if (wordy.test(t)) v = -Math.abs(v);
  return v;
}
function typeInto(c, typed) {
  const was = c.get(),
    unit = (c.text().match(/khz|hz|ms|\bs\b|%/) || [""])[0],
    want = numberIn(typed, unit),
    loud = quietly;
  quietly = true;
  const read = (x) => {
    c.set(x);
    return c.text();
  };
  let best = null;
  if (want !== null) {
    const f = (x) => numberIn(read(x), "") ?? NaN;
    let a = 0,
      b = 1,
      fa = f(0),
      fb = f(1);
    if (isFinite(fa) && isFinite(fb) && fa !== fb) {
      const up = fb > fa,
        w = up ? Math.min(fb, Math.max(fa, want)) : Math.min(fa, Math.max(fb, want));
      for (let k = 0; k < 24; k++) {
        const m = (a + b) / 2,
          v = f(m);
        if (Math.abs(v - w) < 1e-9) {
          best = m;
          break;
        }
        if (up ? v < w : v > w) a = m;
        else b = m;
        best = (a + b) / 2;
      }
      /* the last step is a rounding one: take whichever side says exactly that */
      for (const x of [best, a, b]) if (Math.abs(f(x) - w) < Math.abs(f(best) - w)) best = x;
    } else if (isFinite(fa)) {
      /* one that goes round: look everywhere */
      for (let k = 0, d = 1e9; k <= 360; k++) {
        const e = Math.abs(f(k / 360) - want);
        if (e < d) ((d = e), (best = k / 360));
      }
    }
  }
  if (best === null) {
    const t = typed.toLowerCase().trim();
    const say = [];
    for (let k = 0; k <= 60; k++) say.push(read(k / 60).toLowerCase());
    let at = say.flatMap((x, k) => (x === t ? [k / 60] : []));
    if (!at.length) at = say.flatMap((x, k) => (x.startsWith(t) ? [k / 60] : []));
    if (at.length) best = at[at.length >> 1];
  }
  c.set(was);
  quietly = loud;
  if (best === null) return false;
  c.set(best);
  sync();
  return true;
}
let menuFor = null;
function closeMenu() {
  $("cmenu").hidden = true;
  menuFor?.classList.remove("over");
  menuFor = null;
}
function openMenu(t, x, y) {
  const c = CTL.get(t);
  if (!c) return;
  closeMenu();
  menuFor = t;
  t.classList.add("over");
  const b = $("cmenu");
  b.classList.remove("wide");
  b.replaceChildren();
  const top = el("div", "mrow"),
    inp = el("input");
  inp.value = c.text();
  inp.spellcheck = false;
  inp.setAttribute("aria-label", c.name);
  inp.dataset.i = "type a value: a number, or a word it uses";
  top.append(el("span", "", c.name), inp);
  b.append(top);
  inp.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape") closeMenu();
    if (e.key === "Enter") {
      const ok = typeInto(c, inp.value);
      if (!ok) {
        say("it does not know " + inp.value + ". it shows " + c.text());
        inp.select();
        return;
      }
      say(c.name + ": " + c.text());
      closeMenu();
      touched();
    }
  };
  const item = (n, f, help) => {
    const q = el("button", "", n);
    if (help) q.dataset.i = help;
    q.onclick = () => {
      f();
      touched();
    };
    b.append(q);
    return q;
  };
  if (c.home)
    item("put it back", () => {
      c.home();
      closeMenu();
    });
  /* one drum, or all of them */
  const s = S.seats[S.sel];
  if (c.k && SCOPED.has(c.k) && !c.bench) {
    if (isOwn(c.k))
      item("the same as every drum again", () => {
        delete s.own[c.k];
        show(c.k);
        rebuild();
        closeMenu();
      });
    else
      item("a value of its own for " + seatName(s), () => {
        (s.own ??= {})[c.k] = S.p[c.k];
        S.scope = "one";
        scopeUI();
        rebuild();
        closeMenu();
        say("now this page changes only " + seatName(s) + ". switch back with every drum, above");
      });
  }
  /* let something move it */
  const D1 = destOf(t);
  if (D1) {
    const { d, s: seat } = D1;
    b.append(el("p", "hd", seat < 0 ? "moved by" : "moved by, for " + seatName(S.seats[seatAt(seat)])));
    S.links
      .filter((l) => l.d === d && (l.s === seat || l.s < 0))
      .forEach((l) => {
        const r = el("div", "mlk");
        midbar(
          r,
          modName(l.m),
          "--m" + l.m,
          () => (l.a + 1) / 2,
          (v) => {
            l.a = Math.abs(v - 0.5) < 0.012 ? 0 : +(v * 2 - 1).toFixed(3);
            rebuild();
            for (const q of dressed) if (q.mine.includes(l)) bandsOf(q);
            for (const f of rowUps) f();
          },
          () => pct(l.a),
          "how far it moves it. to the left it goes the other way",
        );
        const z = el("button", "", "×");
        z.setAttribute("aria-label", "remove");
        z.onclick = () => {
          dropLink(l);
          openMenu(t, x, y);
        };
        r.append(z);
        b.append(r);
      });
    const w = el("div", "mwrap");
    S.mods.forEach((m, i) => {
      if (!m || S.links.some((l) => l.m === i && l.d === d && l.s === seat)) return;
      const q = el("button", "has", modName(i));
      q.style.setProperty("--m", `var(--m${i})`);
      q.dataset.i = "it is there already. let it move this as well";
      q.onclick = () => {
        addLink(i, d, seat);
        openMenu(t, x, y);
      };
      w.append(q);
    });
    if (emptyMod() !== undefined)
      KIND.forEach((k, i) => {
        if (!k) return;
        const q = el("button", "new", "+ " + k[0]);
        q.dataset.i = k[1];
        q.onclick = () => {
          const m = addMod(i);
          if (m >= 0) addLink(m, d, seat);
          openMenu(t, x, y);
        };
        w.append(q);
      });
    b.append(w);
  }
  b.hidden = false;
  putAt(b, x, y);
  inp.focus();
  inp.select();
}
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest?.("input,#cmenu")) return;
  const t = e.target.closest?.("[data-ctl]");
  if (t || Host.on) e.preventDefault();
  if (t) openMenu(t, PX(e) + 6, PY(e) + 6);
});
document.addEventListener("pointerdown", (e) => {
  if (!$("cmenu").hidden && !e.target.closest("#cmenu")) closeMenu();
});
/* the right button opens the menu and nothing else */
document.addEventListener(
  "pointerdown",
  (e) => {
    if (e.button === 2 && e.target.closest?.("[data-ctl]")) e.stopPropagation();
  },
  true,
);

/* ---------- shape: pitch, and the attack and sustain of every drum ---------- */
const COLV = (o) => "--s" + o;
COL.forEach((c, i) => document.documentElement.style.setProperty("--s" + i, c));
/* a bar that grows from the middle */
function midbar(box, name, color, get, set, text, help, more) {
  const up = hbar(box, name, color, get, set, text, help, 0.5),
    t = box.lastChild,
    grow = () => {
      const x = get();
      t.style.setProperty("--l", Math.min(x, 0.5) * 100 + "%");
      t.style.setProperty("--w", Math.max(0.6, Math.abs(x - 0.5) * 100) + "%");
    };
  t.classList.add("mid");
  t.addEventListener("pointermove", grow);
  if (more) Object.assign(CTL.get(t), more);
  grow();
  return () => (up(), grow());
}
const signed = (v, u) => (v > 0 ? "+" : v < 0 ? MINUS : "") + Math.abs(v) + u;
let shapeUps = [];
/* what attack and sustain do to a plain stroke, drawn as in engine/Engine.h */
function drawEnv(c, s) {
  const f = fit(c);
  if (!f) return;
  const { g, w: W, h: H } = f;
  g.fillStyle = COL[s.o];
  for (let x = 0; x < W; x += 3) {
    const t = x / W,
      a = Math.exp(-((t / 0.13) ** 2) * 0.7),
      u = 1 - Math.exp(-t / 0.2),
      db = -30 * t + (s.att || 0) * (s.att > 0 ? 11 : 20) * a + (s.sus || 0) * (s.sus > 0 ? 14 : 26) * u,
      y = clamp((db + 34) / 45, 0.02, 1) * H;
    g.fillRect(x, H - y, 2, y);
  }
}
function shapeUI() {
  const b = $("shape");
  b.replaceChildren();
  shapeUps = [];
  for (const i of [...S.seats.keys()].sort((a, c) => S.seats[a].o - S.seats[c].o)) {
    const s = S.seats[i],
      r = el("div", "shr" + (i === S.sel ? " on" : "")),
      n = el("button", "nmb"),
      c = el("canvas"),
      hear = () => {
        if (S.sel !== i) pickSeat(i);
        if (!S.playing) setTimeout(() => strike(i, 0, 0.8), 70);
      };
    r.style.setProperty("--c", COL[s.o]);
    n.append(el("span", "sq"), el("span", "nm", shortName(s)));
    n.dataset.seat = s.o;
    n.dataset.i = "choose it, and hear it";
    n.onclick = () => {
      pickSeat(i);
      strike(i, 0, 0.8);
    };
    r.append(n);
    const bar = (name, k, span, unit, help) => {
      const up = midbar(
        r,
        name,
        COLV(s.o),
        () => ((s[k] || 0) / span + 1) / 2,
        (x) => {
          const v = (x * 2 - 1) * span;
          s[k] = Math.abs(x - 0.5) < 0.008 ? 0 : span > 1 ? Math.round(v) : +v.toFixed(2);
          sync();
          drawEnv(c, s);
          if (k === "coarse" || k === "fine") drawKeys();
          wake();
        },
        () => (span > 1 ? signed(s[k] || 0, unit) : signed(Math.round((s[k] || 0) * 100), "%")),
        help,
        { of: () => s.o, ...(k === "fine" ? {} : { eng: { coarse: 20, att: 50, sus: 51 }[k], span: 2 * span }) },
      );
      r.lastChild.addEventListener("pointerup", hear);
      shapeUps.push(up);
    };
    bar("coarse", "coarse", 24, " st", "the pitch of " + seatName(s) + ", in semitones");
    bar("fine", "fine", 100, " ct", "the pitch of " + seatName(s) + ", in cents: a hundredth of a semitone");
    bar("attack", "att", 1, "", "more or less of the strike itself, whatever the drum");
    bar("sustain", "sus", 1, "", "more or less of what rings after the strike");
    r.append(c);
    shapeUps.push(() => drawEnv(c, s));
    b.append(r);
  }
  b.style.setProperty("--rh", clamp(Math.floor(236 / S.seats.length), 27, 38) + "px");
  const f = el("div", "shf");
  f.append(el("span", "", S.scope === "one" ? "only " + shortName(S.seats[S.sel]) : "every drum"));
  for (const k of ["ring", "rattle", "answer"]) {
    const up = (k === "ring" ? midbar : hbar)(
      f,
      P[k][0],
      P[k][1],
      () => clamp(norm(k), 0, 1),
      (x) => setP(k, k === "ring" && Math.abs(x - 0.5) < 0.012 ? 0 : denorm(k, x)),
      () => P[k][4](getP(k)),
      P[k][5],
      ...(k === "ring" ? [] : [norm(k, P[k][3])]),
    );
    const c = CTL.get(f.lastChild);
    c.k = k;
    f.lastChild.dataset.k = k;
    c.home = () => setP(k, P[k][3], "free");
    shapeUps.push((shows[k] = up));
  }
  b.append(f);
  requestAnimationFrame(() => {
    for (const u of shapeUps) u();
  });
}
PAGEUI.shape = shapeUI;
extraUI.push(() => {
  if (S.page === "shape") shapeUI();
});
barsUp.push(() => {
  if (S.page === "shape") for (const u of shapeUps) u();
});

/* ---------- the players of a section: how much they differ from each other ---------- */
const AMONG = [
  [
    "timing",
    "loose",
    47,
    (x) => Math.round(x * (12 + 60 * x)) + " ms",
    "how far apart in time the players strike. 0: like one hand. in the middle: like people who have played together for years. at the top: a loose crowd",
  ],
  [
    "tone",
    "odd",
    48,
    (x) => "\u00b1" + (x * (0.5 + 3 * x)).toFixed(1) + " st",
    "how much their drums differ in size and ring, how hard their sticks are and how strong their arms. the first player keeps the pitch of the drum",
  ],
  [
    "spacing",
    "wide",
    49,
    (x) => (0.95 * 3 ** (2 * x - 1)).toFixed(1) + " m",
    "how far apart they stand. wide sections are heard from left to right, close ones as one spot",
  ],
];
let amongUps = [];
/* one stroke of the section, as it is: from left to right in time, higher and lower drums above and below */
function drawAmong(c, i) {
  const f = fit(c);
  if (!f) return;
  const { g, w: W, h: H } = f,
    s = S.seats[i],
    n = cnt(i),
    t = seatVal(s, "loose"),
    o = seatVal(s, "odd"),
    u = (k, a) => (k ? 2 * ((0.37 * a + s.o * 0.13 + k * a) % 1) - 1 : 0);
  g.fillStyle = "#383c3f";
  g.fillRect(0, H / 2, W, 1);
  for (let k = n - 1; k >= 0; k--) {
    const x = W / 2 + u(k, 0.7548777) * t ** 1.1 * (W / 2 - 3),
      y = H / 2 - u(k, 0.618034) * o * (H / 2 - 3);
    g.fillStyle = COL[s.o];
    g.globalAlpha = k ? 0.7 : 1;
    g.fillRect(x - 2, y - 2, 4, 4);
  }
  g.globalAlpha = 1;
}
function playersUI() {
  const b = $("among");
  b.replaceChildren();
  amongUps = [];
  const by = [...S.seats.keys()].sort((a, c) => S.seats[a].o - S.seats[c].o);
  for (const i of by) {
    const s = S.seats[i],
      r = el("div", "shr am" + (i === S.sel ? " on" : "") + (cnt(i) < 2 ? " lone" : "")),
      n = el("button", "nmb"),
      hear = () => {
        if (S.sel !== i) pickSeat(i);
        if (!S.playing) setTimeout(() => strike(i, 0, 0.8), 70);
      };
    r.style.setProperty("--c", COL[s.o]);
    n.append(el("span", "sq"), el("span", "nm", shortName(s)));
    n.dataset.seat = s.o;
    n.dataset.i = "choose it, and hear it";
    n.onclick = () => {
      pickSeat(i);
      strike(i, 0, 0.8);
    };
    const c = el("span", "many");
    for (const [t, d, help] of [
      ["\u2212", -1, "one player fewer"],
      ["+", 1, "one player more"],
    ]) {
      const q = el("button", "", t);
      q.setAttribute("aria-label", help);
      q.dataset.i = help + " on " + seatName(s);
      q.disabled = d < 0 ? s.n < 2 : s.n > 11;
      q.onclick = () => {
        s.n = clamp(s.n + d, 1, 12);
        pickSeat(i);
        rebuild();
        replay();
        if (!S.playing) setTimeout(() => strike(i, 0, 0.8), 110);
      };
      c.append(q);
    }
    c.firstChild.after(el("span", "", cnt(i) + (cnt(i) === 1 ? " player" : " players")));
    r.append(n, c);
    for (const [name, k, eng, text, help] of AMONG) {
      const up = hbar(
        r,
        name,
        COLV(s.o),
        () => seatVal(s, k),
        (x) => {
          s[k] = +x.toFixed(3);
          sync();
          wake();
          for (const f of amongUps) f();
        },
        () => text(seatVal(s, k)),
        (cnt(i) < 2 ? "one player has nobody to differ from. add some with +. " : "") + help,
        seatVal({ id: s.id, skin: s.skin }, k),
      );
      Object.assign(CTL.get(r.lastChild), { eng, of: () => s.o });
      r.lastChild.addEventListener("pointerup", hear);
      amongUps.push(up);
    }
    const p = el("canvas");
    p.dataset.i = "one stroke of this section: every square is a player, from left to right in time, higher and lower drums above and below the line";
    r.append(p);
    amongUps.push(() => drawAmong(p, i));
    b.append(r);
  }
  b.style.setProperty("--rh", clamp(Math.floor(236 / S.seats.length), 27, 38) + "px");
  requestAnimationFrame(() => {
    for (const u of amongUps) u();
  });
  const f = el("div", "shf am");
  f.append(el("span", "", "every drum"), el("span"));
  for (const [name, k, eng, text, help] of AMONG) {
    const all = () => S.seats.reduce((a, s) => a + seatVal(s, k), 0) / S.seats.length;
    amongUps.push(
      hbar(
        f,
        name,
        "--c1",
        all,
        (x) => {
          for (const s of S.seats) s[k] = +x.toFixed(3);
          sync();
          wake();
          for (const g of amongUps) g();
        },
        () => text(all()),
        "for all drums at once: " + help,
      ),
    );
    f.lastChild.addEventListener("dblclick", () => {
      for (const s of S.seats) delete s[k];
      sync();
      wake();
      for (const g of amongUps) g();
    });
    Object.assign(CTL.get(f.lastChild), { eng });
  }
  b.append(f);
}
PAGEUI.players = playersUI;
extraUI.push(() => {
  if (S.page === "players") playersUI();
});
barsUp.push(() => {
  if (S.page === "players") for (const u of amongUps) u();
});

/* ---------- the mixer ---------- */
const quietNow = (s) => s.mute || (!s.solo && S.seats.some((q) => q.solo));
let mixUps = [];
function mixUI() {
  const b = $("mix");
  b.replaceChildren();
  mixUps = [];
  const by = [...S.seats.keys()].sort((a, c) => S.seats[a].o - S.seats[c].o);
  b.style.gridTemplateColumns = `repeat(${Math.max(5, by.length)}, minmax(0, 1fr))`;
  for (const i of by) {
    const s = S.seats[i],
      t = el("div", "strip" + (i === S.sel ? " on" : "")),
      n = el("button", "lb");
    t.style.setProperty("--c", COL[s.o]);
    n.append(el("span", "sq"), el("span", "nm", shortName(s)));
    n.dataset.seat = s.o;
    n.dataset.i = "choose it, and hear it";
    n.onclick = () => {
      pickSeat(i);
      strike(i, 0, 0.75);
      mixUI();
    };
    const f = el("div", "fader"),
      bar = el("div", "bar"),
      fill = el("i"),
      home = el("u"),
      m = el("div", "vu"),
      mi = el("i"),
      v = el("div", "v");
    bar.append(fill, home);
    m.append(mi);
    f.append(bar, m);
    f.tabIndex = 0;
    f.setAttribute("role", "slider");
    f.setAttribute("aria-label", "volume of " + seatName(s));
    f.dataset.i = "how loud " + seatName(s) + " is";
    const lo = -24,
      hi = 12,
      get = () => ((s.vol || 0) - lo) / (hi - lo),
      set = (x) => {
        s.vol = +(lo + x * (hi - lo)).toFixed(1);
        up();
        sync();
        wake();
      },
      base = () => {
        try {
          return JSON.parse(S.base.mixer).s[s.o][0] ?? 0;
        } catch (e) {
          return 0;
        }
      },
      text = () => ((y) => (y > 0 ? "+" : y < 0 ? MINUS : "") + Math.abs(y).toFixed(1) + " db")(s.vol || 0);
    f.addEventListener("pointerdown", (e) => drag(e, get, set));
    f.addEventListener("dblclick", () => set((base() - lo) / (hi - lo)));
    f.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 1 / 72, ArrowDown: -1 / 72 }[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        set(clamp(get() + d, 0, 1));
      }
    });
    ctl(f, { name: "volume", eng: 21, of: () => s.o, span: hi - lo, get, set, text, home: () => set((base() - lo) / (hi - lo)) });
    const w = el("div", "msw"),
      sw = (k, name, help) => {
        const q = el("button", "", name);
        q.dataset.i = help;
        q.onclick = () => {
          s[k] = !s[k];
          for (const g of mixUps) g();
          seatsUI();
          sync();
          wake();
          touched();
        };
        w.append(q);
        return q;
      },
      mu = sw("mute", "mute", "silence it"),
      so = sw("solo", "solo", "hear only this one, or only those that are solo");
    t.append(n, f, v, w);
    const hall = el("div", "hs");
    const hallUp = hbar(
      hall,
      "reverb",
      COLV(s.o),
      () => (s.wet ?? 1) / 2,
      (x) => {
        s.wet = Math.abs(x - 0.5) < 0.02 ? 1 : +(x * 2).toFixed(2);
        sync();
      },
      () => Math.round((s.wet ?? 1) * 100) + "%",
      "how much reverb " + seatName(s) + " gets. 100% is as much as the others, 0 is none at all",
      0.5,
    );
    Object.assign(CTL.get(hall.firstChild), { eng: 46, of: () => s.o, span: 2 });
    t.append(hall);
    const up = () => {
      const x = get();
      fill.style.height = clamp(x, 0, 1) * 100 + "%";
      home.style.bottom = clamp((base() - lo) / (hi - lo), 0, 1) * 100 + "%";
      v.textContent = text();
      f.setAttribute("aria-valuetext", v.textContent);
      mu.classList.toggle("on", !!s.mute);
      so.classList.toggle("on", !!s.solo);
      t.classList.toggle("dim", quietNow(s));
      hallUp();
    };
    up.vu = [s, mi];
    mixUps.push(up);
    up();
    b.append(t);
  }
}
function mixLevels() {
  for (const f of mixUps) {
    const [s, m] = f.vu,
      l = (levels[s.o] || 0) * (quietNow(s) ? 0 : 10 ** ((s.vol || 0) / 20));
    m.style.height = clamp((20 * Math.log10(l + 1e-5) + 42) / 48, 0, 1) * 100 + "%";
  }
}
PAGEUI.mixer = mixUI;
extraUI.push(() => {
  if (S.page === "mixer") mixUI();
});

/* ---------- the room ---------- */
/* the walls as in engine/Moves.h: left, right, behind, in front, and how much each gives back. above: a roof. echoes: seconds, loudness */
const WALLS = [
  [-11, 11, -8, 20, 0.5, 0.5, 0.42, 0.46, 0.44, 0],
  [-3.4, 3.4, -3, 5.6, 0.24, 0.26, 0.18, 0.2, 0.16, 0],
  [-4.3, 4.1, -3.4, 6.6, 0.58, 0.55, 0.52, 0.5, 0.5, 0],
  [-13, 13, -14, 34, 0.62, 0.62, 0.6, 0.58, 0.42, 0],
  [-8, 8, -5.5, 12.5, 0.36, 0.36, 0.22, 0.4, 0.34, 0],
  [-5.2, 7.4, -4.4, 12, 0.7, 0.64, 0.66, 0.6, 0.62, 7],
  [-9, 9, -8, 24, 0.78, 0.78, 0.74, 0.74, 0.72, 0],
  [-9.2, 8.8, -7, 14.5, 0.7, 0.7, 0.64, 0.66, 0, 5],
  [-6, 6, -4.5, 10.5, 0.13, 0.13, 0.11, 0.12, 0.17, 0],
  [-30, 30, -30, 40, 0, 0, 0, 0, 0, 16],
  [-60, 60, -60, 60, 0, 0, 0, 0, 0, 0],
  [-60, 9.5, -60, 60, 0, 0.56, 0, 0, 0, 5],
];
function drawRoom() {
  const f = fit($("roomc"));
  if (!f) return;
  const { g, w: W, h: H } = f,
    r = WALLS[S.p.place],
    far = Math.max(...S.seats.map((s) => s.d)) + 2,
    x0 = Math.max(-26, Math.min(r[0], -far)),
    x1 = Math.min(26, Math.max(r[1], far)),
    y0 = Math.max(-14, Math.min(r[2], -3)),
    y1 = Math.min(34, Math.max(r[3], far)),
    k = Math.min((W - 24) / (x1 - x0), (H - 20) / (y1 - y0)),
    ox = W / 2 - ((x0 + x1) / 2) * k,
    oy = H / 2 + ((y0 + y1) / 2) * k,
    X = (x) => ox + x * k,
    Y = (y) => oy - y * k,
    c = "#38a0b5";
  /* the walls: thicker is louder. dotted: none, only the edge of the picture */
  const wall = (ax, ay, bx, by, v) => {
    g.fillStyle = c;
    const t = v > 0 ? 1.5 + v * 9 : 0;
    if (!t) return;
    const vert = Math.abs(ax - bx) < 1e-6;
    if (vert) g.fillRect(X(ax) - (ax < 0 ? t : 0), Math.min(Y(ay), Y(by)) - t, t, Math.abs(Y(ay) - Y(by)) + 2 * t);
    else g.fillRect(Math.min(X(ax), X(bx)), Y(ay) - (ay > 0 ? t : 0), Math.abs(X(ax) - X(bx)), t);
  };
  g.fillStyle = "#33373a";
  const L = Math.max(r[0], x0),
    Rr = Math.min(r[1], x1),
    B = Math.max(r[2], y0),
    T = Math.min(r[3], y1);
  if (r[4] || r[5]) g.fillRect(X(r[4] ? L : x0), Y(T), X(Rr) - X(r[4] ? L : x0), Y(B) - Y(T));
  wall(L, B, L, T, r[4]);
  wall(Rr, B, Rr, T, r[5]);
  wall(L, T, Rr, T, r[6]);
  wall(L, B, Rr, B, r[7]);
  /* what answers from far away: trunks, niches, the other side of the valley */
  const n = r[9];
  for (let i = 0; i < n; i++) {
    const h = (q) => {
        const v = Math.sin((i + 1) * 127.1 + q * 311.7 + S.p.place * 71) * 43758.5453;
        return v - Math.floor(v);
      },
      a = h(1) * Math.PI * 2,
      d = S.p.place === 9 ? 4 + h(2) * 17 : S.p.place === 11 ? 20 + h(2) * 8 : 0;
    let x = Math.cos(a) * d,
      y = 6 + Math.sin(a) * d * 0.8;
    if (!d) {
      const side = i % 4;
      x = side === 0 ? L + 0.6 : side === 1 ? Rr - 0.6 : L + (Rr - L) * h(3);
      y = side === 2 ? T - 0.6 : side === 3 ? B + 0.6 : B + (T - B) * h(4);
    }
    if (S.p.place === 11 && x > 8) x = -x;
    const px = clamp(X(x), 6, W - 6),
      py = clamp(Y(y), 6, H - 6),
      z = S.p.place === 9 ? 2 + 2.5 * h(5) : 3 + 3 * h(5);
    g.fillStyle = S.p.place === 9 ? "#63a270" : c;
    g.globalAlpha = 0.75;
    if (S.p.place === 9) {
      g.beginPath();
      g.arc(px, py, z, 0, 7);
      g.fill();
    } else g.fillRect(px - z, py - z, 2 * z, 2 * z);
    g.globalAlpha = 1;
  }
  for (const s of S.seats) {
    const [a, b] = flatOf(s);
    g.fillStyle = COL[s.o];
    g.globalAlpha = quietNow(s) ? 0.35 : 1;
    g.fillRect(X(a) - 3.5, Y(b) - 3.5, 7, 7);
  }
  g.globalAlpha = 1;
  g.fillStyle = "#eeeeec";
  g.beginPath();
  g.arc(X(S.you.x), Y(S.you.y), 4, 0, 7);
  g.fill();
  /* five metres, to know how large it is */
  g.fillStyle = "#74797d";
  g.fillRect(12, H - 8, 5 * k, 1);
  g.fillText("5 m", 12, H - 13);
}
{
  PLACES.forEach((c, i) => {
    const b = el("button", "", c[0]);
    b.append(el("small", "", (c[1] < 1 ? c[1].toFixed(1) : Math.round(c[1] * 10) / 10) + " s"));
    b.dataset.i = c[2];
    b.v = i;
    b.onclick = () => {
      setPick("place", i);
      PAGEUI.room();
      if (!S.playing) setTimeout(() => strike(S.sel, 0, 0.8), 260);
    };
    $("rooms").append(b);
  });
  const ups = [];
  for (const [k, n] of [
    ["mix", "mix"],
    ["decay", "length"],
    ["tone", "tone"],
    ["dist", "distance"],
  ])
    ups.push(
      hbar(
        $("plhall"),
        n,
        "--c2",
        () => norm(k, S.p[k]),
        (x) => setP(k, denorm(k, x)),
        () => P[k][4](S.p[k]),
        P[k][5],
        norm(k, P[k][3]),
        k,
      ),
    );
  PAGEUI.room = () => {
    for (const f of ups) f();
    for (const b of $("rooms").children) b.classList.toggle("on", b.v === S.p.place);
    $("rtext").textContent = PLACES[S.p.place][2];
    drawRoom();
  };
  shows.place = () => {
    if (S.page === "room") PAGEUI.room();
  };
  extraUI.push(() => {
    if (S.page === "room") PAGEUI.room();
  });
}

/* ---------- the bench: a second engine beside the stage, for tastes and for the workshop ---------- */
const bench = { on: 0, q: {}, p: [] };
const toBench = (m) => tell({ bench: m });
/* the stage as it would be with other things on it, in the words of the engine. nothing on the stage changes */
function asIf(o, f) {
  const was = {};
  for (const k in o) {
    was[k] = S[k];
    S[k] = o[k];
  }
  try {
    return f();
  } finally {
    Object.assign(S, was);
  }
}
/* put something on the bench. only what is new goes over */
function lay({ q, piece }) {
  const m = {},
    n = {};
  for (const k in q)
    if (bench.q[k] === undefined || Math.abs(bench.q[k] - q[k]) > 1e-6) {
      n[k] = bench.q[k] = q[k];
      m.q = n;
    }
  const L = [];
  piece.forEach((l, i) => {
    const f = l && new Float32Array(l),
      w = bench.p[i];
    if (w !== undefined && (f === null ? w === null : w && w.length === f.length && f.every((v, k) => v === w[k]))) return;
    bench.p[i] = f;
    L.push([i, f]);
  });
  if (L.length) m.piece = L;
  if (Object.keys(m).length) toBench(m);
}
const EMPTY = { mods: [], links: [], morph: { to: null, x: 0, one: {} }, density: 1 };

/* ---------- a taste of something, before you choose it ---------- */
let tasteOn = Host.store.taste !== 0,
  tasteT = 0,
  tasteEnd = 0,
  tasting = false;
/* silent while anything plays: the song, the rhythm, the workshop */
const mayTaste = () => tasteOn && bench.on !== 2 && !(S.playing && state >= 2) && state !== 3 && !Host.info.runs && (Host.on || !!port);
function hushTaste() {
  clearTimeout(tasteT);
  clearTimeout(tasteEnd);
  if (!tasting) return;
  tasting = false;
  bench.on = 0;
  toBench({ on: 0, play: 0 });
}
function taste(b, f) {
  b.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    clearTimeout(tasteT);
    if (!mayTaste()) return;
    tasteT = setTimeout(() => {
      if (!b.isConnected || !mayTaste()) return;
      const t = f();
      if (!t) return;
      clearTimeout(tasteEnd);
      lay(t);
      bench.on = 1;
      tasting = true;
      toBench({ play: 0 });
      toBench({ on: 1, bpm: t.bpm, play: 1 });
      tasteEnd = setTimeout(hushTaste, t.ms);
    }, 340);
  });
  b.addEventListener("pointerleave", hushTaste);
}
const flatPattern = (hits, len) => [1, len, 0.25, 0, hits.length, ...hits.flatMap((h, i) => [...h, i])];
/* its strokes one after the other, the low one first */
function tasteDrum(id) {
  const s = { ...newSeat(id, 1, 0, 3.6), o: 0, seed: 7, vol: 0 },
    st = D[id].s,
    r = (x) => st.findIndex((q) => q.role === x),
    pick = [0, r("T"), r("S"), r("k"), r("H"), r("B"), r("c"), r("X"), r("W"), r("j")].filter((k, i, a) => k >= 0 && a.indexOf(k) === i).slice(0, 5);
  const t = asIf(
    { ...EMPTY, seats: [s], sel: 0, p: { ...S.p, ...BASE, size: 0.5, place: S.p.place, decay: S.p.decay, tone: S.p.tone, mix: S.p.mix } },
    () => ({
      q: numbersNow(),
      piece: pieces(),
    }),
  );
  t.piece[10] = flatPattern(
    pick.map((k, i) => [[0, 1, 1.5, 2, 2.5][i], 0, k, i ? 0.72 : 0.85, 0, 1, 0]),
    64,
  );
  t.bpm = 125;
  t.ms = 2300;
  return t;
}
/* two bars of a rhythm, played by the drums that are there. q: its name, or one of yours */
function tasteRhythm(q) {
  const name = typeof q === "string" ? q : null,
    w = TEMPO[name],
    bpm = name ? (w ? (w[0] + w[1]) / 2 : 104) : q.bpm || 104,
    P = newPat(name);
  if (!name) Object.assign(P, { rh: q.rh, own: lanesUp(clone({ name: q.name, per: q.per, lanes: q.lanes })), mul: q.mul || 1, lilt: q.lilt ?? true });
  const t = asIf({ pats: [P, newPat(), newPat(), newPat()], pt: 0, density: 1, bpm }, () => ({
    q: numbersNow(),
    piece: pieces(),
    len: Math.max(1, ...pattern().lanes.map((l) => l.len)),
  }));
  t.bpm = bpm;
  t.ms = clamp((t.len * (t.len < 3 ? 2 : 1) * 60000) / bpm + 120, 1400, 4200);
  return t;
}
/* an ensemble plays what suits it, or, one of yours, what is in the sequencer now */
function tasteEnsemble(e) {
  const o = e[4]
    ? {
        ...EMPTY,
        ...clone(Object.fromEntries(["seats", "p", "mods", "links", "morph", "you"].filter((k) => k in e[4]).map((k) => [k, e[4][k]]))),
        sel: 0,
      }
    : {
        ...EMPTY,
        seats: seatsOf(e),
        sel: 0,
        p: { ...S.p, ...settings(e[3] || {}), size: 0.5 },
        mods: clone(e[5]?.mods || []),
        links: clone(e[5]?.links || []),
      };
  if (o.seats) numbered(o.seats);
  if (e[4]) {
    if (o.seats.some((s) => !D[s.id])) return null;
    for (const s of o.seats) if (s.tune) s.coarse = s.tune;
  }
  const n = FITS[e[0]]?.[0],
    w = TEMPO[n],
    bpm = w ? (w[0] + w[1]) / 2 : S.bpm;
  if (n) Object.assign(o, { pats: [newPat(n), newPat(), newPat(), newPat()], pt: 0 });
  const t = asIf({ ...o, bpm }, () => ({ q: numbersNow(), piece: pieces() }));
  t.bpm = bpm;
  t.ms = 3000;
  return t;
}
{
  const b = el("button", "chip");
  b.id = "taste";
  b.onclick = () => {
    tasteOn = !tasteOn;
    Host.keep("taste", tasteOn ? 1 : 0);
    hushTaste();
    up();
  };
  const up = () => {
    b.classList.toggle("on", tasteOn);
    b.textContent = tasteOn ? "preview on" : "preview off";
    b.dataset.i = tasteOn
      ? "rest on a drum, a rhythm or an ensemble in a list, and you hear a little of it before you choose it. never while something plays. click to switch it off"
      : "switched off: lists are silent. click, and resting on a name plays a little of it";
  };
  up();
  extraUI.push(up);
  $("load").before(b);
}
