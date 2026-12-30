/* part of app.js, put in its place by tools/build_ui.py: who sits on which keys.
   above the keyboard every drum stands over its range. carried onto the range of another, the two are played by the same keys */

const together = (i) =>
    S.keys === "one"
      ? [...S.seats.keys()].filter((k) => k !== i)
      : [...S.seats.keys()].filter((k) => k !== i && rangeOf(S.seats[k]) === rangeOf(S.seats[i])),
  /* a range nobody else is on, its own if it can be */
  freeRange = (s) => {
    const used = new Set(S.seats.filter((q) => q !== s).map(rangeOf));
    return [s.o, 0, 1, 2, 3, 4, 5, 6, 7].find((r) => !used.has(r));
  },
  toRange = (s, r) => {
    if (r === s.o) delete s.r;
    else s.r = r;
  };
const listed = (L) => (L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L.at(-1));
function shareKeys(i, r) {
  const s = S.seats[i];
  if (S.keys === "one") S.keys = "octaves";
  toRange(s, r < 0 ? freeRange(s) : r);
  drawKeys();
  rebuild();
  touched();
  const L = together(i);
  say(
    L.length
      ? "one key plays " +
          listed([i, ...L].map((k) => shortName(S.seats[k]))) +
          " now: low strokes with low ones, sharp ones with sharp ones. each keeps its loudness, its pitch and its place"
      : shortName(s) + " has keys of its own" + (S.keys === "row" ? "" : ", from " + rangeName(rangeOf(s))),
  );
}
/* for the menus: who it shares its keys with */
function keysMenu(i) {
  const L = S.keys === "one" ? [] : together(i);
  if (S.seats.length < 2 || S.keys === "one") return [];
  return [
    "on the same keys as",
    [...S.seats.keys()]
      .filter((k) => k !== i)
      .map((k) => [shortName(S.seats[k]), () => shareKeys(i, L.includes(k) ? -1 : rangeOf(S.seats[k])), L.includes(k)]),
    L.length ? ["keys of its own", () => shareKeys(i, -1)] : null,
  ];
}
let rngKey = "",
  carry = null; // the drum that is being carried over the keyboard
function rangesUI() {
  const b = $("rng"),
    none = benchKeys() || !S.seats.length;
  b.hidden = none;
  if (none) {
    rngKey = "";
    return;
  }
  const { from, end, whites } = layout(),
    n = whites.length,
    /* where a key begins, counted in white ones */
    at = (m) => whites.filter((q) => q < m).length - (BLK.includes(m % 12) ? 0.31 : 0),
    Zs = zones.filter((z) => z.from < end).map((z) => ({ ...z, end: Math.min(z.end, end) }));
  if (S.keys === "row" && Zs.length && Zs.at(-1).end < end) Zs.push({ from: Zs.at(-1).end, end, r: -1, L: [] });
  const key = JSON.stringify([Zs, from, end, S.sel, S.keys, S.seats.map((s) => [s.o, seatName(s), quietNow(s)])]);
  if (key === rngKey) return;
  rngKey = key;
  b.replaceChildren();
  for (const z of Zs) {
    const q = el("div", "zn" + (z.L.length ? "" : " none")),
      x0 = (at(z.from) / n) * 100,
      x1 = (at(z.end) / n) * 100;
    q.r = z.r;
    q.style.left = x0 + "%";
    q.style.width = `calc(${x1 - x0}% - 3px)`;
    if (z.L.length) {
      const w = 100 / z.L.length;
      q.style.setProperty("--g", `linear-gradient(90deg, ${z.L.map((i, j) => `${col(i)} ${j * w}% ${(j + 1) * w}%`).join(", ")})`);
    }
    z.L.forEach((i, j) => {
      const s = S.seats[i],
        c = el("button", "rc" + (i === S.sel ? " on" : "") + (quietNow(s) ? " dim" : ""));
      if (j) q.append(el("i", "", "+"));
      c.style.setProperty("--c", COL[s.o]);
      c.dataset.seat = s.o;
      c.append(el("span", "sq"), el("span", "nm", shortName(s)));
      c.dataset.i =
        S.keys === "one"
          ? seatName(s) + ". every drum is on the same keys now. choose an octave each to share keys between some of them only"
          : z.L.length > 1
            ? listed(z.L.map((k) => shortName(S.seats[k]))) + " share these keys. drag one away to give it keys of its own"
            : seatName(s) + ". drag it onto the keys of another drum, and one key plays both. right-click for a list";
      c.onpointerdown = (e) => carryDrum(e, i);
      c.onclick = () => {
        if (carry === "done") return void (carry = null);
        pickSeat(i);
        strike(i, 0, 0.75);
      };
      c.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        pickSeat(i);
        const L = keysMenu(i);
        if (L.length) pop(e, L, seatName(s));
      };
      q.append(c);
    });
    if (!z.L.length) q.append(el("span", "here", "here"));
    b.append(q);
  }
}
function carryDrum(e, i) {
  if (e.button || S.keys === "one" || S.seats.length < 2) return;
  const x0 = e.clientX,
    y0 = e.clientY,
    id = e.pointerId,
    b = $("rng");
  let g = null,
    over = null;
  carry = null;
  const mv = (q) => {
    if (q.pointerId !== id) return;
    if (!g) {
      if (Math.hypot(q.clientX - x0, q.clientY - y0) < 6) return;
      g = el("div", "ghost", shortName(S.seats[i]));
      g.style.background = col(i);
      document.body.append(g);
      b.classList.add("carry");
      pickSeat(i);
    }
    g.style.left = q.clientX + 12 + "px";
    g.style.top = q.clientY - 10 + "px";
    const y = q.clientY,
      top = b.getBoundingClientRect().top - 30,
      low = $("kb").getBoundingClientRect().bottom + 20;
    over = null;
    for (const z of b.children) {
      const r = z.getBoundingClientRect(),
        on = y > top && y < low && q.clientX >= r.left - 1 && q.clientX < r.right + 3;
      z.classList.toggle("over", on);
      if (on) over = z;
    }
    if (over) {
      const L = [...S.seats.keys()].filter((k) => k !== i && over.r >= 0 && rangeOf(S.seats[k]) === over.r);
      say(
        L.length
          ? "let go, and one key plays " + listed([i, ...L].map((k) => shortName(S.seats[k])))
          : "let go, and " + shortName(S.seats[i]) + " sits here alone",
      );
    } else say("carry it over the keys of another drum");
  };
  const up = (q) => {
    if (q.pointerId !== id) return;
    removeEventListener("pointermove", mv);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    if (!g) return;
    carry = "done";
    setTimeout(() => (carry = null), 0);
    g.remove();
    b.classList.remove("carry");
    for (const z of b.children) z.classList.remove("over");
    if (over && q.type === "pointerup" && (over.r < 0 || over.r !== rangeOf(S.seats[i]))) shareKeys(i, over.r);
  };
  addEventListener("pointermove", mv);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}
