/* the part that runs on the audio thread when the page plays by itself: it only hands words on to the engine, the same words the plugin gets.
   there are two engines: the stage, and a bench beside it, for tastes and for the workshop. bench 1 plays along with the stage, bench 2 instead of it */
const core = {
  setup(bytes, sr, send) {
    const M = Math,
      mod = new WebAssembly.Module(bytes),
      one = () => new WebAssembly.Instance(mod, { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } }).exports;
    this.e = one();
    this.sr = sr;
    this.send = send;
    this.e.wake(sr);
    this.n = 0;
    this.bpm = 100;
    this.bench = 0;
    this.b = one();
    this.b.wake(sr);
    this.g = [1, 0];
    this.wipe = [0, 0]; // what is left to be wiped after one of them went quiet
    this.plays = 0;
    send({ ready: 1 });
  },
  floats(e, p, n) {
    return new Float32Array(e.memory.buffer, p, n);
  },
  /* the same words for either of them */
  to(e, m) {
    if (m.q) for (const k in m.q) e.set(+k, m.q[k]);
    if (m.piece)
      for (const [p, d] of m.piece) {
        const at = e.room(p);
        if (d) this.floats(e, at, d.length).set(d);
        e.piece(p, d ? d.length : 0);
      }
    if (m.bpm) e.tempo(m.bpm);
    if ("way" in m) e.way(m.way);
    if ("play" in m) {
      e.play(m.play ? 1 : 0);
      if (m.play) e.alone();
    }
    if (m.hit) e.strike(...m.hit);
    if (m.rollOn) e.rollOn(...m.rollOn);
    if (m.press) e.rollPress(...m.press);
    if (m.rollOff) e.rollOff(...m.rollOff);
    if (m.midi) e.midi(...m.midi);
    if (m.hush) e.hush();
  },
  on(m) {
    if (m.bench) {
      const q = m.bench;
      if ("on" in q && q.on !== this.bench) {
        const was = this.bench;
        this.bench = q.on;
        if (q.on === 2) this.to(this.b, { play: this.plays });
        else if (was === 2) this.to(this.b, { play: 0 });
      }
      this.to(this.b, q);
      return;
    }
    if (m.bpm) this.bpm = m.bpm;
    if ("play" in m) this.plays = m.play;
    const two = this.bench === 2;
    if (two && ("play" in m || m.midi || m.hush || m.bpm || "way" in m)) this.to(this.b, m);
    if (two && "play" in m) {
      this.e.play(m.play ? 1 : 0);
      if (m.play) this.e.alone();
    } else if (!(two && m.midi)) this.to(this.e, m);
  },
  fill(L, R) {
    const n = L.length,
      d = 128 / (0.03 * this.sr);
    for (let o = 0; o < n; o += 128) {
      for (let i = 0; i < 128; i++) L[o + i] = R[o + i] = 0;
      [this.e, this.b].forEach((e, k) => {
        const a = this.g[k],
          to = k ? +(this.bench > 0) : +(this.bench !== 2),
          b = to > a ? Math.min(1, a + d) : to < a ? Math.max(0, a - d) : a;
        if (a <= 0 && b <= 0 && !this.wipe[k]) return;
        if (this.wipe[k]) {
          e.still(20 - this.wipe[k]--);
          return;
        }
        this.g[k] = b;
        e.render(128, 0, 0, k && this.bench !== 2 ? 0 : this.bpm);
        const l = this.floats(e, e.outl(), 128),
          r = this.floats(e, e.outr(), 128);
        for (let i = 0; i < 128; i++) {
          const v = a + ((b - a) * i) / 128;
          L[o + i] += l[i] * v;
          R[o + i] += r[i] * v;
        }
        if (b <= 0) this.wipe[k] = 20;
      });
    }
    this.n += n;
    if (this.n > this.sr / 40) {
      this.n = 0;
      const e = this.bench === 2 ? this.b : this.e,
        c = e.nevents(),
        k = e.nplayed(),
        mv = [],
        at = [],
        seats = [];
      for (let i = 0; i < 8; i++) {
        mv.push(e.modval(i, 8));
        seats.push(e.level(i));
      }
      for (let i = -1; i < 8; i++) for (let j = 0; j < 3; j++) at.push(e.at(i, j));
      const held = [];
      for (let i = 0; i < 128; i++) if (e.held(i)) held.push(i);
      this.send({
        bench: this.bench,
        ev: c ? this.floats(e, e.events(), c * 6).slice() : null,
        pl: k ? this.floats(e, e.played(), k * 4).slice() : null,
        lv: e.peak(),
        alive: e.alive(),
        beat: e.beat(),
        state: e.playing(),
        pat: e.pattern(),
        wheel: this.e.wheelAt(),
        mv,
        ml: Array.from({ length: e.nlinked() }, (_, i) => e.linked(i)),
        at,
        seats,
        turn: e.turnAt(),
        held,
      });
    }
  },
};
