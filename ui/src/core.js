/* the part that runs on the audio thread when the page plays by itself: it only hands words on to the engine, the same words the plugin gets */
const core = {
  setup(bytes, sr, send) {
    const M = Math;
    this.e = new WebAssembly.Instance(new WebAssembly.Module(bytes), { env: { sin: M.sin, cos: M.cos, exp: M.exp, log: M.log, pow: M.pow } }).exports;
    this.sr = sr;
    this.send = send;
    this.e.wake(sr);
    this.n = 0;
    this.was = "";
    this.bpm = 100;
    send({ ready: 1 });
  },
  floats(p, n) {
    return new Float32Array(this.e.memory.buffer, p, n);
  },
  on(m) {
    const e = this.e;
    if (m.bpm) this.bpm = m.bpm;
    if (m.q) for (const k in m.q) e.set(+k, m.q[k]);
    if (m.piece)
      for (const [p, d] of m.piece) {
        const at = e.room(p);
        if (d) this.floats(at, d.length).set(d);
        e.piece(p, d ? d.length : 0);
      }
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
  fill(L, R) {
    const e = this.e,
      n = L.length;
    for (let o = 0; o < n; o += 128) {
      e.render(128, 0, 0, this.bpm);
      L.set(this.floats(e.outl(), 128), o);
      R.set(this.floats(e.outr(), 128), o);
    }
    this.n += n;
    if (this.n > this.sr / 40) {
      this.n = 0;
      const c = e.nevents(),
        k = e.nplayed(),
        mv = [],
        at = [];
      for (let i = 0; i < 8; i++) mv.push(e.modval(i, 8));
      for (let i = -1; i < 8; i++) for (let j = 0; j < 3; j++) at.push(e.at(i, j));
      const held = [];
      for (let i = 0; i < 128; i++) if (e.held(i)) held.push(i);
      this.send({
        ev: c ? this.floats(e.events(), c * 6).slice() : null,
        pl: k ? this.floats(e.played(), k * 4).slice() : null,
        lv: e.peak(),
        alive: e.alive(),
        beat: e.beat(),
        state: e.playing(),
        wheel: e.wheelAt(),
        mv,
        at,
        turn: e.turnAt(),
        held,
      });
    }
  },
};
