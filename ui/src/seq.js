/* perkiestra: the sequencer, after the one in ciperki. it is put into app.js, inside the same function.
   Four patterns. Each is a rhythm from somewhere, or what somebody made of it. A lane plays one stroke of one drum and has its own length, step and timing.
   A step is null when it is empty, or { v: how hard, one value for every split, p: chance, o: little strokes before it, t: earlier or later, f: how much of
   the chance comes from the ghost notes (0: it is written down) }. */

/* ---------- patterns ---------- */
const newPat = (rh) => ({ rh: rh || null, own: rh ? null : { name: "empty", per: 4, lanes: [] }, mul: 1, lilt: true, base: null }),
  step = (v, x) => ({ v: [v], p: 1, o: 0, t: 0, f: 0, ...x });
S.pats = [newPat("Maqsum"), newPat(), newPat(), newPat()];
for (const k of ["rh", "own", "lilt"])
  Object.defineProperty(S, k, { get: () => S.pats[S.pt][k], set: (v) => (S.pats[S.pt][k] = v), enumerable: false, configurable: true });
/* what older projects and kept rhythms look like: one step for all lanes, and steps as rows of numbers */
function lanesUp(o) {
  if (!o) return o;
  o.per ||= 4;
  for (const l of o.lanes) {
    l.rate ||= o.per;
    l.push ||= 0;
    l.st = l.st.map((q) => (Array.isArray(q) ? step(q[0], { p: q[1], o: q[2] || 0, t: q[3] || 0 }) : q));
    while (l.st.length < l.n) l.st.push(null);
  }
  return o;
}
/* a rhythm as it is written down, handed out to the drums on the stage. every stroke gets its lane, also the ones a player only adds now and then */
let written = { key: "" };
function derive(rh, only = -1) {
  const key = rh + "|" + only + "|" + S.seats.map((s) => [s.o, s.id, s.skin, s.stroke, s.coarse].join()).join(";");
  if (written.key === key) return written.o;
  const w = find(rh),
    q = parts(w),
    per = PER[w[4]],
    L = new Map();
  const put = (k, i, roles, v, o, f = 0) => {
    const st = roleOf(i, ...roles),
      id = i + "." + st;
    if (!L.has(id)) L.set(id, newLane(i, st, q.len, per));
    const l = L.get(id),
      was = l.st[k],
      now = step(+Math.min(1, v * (k === 0 ? 1.08 : 1)).toFixed(3), { o, f });
    if (!was || (was.f && !f) || (!!was.f === !!f && v > was.v[0])) l.st[k] = now;
  };
  if (q.lines[0][0] === "1") {
    const line = q.lines[0][1],
      who = only >= 0 ? [only] : S.seats.map((_, i) => i),
      by = [...who].sort((a, b) => pitch(a) - pitch(b));
    for (const i of who) {
      const metal = pitch(i) >= 2000,
        low = who.length > 2 && i === by[0] && !metal;
      /* shakers do not play the rhythm, they keep the time that goes by under it */
      if (who.length > 1 && D[S.seats[i].id].pulse) {
        for (let k = 0; k < q.len; k++) put(k, i, k % per === 0 ? ["D"] : k % 2 ? alt.k : ["D"], k % per === 0 ? 0.62 : k % 2 ? 0.3 : 0.42, 0);
        continue;
      }
      for (const [k, r, v, o] of line) {
        if (who.length > 1 && metal && !(k === 0 && r === "D")) continue;
        if (low && r !== "D") continue;
        put(k, i, alt[r], v * (who.length > 1 ? (metal ? 0.7 : 0.92) : 1), o);
      }
      if (!metal && !low)
        for (let k = 0; k < q.len; k++) {
          const h = line.find((h) => h[0] === k);
          if (!h) put(k, i, alt.k, 0.3, 0, 0.55);
          else if (h[1] === "T" && h[2] > 0.7 && !h[3]) put(k, i, alt.k, 0.26, 1, 0.22); // now and then a small one that leads into it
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
      const [i, r] = cast(line) || [0, "T"];
      has.set(i, [...(has.get(i) || []), [line, l, r]]);
      const used = new Set(l.map((h) => h[0]));
      for (const [k, rr, v, o] of l)
        put(k, i, rr === "c" ? (D[S.seats[i].id].pulse ? alt.k : alt.c) : alt[r] || ["T"], v * (line === "B" || line === "W" ? 0.8 : 1), o);
      if ("MHO".includes(line)) for (let k = 0; k < q.len; k++) if (!used.has(k)) put(k, i, alt.k, 0.28, 0, 0.3);
    }
    join(q, has, put);
    S.seats.forEach((s, i) => {
      if (D[s.id].pulse && S.seats.length > 1 && ![...L.keys()].some((id) => +id.split(".")[0] === i))
        for (let k = 0; k < q.len; k++) put(k, i, k % per === 0 || k % 2 === 0 ? ["D"] : alt.k, k % per === 0 ? 0.6 : k % 2 ? 0.28 : 0.4, 0);
    });
  }
  written = { key, o: { name: rh, per, lanes: [...L.values()] } };
  return written.o;
}
const lanesOf = (P) => P.own || derive(P.rh || "Maqsum"),
  patName = (P = S.pats[S.pt]) => (P.own ? P.own.name + (P.own.mod ? " *" : "") : P.rh || "empty"),
  /* the groove of a pattern: true: the one its rhythm has where it comes from, a name: one that is borrowed, false: none */
  ownGroove = (P) => (P.rh ? LILT.find((l) => l.of?.includes(P.rh)) : null),
  liltOf = (P) => (typeof P.lilt === "string" ? LILT.find((l) => l.id === P.lilt) : P.lilt ? ownGroove(P) : null) || null,
  isEmpty = (P) => !!P.own && !P.own.lanes.some((l) => l.st.some(Boolean));
/* as the engine wants it: every lane goes round by itself */
function pattern(P = S.pats[S.pt]) {
  const o = lanesOf(P),
    L = liltOf(P),
    mul = P.mul || 1,
    out = [];
  /* two lanes that landed on the same drum strike it once, not twice */
  const struck = new Set(),
    home = (l) => seatAt(l.s) >= 0;
  if (S.seats.length)
    for (const l of o.lanes.every(home) ? o.lanes : [...o.lanes.filter(home), ...o.lanes.filter((l) => !home(l))]) {
      if (l.off) continue;
      const i = laneAt(l),
        k = laneStroke(l, i),
        r = l.rate,
        one = l.n / r;
      /* an uneven beat has to come out even: such a lane is written down as often as it takes until both begin together again */
      let reps = 1;
      if (L) while (reps < 12 && Math.abs(((one * reps) / L.per) % 1) > 1e-6 && Math.abs((((one * reps) / L.per) % 1) - 1) > 1e-6) reps++;
      const len = one * reps,
        hits = [];
      for (let c = 0; c < reps; c++)
        for (let j = 0; j < l.n; j++) {
          const q = l.st[j];
          if (!q) continue;
          q.v.forEach((v, m) => {
            if (v < 0.02) return;
            const x = c * one + (j + m / q.v.length) / r;
            let t = (L ? bend(L, x) : x) + ((q.t || 0) + (l.push || 0)) / r;
            if (t < 0) t += len;
            if (t >= len) t -= len;
            const at = i + "." + k + "." + t.toFixed(3);
            if (!home(l) && struck.has(at)) return;
            struck.add(at);
            hits.push([t / mul, i, k, v, m ? 0 : q.o || 0, q.p, q.f || 0, j]);
          });
        }
      hits.sort((a, b) => a[0] - b[0]);
      out.push({ len: len / mul, step: 1 / r / mul, grid: L || r % 2 ? 0 : (r >= 4 ? 0.5 : 1) / mul, hits });
    }
  return { lanes: out, bpm: S.bpm };
}
function patPiece(n) {
  const p = pattern(S.pats[n]),
    L = p.lanes.filter((l) => l.hits.length).slice(0, 64),
    o = [L.length];
  for (const l of L) {
    o.push(l.len, l.step, l.grid, l.hits.length);
    for (const h of l.hits) o.push(h[0], S.seats[h[1]].o, ...h.slice(2));
    if (o.length > 46000) return [0];
  }
  return o;
}

/* ---------- changing it ---------- */
/* the first change turns the rhythm into one of your own. the one it came from stays as it is */
function edit(f) {
  const P = S.pats[S.pt];
  if (!P.own) P.own = clone(derive(P.rh || "Maqsum"));
  P.own.mod = true;
  f(P.own);
  replay();
}
let patHeld = -1, // the pattern a key plays right now
  pen = {}, // the stroke that was used last, for every drum
  layer = "v",
  unfold = new Set(),
  copied = null;
/* the chosen lane: a stroke of the chosen drum */
const penOf = (i) => {
    const o = S.seats[i]?.o,
      n = strokes(i).length;
    if (pen[o] !== undefined && pen[o] < n) return pen[o];
    const l = lanesOf(S.pats[S.pt]).lanes.find((l) => laneAt(l) === i && l.st.some((q) => q && !q.f));
    return l ? laneStroke(l, i) : 0;
  },
  laneIn = (o, i, k) => o.lanes.find((l) => laneAt(l) === i && laneStroke(l, i) === k),
  theLane = () => (S.seats.length ? laneIn(lanesOf(S.pats[S.pt]), S.sel, penOf(S.sel)) : null),
  perNow = () => (S.seats.length ? lanesOf(S.pats[S.pt]).per : 4);
/* other drums came to the stage. a rhythm that was changed keeps its parts, and whoever has none gets the one it would have had. what was handed out like
   this goes again with the drum, unless somebody touched it */
function dealOut() {
  for (const P of S.pats) {
    if (!P.own || !P.rh) continue;
    const o = P.own;
    o.lanes = o.lanes.filter((l) => !l.auto || seatAt(l.s) >= 0);
    const idle = S.seats.map((_, i) => i).filter((i) => !o.lanes.some((l) => laneAt(l) === i));
    if (!idle.length || !o.lanes.length) continue;
    for (const l of clone(derive(P.rh).lanes)) if (idle.includes(laneAt(l))) o.lanes.push({ ...l, auto: 1 });
  }
}
/* the lane for a stroke, made if there is none: as long as its neighbours */
function needLane(o, i, k) {
  let l = laneIn(o, i, k);
  if (!l) {
    const like = o.lanes.find((l) => laneAt(l) === i) || o.lanes[0];
    l = newLane(i, k, like?.n || o.per * 4, like?.rate || o.per);
    o.lanes.push(l);
  }
  delete l.auto;
  return l;
}
function setLen(l, n) {
  l.n = clamp(Math.round(n), 1, 128);
  while (l.st.length < l.n) l.st.push(null);
}
/* a finer or a coarser grid. what is played stays where it is, as far as there is a step for it */
function regrid(l, rate) {
  if (l.rate === rate) return;
  const n = clamp(Math.round((l.n * rate) / l.rate), 1, 128),
    st = Array(n).fill(null);
  l.st.slice(0, l.n).forEach((q, j) => {
    if (!q) return;
    const k = Math.round((j * rate) / l.rate) % n,
      was = st[k];
    if (!was || (was.f && !q.f) || (!!was.f === !!q.f && q.v[0] > was.v[0])) st[k] = q;
  });
  Object.assign(l, { rate, n, st });
}
/* the whole pattern longer or shorter, in beats. longer means more of the same */
function setBeats(o, b) {
  for (const l of o.lanes) {
    const n0 = l.n,
      n = clamp(Math.round(b * l.rate), 1, 128);
    for (let j = n0; j < n; j++) l.st[j] = clone(l.st[j % n0]);
    setLen(l, n);
  }
}
/* what the controls below the grid change: the row that is chosen. folded, that is every stroke of the drum */
function rowOf(o) {
  const l = needLane(o, S.sel, penOf(S.sel));
  return unfold.has(S.seats[S.sel].o) ? [l] : o.lanes.filter((q) => laneAt(q) === S.sel);
}
/* a rhythm from the list. for everybody, or only for one drum, which then keeps its place in the pattern */
function useRhythm(q, only = -1) {
  const P = S.pats[S.pt],
    mineQ = Array.isArray(q) ? null : q;
  if (only >= 0) {
    const from = mineQ ? lanesUp(clone(mineQ)) : clone(derive(q[0], only)),
      L = from.lanes.filter((l) => laneAt(l) === only);
    if (!L.length) return say("this rhythm has nothing for " + seatName(S.seats[only]));
    edit((o) => {
      o.lanes = [...o.lanes.filter((l) => laneAt(l) !== only), ...L];
    });
  } else if (mineQ) {
    Object.assign(P, {
      rh: mineQ.rh || null,
      own: lanesUp(clone({ name: mineQ.name, per: mineQ.per, lanes: mineQ.lanes })),
      mul: mineQ.mul || 1,
      lilt: mineQ.lilt ?? true,
      base: null,
    });
    if (mineQ.bpm && !inSong()) S.bpm = mineQ.bpm;
    if (mineQ.swing !== undefined) S.swing = mineQ.swing;
  } else {
    const t = TEMPO[q[0]];
    Object.assign(P, { rh: q[0], own: null, mul: 1, lilt: true, base: null });
    if (t && !inSong()) S.bpm = Math.round((t[0] + t[1]) / 2);
  }
  S.rec = false;
  pen = {};
  if (!Host.on) tell({ bpm: S.bpm });
  sync();
  replay();
  touched();
}
const rhythm = (n) => useRhythm(find(n));
let RYS = Host.store.rhythms || [];
function keepRhythm(n) {
  const P = S.pats[S.pt],
    o = clone(lanesOf(P));
  if (P.own) {
    P.own.name = n;
    delete P.own.mod;
  }
  const q = { name: n, rh: P.rh, per: o.per, lanes: o.lanes, mul: P.mul, lilt: P.lilt, bpm: Math.round(S.bpm * 10) / 10, swing: S.swing },
    i = RYS.findIndex((x) => x.name === n);
  if (i >= 0) RYS[i] = q;
  else RYS.push(q);
  if (!P.own) P.own = { ...o, name: n };
  const ok = Host.keep("rhythms", RYS);
  seqUI();
  touched();
  say("saved as " + n + (ok ? (Host.on ? ", for every project" : ", in this browser") : " until you close the page"));
}
/* another version of the same rhythm, from safe to wild, after ciperki. strong beats hold longest */
function rollIt(only = null) {
  const P = S.pats[S.pt],
    a = S.wild,
    r = Math.random,
    gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const from = clone(P.base || lanesOf(P));
  if (!P.base) P.base = clone(from);
  const strong = (j, rate) => (j % (rate * 2) === 0 ? 1 : j % rate === 0 ? 0.8 : rate > 2 && j % (rate / 2) === 0 ? 0.45 : 0.15);
  edit((o) => {
    const now = o.lanes;
    o.lanes = from.lanes.map((l) => {
      const mine = only && !(l.s === only.s && l.k === only.k);
      if (mine) return now.find((x) => x.s === l.s && x.k === l.k) || l;
      const i = laneAt(l),
        low = (strokes(i)[laneStroke(l, i)].role || "") === "D" && pitch(i) < 200;
      for (let j = 0; j < l.n; j++) {
        const q = l.st[j],
          w = strong(j, l.rate);
        if (q && !q.f) {
          if (r() < a * 0.5 * (1 - w * (low ? 1 : 0.75))) {
            const to = j + (r() < 0.5 ? -1 : 1);
            l.st[j] = null;
            if (r() < 0.65 && to >= 0 && to < l.n && !l.st[to]) l.st[to] = q;
            continue;
          }
          q.v = q.v.map((v) => +clamp(v + gauss() * a * 0.16, 0.12, 1).toFixed(2));
          if (q.v.length === 1 && r() < a * a * (low ? 0.08 : 0.22)) {
            const n = [2, 2, 3, 4, 3, 6][Math.min(5, (r() * (2 + 4 * a)) | 0)],
              v = q.v[0],
              up = r() < 0.5;
            q.v = Array.from({ length: n }, (_, m) => +(v * (up ? 0.5 + (0.5 * (m + 1)) / n : 1 - (0.5 * m) / n)).toFixed(2));
          }
          if (r() < a * 0.18 && !low) q.o = 1 + ((r() * 3) | 0);
          if (r() < a * a * 0.3 && w < 0.8) q.p = +(0.5 + 0.4 * r()).toFixed(2);
        } else if (r() < a * (low ? 0.06 : 0.13) * (1.3 - w)) l.st[j] = step(+(0.25 + 0.4 * r() * (0.6 + a)).toFixed(2));
      }
      if (a > 0.6 && !low && r() < (a - 0.5) * 0.6) setLen(l, l.rate === 3 ? [7, 9, 10, 14][(r() * 4) | 0] : [5, 7, 9, 11, 13, 14][(r() * 6) | 0]);
      return l;
    });
    o.name = P.base.name;
  });
}

/* ---------- what can be seen ---------- */
/* one row for every drum, high ones at the top. a drum that is unfolded has a row for each of its strokes under it */
const HIGHNESS = { S: 5, H: 4, T: 4, B: 3, W: 3, j: 3, k: 2, c: 1, X: 0, D: 0 };
function rowsNow() {
  const o = [];
  for (const i of [...S.seats.keys()].sort((a, b) => pitch(b) - pitch(a))) {
    o.push({ i, k: -1 });
    if (unfold.has(S.seats[i].o)) {
      const L = strokes(i);
      for (const k of [...L.keys()].sort((a, b) => (HIGHNESS[L[b].role] ?? 2) - (HIGHNESS[L[a].role] ?? 2) || a - b)) o.push({ i, k });
    }
  }
  return o;
}
let RH = 31;
const lanesIn = (o, row) => o.lanes.filter((l) => laneAt(l) === row.i && (row.k < 0 || laneStroke(l, row.i) === row.k)),
  spanOf = (o) => Math.max(1, ...o.lanes.map((l) => l.n / l.rate)),
  RATES = [
    [1, "1/4"],
    [2, "1/8"],
    [3, "1/8 triplet"],
    [4, "1/16"],
    [6, "1/16 triplet"],
    [8, "1/32"],
  ],
  rateSay = (r) => RATES.find((q) => q[0] === r)?.[1] || r + " in a beat";
let rowKey = "";
/* the names at the left are only made again when they changed */
function seqUI() {
  if (S.view !== "seq" || !S.seats.length) return;
  const P = S.pats[S.pt],
    o = lanesOf(P),
    R0 = rowsNow();
  RH = clamp(Math.floor(($("sqg").clientHeight - 2) / R0.length) || 31, 31, 54);
  $("sqn").style.setProperty("--rh", RH + "px");
  const key = JSON.stringify([
    R0.map((r) => {
      const L = lanesIn(o, r);
      return [r.i, r.k, seatName(S.seats[r.i]), L.map((l) => [l.n, !!l.off, l.st.some((q) => q && !q.f)]), S.seats[r.i].mute];
    }),
    S.sel,
    pen[S.seats[S.sel].o],
    RH,
  ]);
  if (key !== rowKey) {
    rowKey = key;
    const b = $("sqn");
    b.replaceChildren(
      ...R0.map((r) => {
        const L = lanesIn(o, r),
          head = r.k < 0,
          open = unfold.has(S.seats[r.i].o),
          used = L.some((l) => l.st.some((q) => q && !q.f)),
          off = S.seats[r.i].mute || (L.length > 0 && L.every((l) => l.off)),
          d = el("div", "sr" + (head ? "" : " sub") + (used ? "" : " none") + (off ? " off" : ""));
        if (r.i === S.sel && (head ? !open : r.k === penOf(r.i))) d.classList.add("on");
        d.style.setProperty("--c", col(r.i));
        if (head) {
          const f = el("button", "fold", open ? "▾" : "▸");
          f.setAttribute("aria-label", open ? "fold" : "unfold");
          f.setAttribute("aria-expanded", open);
          f.dataset.i = open ? "put its strokes back into one row" : "a row for each of its strokes";
          f.onclick = () => {
            const s = S.seats[r.i].o;
            if (open) unfold.delete(s);
            else unfold.add(s);
            if (S.sel !== r.i) pickSeat(r.i);
            seqUI();
            if (!open)
              d.parentNode && $("sqn").children[rowsNow().findIndex((q) => q.i === r.i && q.k === penOf(r.i))]?.scrollIntoView({ block: "nearest" });
          };
          d.append(f);
        }
        const n = el("button", "nm", head ? shortName(S.seats[r.i]) : strokes(r.i)[r.k].n);
        n.dataset.i = head
          ? seatName(S.seats[r.i]) + ". click to hear it, right-click for more. drag the number to change its length"
          : strokes(r.i)[r.k].n + ". click to hear it, right-click for more";
        n.onclick = () => {
          if (!head) pen[S.seats[r.i].o] = r.k;
          if (S.sel !== r.i) pickSeat(r.i);
          strike(r.i, head ? penOf(r.i) : r.k, 0.75);
          seqUI();
        };
        const ls = [...new Set(L.map((l) => l.n))],
          len = el("span", "len", ls.length === 1 ? ls[0] : ls.length ? "mix" : "");
        if (L.length) {
          len.dataset.i =
            "how many steps until it begins again. drag it, scroll over it, or click to type. lanes of different lengths drift past each other";
          const set = (v) =>
            edit((o) => {
              for (const l of lanesIn(o, r)) setLen(l, v);
            });
          len.onpointerdown = (e) => {
            e.preventDefault();
            const y = PY(e),
              n0 = L[0].n;
            let moved = false;
            const mv = (q) => {
                const v = n0 + Math.round((y - PY(q)) / 7);
                if (v !== n0) moved = true;
                if (moved) set(v);
              },
              up = () => {
                removeEventListener("pointermove", mv);
                removeEventListener("pointerup", up);
                if (!moved) askName(document.elementFromPoint(e.clientX, e.clientY) || len, String(n0), (t) => +t > 0 && (set(+t), touched()), "set");
              };
            addEventListener("pointermove", mv);
            addEventListener("pointerup", up);
          };
          len.onwheel = (e) => {
            e.preventDefault();
            e.stopPropagation();
            set(L[0].n + (e.deltaY < 0 ? 1 : -1));
            touched();
          };
        }
        d.append(n, len);
        d.oncontextmenu = (e) => {
          e.preventDefault();
          e.stopPropagation();
          rowMenu(r, e);
        };
        return d;
      }),
    );
    $("sqc").style.height = R0.length * RH + "px";
  }
  headUI();
  laneUI();
  drawSteps();
}
/* a small menu: [what it says, what it does, help] */
function pop(e, L, title) {
  closeMenu();
  const b = $("cmenu");
  b.replaceChildren();
  if (title) b.append(el("p", "hd", title));
  for (const q of L) {
    if (!q) continue;
    if (typeof q === "string") {
      b.append(el("p", "hd", q));
      continue;
    }
    if (Array.isArray(q[0])) {
      const w = el("div", "mwrap");
      for (const [n, f, on] of q) {
        const x = el("button", on ? "on" : "", n);
        x.onclick = () => {
          f();
          closeMenu();
          touched();
        };
        w.append(x);
      }
      b.append(w);
      continue;
    }
    const x = el("button", "", q[0]);
    if (q[2]) x.dataset.i = q[2];
    x.onclick = () => {
      closeMenu();
      q[1]();
      touched();
    };
    b.append(x);
  }
  b.hidden = false;
  b.style.left = clamp(PX(e), 8, Math.max(8, innerWidth / Z.k - b.offsetWidth - 8)) + scrollX / Z.k + "px";
  b.style.top = clamp(PY(e), 8, Math.max(8, innerHeight / Z.k - b.offsetHeight - 8)) + scrollY / Z.k + "px";
}
function rowMenu(r, e) {
  const o = lanesOf(S.pats[S.pt]),
    L = lanesIn(o, r),
    each = (f) => edit((o) => lanesIn(o, r).forEach(f)),
    n = r.k < 0 ? seatName(S.seats[r.i]) : strokes(r.i)[r.k].n;
  pop(
    e,
    [
      L.length && [L.every((l) => l.off) ? "unmute" : "mute", () => each((l) => (l.off = !L.every((l) => l.off))), "in this pattern only"],
      L.length && ["clear", () => each((l) => l.st.fill(null))],
      L.length && [
        "reverse",
        () =>
          each((l) => {
            const s = l.st.slice(0, l.n);
            for (let j = 0; j < l.n; j++) l.st[j] = s[(l.n - j) % l.n];
          }),
        "from the back to the front. the first step stays where it is",
      ],
      L.length && [
        "double",
        () =>
          each((l) => {
            const s = clone(l.st.slice(0, l.n)),
              n = l.n;
            setLen(l, n * 2);
            for (let j = n; j < l.n; j++) l.st[j] = clone(s[j - n]);
          }),
        "twice as long, with the same strokes again",
      ],
      L.length && ["copy", () => (copied = clone(L))],
      copied && [
        "paste",
        () =>
          edit((o) => {
            /* it keeps its drum and its stroke, and takes over what is played */
            if (r.k >= 0) {
              const l = needLane(o, r.i, r.k),
                c = clone(copied[0]);
              Object.assign(l, { n: c.n, rate: c.rate, push: c.push, st: c.st });
            } else {
              o.lanes = o.lanes.filter((l) => laneAt(l) !== r.i);
              for (const c of clone(copied)) {
                const k = roleOf(r.i, c.r, ...(alt[c.r] || [])),
                  l = needLane(o, r.i, k);
                Object.assign(l, { n: c.n, rate: c.rate, push: c.push, st: l.st.some(Boolean) ? l.st.map((q, j) => q || c.st[j] || null) : c.st });
              }
            }
          }),
      ],
      r.k < 0 && ["a rhythm for this drum", () => browse("r", { only: r.i }), "choose one from the list. the other drums stay as they are"],
      r.k >= 0 && L.length && ["roll", () => rollIt(L[0]), "a new version of this row only"],
    ],
    n,
  );
}
/* the end of a row, where it can be taken to make it longer or shorter */
const endAt = (e) => {
  const c = $("sqc"),
    r = R(c),
    o = lanesOf(S.pats[S.pt]),
    row = rowsNow()[Math.floor((PY(e) - r.top) / RH)],
    L = row && lanesIn(o, row);
  if (!L?.length) return null;
  const k = (r.width - 12) / spanOf(o),
    len = Math.max(...L.map((l) => l.n / l.rate)),
    x = PX(e) - r.left - 6 - len * k;
  return Math.abs(x) < 6 ? { row, k, n: L[0].n, rate: L[0].rate } : null;
};
const cellAt = (e) => {
  const c = $("sqc"),
    r = R(c),
    o = lanesOf(S.pats[S.pt]),
    span = spanOf(o),
    x = ((PX(e) - r.left - 6) / (r.width - 12)) * span,
    row = rowsNow()[Math.floor((PY(e) - r.top) / RH)];
  if (!row || x < 0 || x >= span) return null;
  const L = lanesIn(o, row);
  /* what is there already, or where something new would go */
  let best = null,
    bd = 1e9;
  for (const l of L)
    l.st.slice(0, l.n).forEach((q, j) => {
      if (!q || q.f) return;
      const d = Math.abs((j + 0.5 + q.t * 0) / l.rate - x) * l.rate;
      if (d < 0.5 && d - q.v[0] * 0.1 < bd) {
        bd = d - q.v[0] * 0.1;
        best = { l, j };
      }
    });
  const k = best ? laneStroke(best.l, row.i) : row.k >= 0 ? row.k : penOf(row.i),
    l = best?.l || laneIn(o, row.i, k) || L[0],
    rate = l?.rate || o.per,
    n = l?.n || o.per * 4,
    j = best ? best.j : Math.floor(x * rate + 1e-9);
  return j < n ? { row, k, j, there: !!best, x } : null;
};
/* the grid. empty steps are dots, strokes are squares: bigger is louder. what a player only adds now and then is an outline */
function drawSteps() {
  if (S.view !== "seq" || !S.seats.length) return;
  const f = fit($("sqc"));
  if (!f) return;
  const { g, w: W, h: H } = f,
    P = S.pats[S.pt],
    o = lanesOf(P),
    span = spanOf(o),
    k = (W - 12) / span,
    X = (b) => 6 + b * k,
    box = $("sqg"),
    top = box.scrollTop,
    bottom = top + box.clientHeight,
    mul = P.mul || 1,
    runs = beat >= 0 && (patHeld >= 0 ? patHeld === S.pt : S.playing),
    now = runs ? beat * mul : -1;
  for (let b = 0; b <= span; b++) {
    g.fillStyle = b % 4 === 0 ? "#45494c" : "#373b3e";
    g.fillRect(Math.round(X(b)), 0, 1, H);
  }
  rowsNow().forEach((r, n) => {
    const y = n * RH;
    if (y > bottom || y + RH < top) return;
    const L = lanesIn(o, r),
      c = col(r.i),
      open = unfold.has(S.seats[r.i].o),
      on = r.i === S.sel && (r.k < 0 ? !open : r.k === penOf(r.i)),
      mid = y + RH / 2,
      quietRow = S.seats[r.i].mute || (L.length && L.every((l) => l.off));
    if (on) {
      g.fillStyle = "#33373a";
      g.fillRect(0, y, W, RH - 1);
    }
    const grid = L[0] || { n: o.per * 4, rate: o.per };
    for (let j = 0; j < grid.n; j++) {
      const s = j % grid.rate === 0 ? 1.6 : 1;
      g.fillStyle = j % grid.rate === 0 ? "#8a8f92" : "#5a5f63";
      g.fillRect(X((j + 0.5) / grid.rate) - s, mid - s, 2 * s, 2 * s);
    }
    if (grid.n / grid.rate < span - 1e-6) {
      g.fillStyle = "#74797d";
      g.fillRect(X(grid.n / grid.rate) - 1, y + 7, 2, RH - 15);
    }
    /* folded, a small stroke does not show under a written one */
    const full = new Set(r.k < 0 ? L.flatMap((l) => l.st.slice(0, l.n).flatMap((q, j) => (q && !q.f ? [(j / l.rate).toFixed(3)] : []))) : []);
    for (const l of L) {
      const cw = k / l.rate,
        role = strokes(r.i)[laneStroke(l, r.i)].role,
        /* in one row the high strokes sit higher */
        up = r.k < 0 && L.length > 1 ? (2.5 - (HIGHNESS[role] ?? 2)) * 2.6 * (RH / 31) : 0,
        at = now >= 0 ? (((now * l.rate) % l.n) + l.n) % l.n : -1;
      l.st.slice(0, l.n).forEach((q, j) => {
        if (!q || (q.f && full.has((j / l.rate).toFixed(3)))) return;
        const m = q.v.length,
          lit = at >= j && at < j + 0.9;
        q.v.forEach((v, i) => {
          const z = Math.min((1.6 + v * 5.6) * (RH / 31), cw / m / 2 - 0.4, RH / 2 - 3),
            x = X((j + 0.5 + (q.t || 0) + (l.push || 0)) / l.rate) + (m > 1 ? ((i + 0.5) / m - 0.5) * cw * 0.92 : 0),
            z1 = Math.max(1.2, z);
          g.globalAlpha = (quietRow || l.off ? 0.28 : 1) * (v < (1 - S.density) * 0.95 ? 0.22 : 1);
          if (q.f) {
            g.globalAlpha *= S.fill > 0.01 ? 0.75 : 0.25;
            g.strokeStyle = c;
            g.lineWidth = 1;
            g.strokeRect(x - z1 + 0.5, mid + up - z1 + 0.5, 2 * z1 - 1, 2 * z1 - 1);
          } else {
            g.globalAlpha *= 0.35 + 0.65 * q.p;
            g.fillStyle = lit ? "#eeeeec" : c;
            g.fillRect(x - z1, mid + up - z1, 2 * z1, 2 * z1);
            if (!i && q.o) for (let b = 0; b < q.o; b++) g.fillRect(x - z1 - 4 - b * 4, mid + up - 1.25, 2.5, 2.5);
          }
        });
      });
      g.globalAlpha = 1;
    }
  });
  if (now >= 0) {
    const x = X(((now % span) + span) % span);
    g.fillStyle = "rgba(255,255,255,.35)";
    g.fillRect(x, 0, 1.5, H);
  }
  drawLane();
}
{
  const c = $("sqc");
  let d = null;
  const hear = (i, k, v) => !S.playing && strike(i, k, v);
  c.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const end = endAt(e);
    if (end) {
      c.setPointerCapture(e.pointerId);
      d = { end, x0: PX(e), n: end.n };
      return;
    }
    const q = cellAt(e);
    if (!q) return;
    const { row, k, j, there } = q;
    pen[S.seats[row.i].o] = k;
    if (S.sel !== row.i) pickSeat(row.i);
    c.setPointerCapture(e.pointerId);
    d = { ...q, y: PY(e), moved: false, seen: new Set([j]), v0: 0.75 };
    if (!there) {
      edit((o) => {
        const l = needLane(o, row.i, k),
          was = l.st[j];
        l.st[j] = step(was?.f ? Math.max(0.45, was.v[0]) : 0.75);
      });
      hear(row.i, k, 0.75);
    } else {
      d.v0 = theLane()?.st[j]?.v[0] ?? 0.75;
      seqUI();
    }
  });
  c.addEventListener("pointermove", (e) => {
    if (d?.end) {
      const n = clamp(d.end.n + Math.round(((PX(e) - d.x0) / d.end.k) * d.end.rate), 1, 128);
      if (n !== d.n) {
        d.n = n;
        edit((o) => {
          for (const l of lanesIn(o, d.end.row)) setLen(l, n);
        });
        say("length: " + n + " steps");
      }
      return;
    }
    if (!d) {
      if (endAt(e)) {
        c.style.cursor = "ew-resize";
        say("the end of the row. drag it to make it longer or shorter: rows of different lengths drift past each other");
        return;
      }
      const q = cellAt(e);
      c.style.cursor = q ? "pointer" : "default";
      if (q)
        say(
          q.there
            ? strokes(q.row.i)[q.k].n + ". click to take it out, drag up or down for how hard, right-click for more"
            : "click for " + strokes(q.row.i)[q.k].n + ". right-click for another stroke",
        );
      return;
    }
    const dy = d.y - PY(e),
      q = cellAt(e);
    /* along a row: more of the same */
    if (!d.moved && !d.there && q && q.row.i === d.row.i && q.row.k === d.row.k && q.j !== d.j && Math.abs(dy) < RH) {
      if (!d.seen.has(q.j) && !q.there) {
        d.seen.add(q.j);
        edit((o) => (needLane(o, d.row.i, d.k).st[q.j] = step(0.75)));
      }
      return;
    }
    if (d.seen.size > 1 || (Math.abs(dy) < 4 && !d.moved)) return;
    d.moved = true;
    const v = +clamp(d.v0 + dy / 90, 0.05, 1).toFixed(2);
    edit((o) => {
      const s = needLane(o, d.row.i, d.k).st[d.j];
      if (s) {
        const by = v / Math.max(0.01, ...s.v);
        s.v = s.v.map((x) => +clamp(x * by, 0.03, 1).toFixed(3));
      }
    });
    say("strength: " + pc(v));
  });
  const end = () => {
    if (d?.end) {
      d = null;
      touched();
      return;
    }
    if (d && d.there && !d.moved) edit((o) => (needLane(o, d.row.i, d.k).st[d.j] = null));
    else if (d?.moved) hear(d.row.i, d.k, theLane()?.st[d.j]?.v[0] || 0.6);
    d = null;
  };
  c.addEventListener("pointerup", end);
  c.addEventListener("pointercancel", () => (d = null));
  c.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const q = cellAt(e);
    if (!q) return;
    const { row, j } = q,
      i = row.i,
      now = q.there ? laneIn(lanesOf(S.pats[S.pt]), i, q.k)?.st[j] : null,
      set = (f) =>
        edit((o) => {
          const l = needLane(o, i, q.k);
          f((l.st[j] ||= step(0.75)), l);
        });
    if (S.sel !== i) pickSeat(i);
    pen[S.seats[i].o] = q.k;
    pop(
      e,
      [
        now ? "stroke" : "put here",
        strokes(i).map((s, k) => [
          s.n,
          () => {
            edit((o) => {
              const a = laneIn(o, i, q.k),
                was = now && a ? a.st[j] : null,
                l = needLane(o, i, k);
              if (was) a.st[j] = null;
              l.st[j] = was || step(0.75);
            });
            pen[S.seats[i].o] = k;
            hear(i, k, 0.75);
            seqUI();
          },
          !!now && k === q.k,
        ]),
        now && "splits",
        now && [1, 2, 3, 4, 6, 8].map((n) => [n === 1 ? "none" : String(n), () => set((s) => (s.v = split(s.v, n))), now.v.length === n]),
        now && "chance",
        now && [1, 0.75, 0.5, 0.25].map((p) => [pc(p), () => set((s) => (s.p = p)), Math.abs(now.p - p) < 0.01]),
        now && "grace notes",
        now && ["none", "flam", "drag", "ruff"].map((n, b) => [n, () => set((s) => (s.o = b)), (now.o || 0) === b]),
        now && ["take it out", () => edit((o) => (needLane(o, i, q.k).st[j] = null))],
      ],
      "",
    );
  });
}
const split = (v, n) => Array.from({ length: n }, (_, j) => v[Math.floor((j * v.length) / n)]);

/* ---------- the chosen lane, step by step ---------- */
const LAYERS4 = [
  ["v", "strength", "how hard every step is struck"],
  ["n", "splits", "how many strokes one step is split into"],
  ["p", "chance", "how likely every step is"],
  ["o", "grace notes", "small strokes before it: a flam, a drag or a ruff"],
  ["t", "timing", "a little early or late. up is later"],
];
const layGet = (q) =>
    layer === "n" ? (q.v.length - 1) / 7 : layer === "p" ? q.p : layer === "o" ? (q.o || 0) / 3 : layer === "t" ? (q.t || 0) + 0.5 : Math.max(...q.v),
  layPut = (q, x, m) => {
    if (layer === "n") q.v = split(q.v, 1 + Math.round(x * 7));
    else if (layer === "p") q.p = +Math.max(0.05, x).toFixed(2);
    else if (layer === "o") q.o = Math.round(x * 3);
    else if (layer === "t") q.t = Math.abs(x - 0.5) < 0.04 ? 0 : +clamp(x - 0.5, -0.5, 0.49).toFixed(3);
    else q.v[Math.min(m, q.v.length - 1)] = +clamp(x, 0.03, 1).toFixed(2);
    q.f = 0;
  },
  laySay = (q) =>
    layer === "n"
      ? q.v.length === 1
        ? "not split"
        : q.v.length + " strokes"
      : layer === "p"
        ? pc(q.p)
        : layer === "o"
          ? ["none", "flam", "drag", "ruff"][q.o || 0]
          : layer === "t"
            ? q.t
              ? Math.round(Math.abs(q.t) * 100) + "% of a step " + (q.t < 0 ? "early" : "late")
              : "on time"
            : q.v.map((v) => pc(v)).join(", ");
function drawLane() {
  const f = fit($("sql"));
  if (!f) return;
  const { g, w: W, h: H } = f,
    o = lanesOf(S.pats[S.pt]),
    l = theLane() || { n: o.per * 4, rate: o.per, st: [] },
    cw = W / l.n,
    y1 = H - 16,
    c = col(S.sel),
    runs = beat >= 0 && S.playing,
    at = runs ? Math.floor((((beat * (S.pats[S.pt].mul || 1) * l.rate) % l.n) + l.n) % l.n) : -1;
  g.font = '11px "Hanken Grotesk",sans-serif';
  for (let j = 0; j < l.n; j++) {
    const x = j * cw,
      q = l.st[j],
      w = Math.max(1, cw - (cw > 12 ? 3 : 1));
    g.fillStyle = j === at ? "#53585b" : j % l.rate === 0 ? "#43474a" : "#393d40";
    g.fillRect(x, 0, w, y1);
    if (q) {
      g.fillStyle = c;
      g.globalAlpha = q.f ? 0.3 : 1;
      if (layer === "v") {
        const n = q.v.length;
        q.v.forEach((v, i) => g.fillRect(x + (i * w) / n, y1 - v * y1, Math.max(1, w / n - (n > 1 ? 1 : 0)), v * y1));
      } else if (layer === "t") {
        const v = (q.t || 0) * y1;
        g.fillRect(x, y1 / 2 - Math.max(v, 0) - 1, w, Math.abs(v) + 2);
      } else if (layer === "n" || layer === "o") {
        const n = layer === "n" ? q.v.length : q.o || 0,
          max = layer === "n" ? 8 : 3;
        for (let i = 0; i < n; i++) g.fillRect(x, y1 - ((i + 1) * y1) / max + 1, w, y1 / max - 2);
      } else g.fillRect(x, y1 - layGet(q) * y1, w, layGet(q) * y1);
      g.globalAlpha = 1;
    }
    if (cw > 13 || j % l.rate === 0) {
      const t = j % l.rate === 0 ? String(j / l.rate + 1) : String((j % l.rate) + 1);
      g.fillStyle = j % l.rate === 0 ? "#c9cccb" : "#6c7175";
      g.fillText(t, x + w / 2 - g.measureText(t).width / 2, H - 3);
    }
  }
}
{
  const c = $("sql");
  let d = false;
  const at = (e) => {
    const r = R(c),
      l = theLane(),
      o = lanesOf(S.pats[S.pt]),
      n = l?.n || o.per * 4,
      x = ((PX(e) - r.left) / r.width) * n;
    return { j: clamp(Math.floor(x), 0, n - 1), m: x - Math.floor(x), y: clamp(1 - (PY(e) - r.top) / (r.height - 16), 0, 1) };
  };
  const put = (e, first) => {
    const { j, m, y } = at(e);
    edit((o) => {
      const l = needLane(o, S.sel, penOf(S.sel));
      if (!l.st[j]) {
        /* a bar pulled up out of nothing is a new stroke. the other layers only change what is there */
        if (layer !== "v" || y < 0.03) return;
        l.st[j] = step(0.75);
      }
      if (layer === "v" && y < 0.03) {
        l.st[j] = null;
        say("empty");
        return;
      }
      layPut(l.st[j], y, Math.floor(m * l.st[j].v.length));
      say(LAYERS4.find((q) => q[0] === layer)[1] + ", step " + (j + 1) + ": " + laySay(l.st[j]));
    });
  };
  c.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    c.setPointerCapture(e.pointerId);
    d = true;
    put(e, true);
  });
  c.addEventListener("pointermove", (e) => d && put(e));
  for (const t of ["pointerup", "pointercancel"]) c.addEventListener(t, () => (d = false));
  c.addEventListener("dblclick", (e) => {
    const { j } = at(e);
    edit((o) => {
      const l = needLane(o, S.sel, penOf(S.sel)),
        q = l.st[j];
      if (q) Object.assign(q, { p: 1, o: 0, t: 0, v: [Math.max(...q.v)] });
    });
  });
}
let laneUp = [];
function laneUI() {
  const i = S.sel,
    o = lanesOf(S.pats[S.pt]),
    l = theLane();
  $("sqwho").textContent = shortName(S.seats[i]);
  $("sqwho").style.setProperty("--c", col(i));
  const b = $("sqst"),
    used = new Set(o.lanes.filter((l) => laneAt(l) === i && l.st.some((q) => q && !q.f)).map((l) => laneStroke(l, i))),
    key = S.seats[i].o + madeOf(i) + penOf(i) + [...used];
  if (b.dataset.key !== key) {
    b.dataset.key = key;
    b.replaceChildren(
      ...strokes(i).map((s, k) => {
        const x = el("button", (k === penOf(i) ? "on" : "") + (used.has(k) ? " used" : ""), s.n);
        x.style.setProperty("--c", col(i));
        x.dataset.i = "the row of this stroke. it is also what a click in the folded row puts in";
        x.onclick = () => {
          pen[S.seats[i].o] = k;
          strike(i, k, 0.75);
          seqUI();
        };
        return x;
      }),
    );
  }
  for (const x of $("sqly").children) x.classList.toggle("on", x.dataset.l === layer);
  $("sqoff").textContent = l?.off ? "unmute" : "mute";
  for (const f of laneUp) f();
}
{
  for (const [k, n, h] of LAYERS4) {
    const b = el("button", "", n);
    b.dataset.l = k;
    b.dataset.i = h;
    b.onclick = () => {
      layer = k;
      seqUI();
    };
    $("sqly").append(b);
  }
  const c = $("sqr"),
    L = () => theLane(),
    each = (f) => edit((o) => rowOf(o).forEach(f));
  laneUp.push(
    hbar(
      c,
      "step",
      "--c8",
      () =>
        Math.max(
          0,
          RATES.findIndex((q) => q[0] === (L()?.rate || perNow())),
        ) / 5,
      (x) => each((l) => regrid(l, RATES[Math.round(x * 5)][0])),
      () => rateSay(L()?.rate || perNow()),
      "how fine the steps of this row are. what is played stays where it is",
    ),
    hbar(
      c,
      "length",
      "--c8",
      () => ((L()?.n || 16) - 1) / 63,
      (x) => each((l) => setLen(l, 1 + x * 63)),
      () => (L()?.n || perNow() * 4) + " steps",
      "how many steps until this row begins again. rows of different lengths drift past each other",
    ),
    hbar(
      c,
      "offset",
      "--c8",
      () => (L()?.push || 0) + 0.5,
      (x) => each((l) => (l.push = Math.abs(x - 0.5) < 0.02 ? 0 : +(x - 0.5).toFixed(3))),
      () => ((v) => (v ? Math.round(Math.abs(v) * 100) + "% " + (v < 0 ? "early" : "late") : "on time"))(L()?.push || 0),
      "the whole row a little early or late",
      0.5,
    ),
  );
  const w = el("div", "chips"),
    B = (n, h, f, id) => {
      const b = el("button", "chip", n);
      b.dataset.i = h;
      if (id) b.id = id;
      b.onclick = () => {
        f();
        touched();
      };
      w.append(b);
    },
    turn = (d) =>
      each((l) => {
        const s = l.st.slice(0, l.n);
        for (let j = 0; j < l.n; j++) l.st[j] = s[(j - d + l.n) % l.n];
      });
  B("←", "one step to the left", () => turn(-1));
  B("→", "one step to the right", () => turn(1));
  B("mute", "silence this row in this pattern", () => each((l) => (l.off = !l.off)), "sqoff");
  B("clear", "empty this row", () => each((l) => l.st.fill(null)));
  c.append(w);
}

/* ---------- the line above the grid ---------- */
let headUps = [];
const bpmUp = () => S.view === "seq" && headUI();
function headUI() {
  const P = S.pats[S.pt];
  [...$("pnum").children].forEach((b, i) => {
    b.classList.toggle("on", i === S.pt);
    b.classList.toggle("none", isEmpty(S.pats[i]));
    b.classList.toggle("held", patHeld === i);
  });
  $("rname").textContent = patName();
  const L = liltOf(P),
    g = $("sqgr");
  g.classList.toggle("on", !!L);
  g.textContent = "groove: " + (L ? (L === ownGroove(P) ? "its own" : L.n) : "even");
  g.dataset.i = L
    ? L.i + " " + L.s
    : "uneven timing, as somebody has measured it. some rhythms have their own, any other can be borrowed. swing works on top";
  $("sqmul").textContent = { 0.5: "half speed", 1: "normal speed", 2: "double speed" }[P.mul || 1];
  $("sqkeep").disabled = !P.base;
  $("sqrec").classList.toggle("on", S.rec);
  for (const f of headUps) f();
}
{
  for (let i = 0; i < 4; i++) {
    const b = el("button", "", String(i + 1));
    b.dataset.i =
      "pattern " + (i + 1) + ". the key " + ["c-1", "c♯-1", "d-1", "e♭-1"][i] + " plays it for as long as it is held. right-click to copy or paste";
    b.setAttribute("aria-label", "pattern " + (i + 1));
    b.onclick = () => {
      S.pt = i;
      S.rec = false;
      sync();
      seqUI();
      touched();
    };
    b.oncontextmenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
      pop(
        e,
        [
          ["copy", () => (copied = { pat: clone(S.pats[i]) })],
          copied?.pat && [
            "paste",
            () => {
              S.pats[i] = clone(copied.pat);
              replay();
            },
          ],
          [
            "clear",
            () => {
              S.pats[i] = newPat();
              replay();
            },
          ],
        ],
        "pattern " + (i + 1),
      );
    };
    $("pnum").append(b);
  }
  $("rname").onclick = () => browse("r");
  const go = (d) => {
    const L = browseList("r"),
      now = strip(patName()),
      k = L.findIndex((q) => q.n === now);
    L[(k + d + L.length) % L.length]?.use();
  };
  $("rprev").onclick = () => go(-1);
  $("rnext").onclick = () => go(1);
  $("rsave").onclick = () => saveAs("r", $("rsave"), strip(patName()), keepRhythm);
  const c = $("sqctl");
  const lanes = () => (S.seats.length ? lanesOf(S.pats[S.pt]).lanes : []);
  headUps.push(
    hbar(
      c,
      "grid",
      "--c8",
      () =>
        Math.max(
          0,
          RATES.findIndex((q) => q[0] === (lanes()[0]?.rate || perNow())),
        ) / 5,
      (x) => {
        const v = RATES[Math.round(x * 5)][0];
        if (lanes().some((l) => l.rate !== v)) edit((o) => ((o.per = v), o.lanes.forEach((l) => regrid(l, v))));
      },
      () => (new Set(lanes().map((l) => l.rate)).size > 1 ? "mixed" : rateSay(lanes()[0]?.rate || perNow())),
      "how fine the steps are, for all rows at once. what is played stays where it is",
    ),
    hbar(
      c,
      "length",
      "--c8",
      () => (Math.min(16, S.seats.length ? spanOf(lanesOf(S.pats[S.pt])) : 4) - 1) / 15,
      (x) => {
        const b = 1 + Math.round(x * 15);
        if (Math.abs(b - spanOf(lanesOf(S.pats[S.pt]))) > 0.01) edit((o) => setBeats(o, b));
      },
      () => ((b) => +b.toFixed(2) + (b === 1 ? " beat" : " beats"))(S.seats.length ? spanOf(lanesOf(S.pats[S.pt])) : 4),
      "how long the pattern is. longer means more of the same. a single row can have a length of its own",
    ),
    hbar(
      c,
      "tempo",
      "--c8",
      () => (S.bpm - 35) / 185,
      (x) => {
        if (inSong()) {
          say("the tempo comes from the song");
          return;
        }
        S.bpm = Math.round(35 + x * 185);
        tell({ bpm: S.bpm });
      },
      () => Math.round(S.bpm) + " bpm",
      Host.on ? "the tempo of the song" : "a rhythm brings the middle of its usual tempo",
    ),
    hbar(
      c,
      "swing",
      "--c8",
      () => S.swing,
      (x) => {
        S.swing = x;
        sync();
      },
      () => (S.swing < 0.02 ? "straight" : pc(S.swing)),
      "every second step comes later",
      0,
    ),
    hbar(
      c,
      "density",
      "--c8",
      () => S.density,
      (x) => {
        S.density = x;
        sync();
        drawSteps();
      },
      () => pc(S.density),
      "less of it leaves out the soft strokes first",
      1,
    ),
    hbar(
      c,
      "ghost notes",
      "--c8",
      () => S.fill,
      (x) => {
        S.fill = x;
        sync();
        drawSteps();
      },
      () => (S.fill < 0.01 ? "off" : pc(S.fill)),
      "how often the player adds small strokes of their own: the outlines in the grid. at zero only what is written is played",
      0.25,
    ),
    hbar(
      c,
      "humanize",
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
    ),
  );
  $("sqgr").onclick = (e) => {
    const Q = S.pats[S.pt],
      own1 = ownGroove(Q),
      now = liltOf(Q),
      put = (v) => () => {
        Q.lilt = v;
        replay();
      };
    pop(
      e,
      [
        [["even", put(false), !now], ...(own1 ? [["its own, from " + (own1.n === Q.rh ? Q.rh : own1.n), put(true), now === own1]] : [])],
        "borrowed",
        LILT.filter((l) => l !== own1).map((l) => [l.n, put(l.id), now === l]),
      ],
      "groove",
    );
  };
  $("sqmul").onclick = () => {
    const Q = S.pats[S.pt];
    Q.mul = { 0.5: 1, 1: 2, 2: 0.5 }[Q.mul || 1];
    replay();
    touched();
  };
  $("sqroll").onclick = () => {
    rollIt();
    touched();
  };
  $("sqkeep").onclick = () => {
    S.pats[S.pt].base = null;
    say("the next roll starts from what you hear now");
    seqUI();
    touched();
  };
  headUps.push(
    hbar(
      $("sqwild"),
      "wild",
      "--c5",
      () => S.wild,
      (x) => (S.wild = x),
      () => pc(S.wild),
      "how far a roll may go",
      0.35,
    ),
  );
  $("sqrec").onclick = () => {
    S.rec = !S.rec;
    seqUI();
    if (S.rec && !S.playing) toggle(true);
    say(S.rec ? "everything you play by hand is written down now, with your timing" : "not recording");
  };
  const dg = $("dragm");
  dg.textContent = Host.on ? "drag to live" : "midi file";
  dg.dataset.i = Host.on
    ? "drag this pattern into a midi track. it plays the same drums, and you can change it there"
    : "save this pattern as a midi file";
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
  if (!Host.on && window.claude) dg.hidden = true; // an artifact may not hand out files
}
/* what was played by hand goes into the pattern, with its timing */
function wrote(o, k, v, when) {
  const i = seatAt(o);
  if (!S.rec || !S.playing || when < 0 || i < 0 || !strokes(i)[k]) return;
  edit((q) => {
    const l = needLane(q, i, k),
      at = when * (S.pats[S.pt].mul || 1);
    let x = (at * l.rate) % l.n;
    /* played between two steps: this row gets a finer grid, so that nothing is lost */
    if (l.rate <= 4 && Math.abs(x - Math.round(x)) > 0.27 && l.n * 2 <= 128) {
      regrid(l, l.rate * 2);
      x = (at * l.rate) % l.n;
    }
    const j = Math.round(x);
    l.st[j % l.n] = step(+v.toFixed(2), { o: S.orn < 4 ? S.orn : 0, t: +clamp(x - j, -0.5, 0.49).toFixed(3) });
  });
  touched();
}

/* ---------- two views: how it sounds, and what it plays ---------- */
function turnTo(v) {
  S.view = v;
  $("seq").hidden = v !== "seq";
  $("body").hidden = v === "seq";
  for (const b of $("views").querySelectorAll("button")) b.classList.toggle("on", b.dataset.v === v);
  benchTo(v === "seq" ? "ensemble" : S.page);
  rowKey = "";
  if (Host.on && cur) Host.send({ snap: cur, page: (v === "seq" ? "seq:" : "") + S.page });
  requestAnimationFrame(() => {
    seqUI();
    drawParts();
    PAGEUI[S.page]?.();
    wake();
  });
}
for (const b of $("views").querySelectorAll("button")) b.onclick = () => turnTo(b.dataset.v);
$("sqg").addEventListener("scroll", () => drawSteps());
