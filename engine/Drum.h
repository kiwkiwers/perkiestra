// A whole drum: one to three bodies, what lies on them or hangs in them, the noise of the touch, and the synth that listens to it.
#pragma once
#include "Skin.h"

struct Svf {
  float a = 0, b = 0;
  inline void run(float in, float g, float k, float& lp, float& bp) {
    const float h = 1 / (1 + g * (g + k)), v3 = in - b, v1 = h * (a + g * v3), v2 = b + g * v1;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    lp = v2;
    bp = v1;
  }
};

struct Res2 {
  float a = 0, b = 0, c = 0, s = 0;
  void set(float rate, float hz, float sec) {
    const float r = Exp(-1 / (sec * rate)), w = TAU * mn(hz, rate * .45f) / rate;
    c = r * Cos(w);
    s = r * Sin(w);
  }
  inline float run(float x) {
    const float y = a * c - b * s + x;
    b = a * s + b * c;
    a = y;
    return b;
  }
};
struct Loose {
  Cx* cx = nullptr;
  float t[5], w[5], pan[5], env = 0;
  Res2 r[5][2];
  bool on = false;
  void make(Rng& g) {
    on = false;
    env = 0;
    for (int i = 0; i < 5; ++i) {
      const float h = g.u(), q = g.u();
      w[i] = .5f + h;
      pan[i] = 2 * q - 1;
      const float f = 950 * Ex2(h * 2.2f);
      r[i][0].set(SR, f, .012f + .03f * q);
      r[i][1].set(SR, f * (2.3f + .9f * q), .006f + .016f * h);
      t[i] = 99;
      r[i][0].a = r[i][0].b = r[i][1].a = r[i][1].b = 0;
    }
  }
  void run(const float* x, float amt, float* L, float* R, Rng& g) {
    const float dc = Exp(-1 / (.018f * SR));
    float top = 0;
    for (int n = 0; n < B; ++n) {
      env = mx(Abs(x[n]), env * dc);
      for (int i = 0; i < 5; ++i) {
        float k = 0;
        if (--t[i] <= 0) {
          const float e = env * w[i] * 2.2f;
          if (e > .02f && i < 1 + (int)(amt * 5)) {
            k = Sqrt(mn(1.f, e)) * (.35f + .65f * g.u());
            t[i] = (.0035f + .021f * Sqrt(mn(1.f, e)) * (.4f + g.u())) * SR;
          } else t[i] = .004f * SR;
        }
        const float y = (r[i][0].run(k * .5f) + r[i][1].run(k * .3f)) * amt * .16f;
        L[n] += y * (1 - .6f * pan[i]);
        R[n] += y * (1 + .6f * pan[i]);
        top = mx(top, Abs(y));
      }
    }
    on = env > 1e-4f || top > 1e-5f;
  }
};
struct Cup {
  Cx* cx = nullptr;
  Res2 r[3];
  float e = 0, left = 0;
  void strike(Rng& g, float hard) {
    static const float lo[3] = {2500, 4300, 7300};
    for (int i = 0; i < 3; ++i) r[i].set(SR, lo[i] * f[i], (.07f - .017f * i) * (.7f + .5f * g.u()));
    e = Pow(mx(.02f, hard), 1.2f);
    left = .5f * SR;
  }
  float f[3] = {1, 1, 1};
  void make(Rng& g) {
    for (auto& q : f) q = Ex2(.65f * g.u());
    left = 0;
    for (auto& q : r) q.a = q.b = 0;
  }
  void run(float amt, float* L, float* R) {
    if (left <= 0) return;
    left -= B;
    float x = e * amt;
    e = 0;
    for (int n = 0; n < B; ++n) {
      const float a = r[0].run(x), b = r[1].run(x * .6f), c = r[2].run(x * .4f);
      x = 0;
      L[n] += a + b * .7f + c * .4f;
      R[n] += a + b * .4f + c * .7f;
    }
  }
};

// many small things that clash at random: jingles on a hoop, seeds in a gourd, sand between two skins. energy goes in with every stroke and runs out again
struct Rattle {
  Cx* cx = nullptr;
  float e = 0, q = 0, k = 1, l = 0;
  int n = 0;
  alignas(16) float x[32], y[32], c[32], s[32], g[32];
  void make(Rng& rg, float many, float f, float t) {
    n = 0;
    e = q = l = 0;
    if (many <= 0) return;
    for (int j = 0; j < 8; ++j)
      for (int p = 0; p < 4; ++p) {
        static const float w4[4] = {1, 1.52f, 2.18f, 2.93f};
        const float fq = f * w4[p] * (1 + .16f * rg.b()), T = t * (.6f + .8f * rg.u()) / (1 + .25f * p);
        const float R = Exp(-6.91f / (T * SR)), w = TAU * mn(fq, SR * .43f) / SR;
        const int i = n++;
        c[i] = R * Cos(w);
        s[i] = R * Sin(w);
        x[i] = y[i] = 0;
        g[i] = (.4f + .6f * rg.u()) / (1 + .25f * p);
      }
  }
  // sec: it takes them so long to get going
  void feed(float a, float sec) {
    if (sec > .0008f) {
      q += a;
      k = 1 - Exp(-B / (sec * SR));
    } else e += a;
    e = mn(2.f, e);
    q = mn(3.f, q);
  }
  void run(float many, float gain, float perSec, float dies, Rng& rg, float* L, float* R, bool& any) {
    if (q > 1e-5f) {
      e = mn(2.f, e + q * k);
      q *= 1 - k;
    } else q = 0;
    if (e < 1e-4f && l < 1e-9f && q <= 0) {
      e = 0;
      return;
    }
    any = true;
    const float rate = perSec / SR, d = Exp(-1 / (dies * SR));
    f4 l4[B], r4[B];
    for (int i = 0; i < B; ++i) l4[i] = r4[i] = v4(0);
    int at[8], who[8], na = 0;
    float am[8];
    for (int i = 0; i < B; ++i) {
      if (rg.u() < rate && na < 8) {
        at[na] = i;
        who[na] = rg.n() & 7;
        if (who[na] >= (int)many) who[na] %= (int)many;
        am[na] = e * e * (.2f + .8f * rg.u()) * .5f;
        ++na;
      }
      e *= d;
    }
    float en = 0;
    for (int o = 0; o < n; o += 4) {
      const int j = o >> 2;
      if (j >= (int)many) break;
      f4 X = *(f4*)(x + o), Y = *(f4*)(y + o);
      const f4 C = *(f4*)(c + o), S = *(f4*)(s + o), G = *(f4*)(g + o);
      const float pn = (j & 1) ? .62f : .38f;
      const f4 gl = G * v4(pn), gr = G * v4(1 - pn);
      int i = 0;
      for (int t1 = 0; t1 < B; ++t1) {
        while (i < na && at[i] <= t1) {
          if (who[i] == j) X = X + v4(am[i]);
          ++i;
        }
        const f4 t = X * C - Y * S;
        Y = X * S + Y * C;
        X = t;
        l4[t1] = l4[t1] + Y * gl;
        r4[t1] = r4[t1] + Y * gr;
      }
      *(f4*)(x + o) = X;
      *(f4*)(y + o) = Y;
      en += hsum(X * X + Y * Y);
    }
    l = en;
    for (int i = 0; i < B; ++i) {
      L[i] += gain * hsum(l4[i]);
      R[i] += gain * hsum(r4[i]);
    }
  }
};

struct Drum {
  Cx* cx = nullptr;
  void join(Cx* c) {
    cx = loose.cx = cup.cx = jin.cx = grs.cx = c;
    for (auto& q : b) q.cx = c;
  }
  Loose loose;
  Cup cup;
  float thin = 1, thinG = 1;
  inline float grain() { return (thin >= 1 ? rg.b() : (rg.u() < thin ? rg.b() * thinG : 0.f)) * cx->wide; }
  DrumS s;
  Body b[BOD];
  int last = 0;
  Rng rg;
  float since = 9, hear = 1; // hear: how much it listens to the others. a drum that was just struck speaks, the rest listen, so nothing can feed back
  // wires on the skin
  float wh[16], wv[16], wg[16], wp = 0, wlp = 0;
  int wq = 0;
  alignas(16) float wx[8], wy[8], wc[8], ws[8];
  Rattle jin, grs; // jingles on it, grains in it
  struct {
    int left = 0;
    float j = 0, g = 0;
  } rubs; // what a rubbing finger keeps shaking
  // the noise of the touch itself
  struct Tap {
    bool on = false;
    int t = 0, len = 0;
    float e = 0, d = 0, g = 0, k = 0;
    Svf f;
  } tap[4];
  int tn = 0;
  // what is left between the partials: a breath of noise that moves with the skin
  float re = 0, rd = 0, rc = 0, rl = 0, rr = 0, rpk = 1e-6f;
  // synth
  float hz = .01f, hl = 0, hr = 0, hl2 = 0, hr2 = 0, ph = 0, ph2 = 0, pm = 0, env = 0, amt = 0, drift = 0;
  Svf fl, fr2;
  float act = 0;
  DrumS da, db;
  bool two = false;
  u32 sd0 = 1;
  int me = 0;
  float tone = 1, was[8] = {}; // was: the settings the bank was last set with
  // how this player's drum differs from the first one's, -1 to 1: size, how long it rings, and every body a little by itself. par.odd says how much of it there is
  float size = 0, rings = 0, each[BOD] = {};
  static float oddly(float x) { return x * (.5f + 3 * x); } // semitones at the far end: 1 at the middle of the control, 3.5 at the top
  static float lin(float a, float b, float q) { return a + (b - a) * q; }
  static float geo(float a, float b, float q) { return a > 0 && b > 0 ? Exp(Log(a) * (1 - q) + Log(b) * q) : lin(a, b, q); }
  float pull(const DrumS& q, int i) const { return q.note[i] > 0 && par.tune > 0 ? Pow(q.note[i], par.tune) : 1.f; }
  // every end of the three pairs is as loud as the drum it came from
  float evenOut(const DrumS& q) const {
    float d = 0;
    const float v[3] = {par.tone3, par.hit3, par.amt3};
    for (int i = 0; i < 3; ++i) {
      const float* t = q.even + i * 4;
      const float x = mn(1.f, Abs(v[i])), h = v[i] < 0 ? t[1] : t[2], f = v[i] < 0 ? t[0] : t[3];
      d += x < .5f ? h * x * 2 : h + (f - h) * (x - .5f) * 2;
    }
    return Pow(10.f, -d / 20);
  }
  void blend(float q) {
    s = da;
    s.level = da.level * evenOut(da);
    if (!two || q <= 0) return;
    const DrumS& e = db;
    s.level = geo(s.level, e.level * evenOut(e), q);
    s.nb = mx(da.nb, e.nb);
    s.x0 = lin(da.x0, e.x0, q);
    s.x1 = geo(da.x1, e.x1, q);
    s.wn = mx(da.wn, e.wn);
    s.wg = lin(da.wn > 0 ? da.wg : 0, e.wn > 0 ? e.wg : 0, q);
    s.wt = da.wn > 0 ? (e.wn > 0 ? geo(da.wt, e.wt, q) : da.wt) : e.wt;
    s.jn = mx(da.jn, e.jn);
    s.jg = lin(da.jn > 0 ? da.jg : 0, e.jn > 0 ? e.jg : 0, q);
    s.jr = da.jn > 0 ? (e.jn > 0 ? geo(da.jr, e.jr, q) : da.jr) : e.jr;
    s.jd = da.jn > 0 ? da.jd : e.jd;
    s.ja = da.jn > 0 ? da.ja : e.ja;
    s.gn = mx(da.gn, e.gn);
    s.gg = lin(da.gn > 0 ? da.gg : 0, e.gn > 0 ? e.gg : 0, q);
    s.gr = da.gn > 0 ? (e.gn > 0 ? geo(da.gr, e.gr, q) : da.gr) : e.gr;
    s.gd = da.gn > 0 ? da.gd : e.gd;
    s.ga = da.gn > 0 ? da.ga : e.ga;
    for (int k = 0; k < 4; ++k) s.syn[k] = lin(da.syn[k], e.syn[k], q);
    for (int i = 0; i < STR; ++i) {
      StrokeS& o = s.s[i];
      const StrokeS& u = e.s[i];
      const float b0 = o.body, h = q < .5f ? o.hand : u.hand, b2 = q < .5f ? o.b2 : u.b2, b3 = q < .5f ? o.b3 : u.b3, rub = q < .5f ? o.rub : u.rub;
      float* p = (float*)&o;
      const float* w = (const float*)&u;
      for (int k = 0; k < kStroke; ++k) p[k] = k == 3 || k == 5 || k == 7 || k == 10 || k == 17 ? geo(p[k], w[k], q) : lin(p[k], w[k], q);
      o.body = b0;
      o.hand = h;
      o.b2 = b2;
      o.b3 = b3;
      o.rub = rub;
      o.fing = (float)(int)(o.fing + .5f);
      if (!(q < 1)) o.bounce = u.bounce;
    }
    for (int i = 0; i < BOD; ++i)
      if (i >= (int)da.nb) s.b[i] = e.b[i];
  }
  void retune(bool keep, bool all) {
    const float q = two ? par.morph : 0, ringAll = par.ring;
    float bt[BOD];
    for (int i = 0; i < BOD; ++i) bt[i] = Ex2((size * oddly(par.odd) + each[i] * .45f * par.odd) / 12);
    par.ring = cl(ringAll + rings * .3f * par.odd, -1, 1);
    if (all)
      for (int i = 0; i < BOD; ++i) {
        if (i < (int)da.nb) b[i].build(tabs[me][0][i], da.b[i], sd0 * 7 + i * 131 + 3, bt[i] * pull(da, i));
        if (two && i < (int)db.nb) b[i].build(tabs[me][1][i], db.b[i], sd0 * 7 + i * 131 + 3, bt[i] * pull(db, i));
      }
    blend(q);
    for (int i = 0; i < (int)s.nb; ++i) {
      const bool a = i < (int)da.nb, b2 = two && i < (int)db.nb;
      b[i].load(tabs[me][a ? 0 : 1][i], a && b2 ? &tabs[me][1][i] : nullptr, q, keep, tone);
    }
    par.ring = ringAll;
    was[0] = par.ring;
    was[1] = par.tone3;
    was[2] = par.hit3;
    was[3] = q;
    was[4] = tone;
    was[5] = par.tune;
    was[6] = par.amt3;
    was[7] = differs() ? par.odd : 0;
    float lo = 1e9f;
    for (int i = 0; i < (int)s.nb; ++i) {
      lo = mn(lo, s.b[i].f0);
      if (s.b[i].cavG > 0) lo = mn(lo, s.b[i].cavF);
    }
    hz = 1 - Exp(-TAU * lo * tone * .33f / SR);
  }
  // a control moved while it was ringing: set the bank again, and let it ring on
  bool differs() const { return size != 0 || rings != 0; }
  bool moved() const { return differs() && Abs(par.odd - was[7]) > .012f; }
  bool stale() const {
    return moved() || Abs(par.ring - was[0]) > .012f || Abs(par.tone3 - was[1]) > .012f || Abs(par.hit3 - was[2]) > .012f || Abs(par.tune - was[5]) > .004f ||
           Abs(par.amt3 - was[6]) > .012f || (two && Abs(par.morph - was[3]) > .0015f);
  }
  void fresh() {
    const bool all =
        moved() || Abs(par.ring - was[0]) > .012f || Abs(par.tone3 - was[1]) > .012f || Abs(par.hit3 - was[2]) > .012f || Abs(par.tune - was[5]) > .004f;
    retune(true, all);
  }
  void make(const DrumS& A, const DrumS* Bq, u32 seed, bool first, int who) {
    da = A;
    two = Bq != nullptr;
    if (Bq) db = *Bq;
    sd0 = seed;
    me = who;
    tone = 1;
    rg.seed(seed);
    for (int i = 0; i < BOD; ++i) {
      each[i] = first ? 0.f : cl(rg.g() * .5f, -1, 1);
      b[i].rg.seed(seed * 7 + i * 131 + 3);
    }
    retune(false, true);
    DrumS S = s;
    if (two) {
      if (!(A.wn > 0)) {
        S.wf = Bq->wf;
        S.wl = Bq->wl;
      }
      if (!(A.jn > 0)) {
        S.jf = Bq->jf;
        S.jt = Bq->jt;
      }
      if (!(A.gn > 0)) {
        S.gf = Bq->gf;
        S.gt = Bq->gt;
      }
    }
    for (int i = 0; i < 16; ++i) {
      wh[i] = 0;
      wv[i] = 0;
      wg[i] = .7f + .6f * rg.u();
    }
    wq = 0;
    wp = wlp = 0;
    for (int i = 0; i < 8; ++i) {
      const float f = S.wf * Pow(2.f, (i - 3) * .42f + .2f * rg.b()), T = mx(.015f, S.wl * (1.2f - .1f * i));
      const float R = Exp(-6.91f / (T * SR)), w = TAU * mn(f, SR * .42f) / SR;
      wc[i] = R * Cos(w);
      ws[i] = R * Sin(w);
      wx[i] = wy[i] = 0;
    }
    jin.make(rg, S.jn, S.jf, S.jt);
    grs.make(rg, S.gn, S.gf, S.gt);
    rubs.left = 0;
    hl = hr = hl2 = hr2 = 0;
    rback = 0;
    re = rl = rr = 0;
    rpk = 1e-6f;
    loose.make(rg);
    cup.make(rg);
    for (auto& q : tap) q.on = false;
    env = amt = 0;
    since = 9;
    act = 0;
  }
  bool live() const {
    if (act > 0) return true;
    for (int i = 0; i < (int)s.nb; ++i)
      if (b[i].live) return true;
    return false;
  }
  // one stroke. at: sample inside the coming block, hr: place (0 middle, 1 edge), a: angle
  int rback = 0;
  float wsoft = 1;
  void strike(int si, float v, int at, float dr, float a, int D = 0) {
    const StrokeS& q = s.s[si];
    const int bi = (int)q.body < (int)s.nb ? (int)q.body : 0;
    Body& o = b[bi];
    const float hard =
        Pow(mx(.03f, v), -.32f) * Pow(2.f, (0.5f - par.touch) * 3.2f + .5f * pos(par.damp) + 1.5f * neg(par.hit3) - 1.5f * pos(par.hit3));
    const float sf = cl(Log(q.ct * .5f) * 1.0f, 0, 1) * (o.s.kind > .5f && o.s.kind < 1.5f ? .35f : 1.f), dn = mn(1.f, v / .8f),
                gv = cl((.8f - v) / .72f, 0, 1), rise = .13f + .37f * (.10f + .90f * sf) * Sqrt(gv);
    const float ct = mn(q.ct * hard * Pow(dn, -.6f * sf), mx(q.ct * hard, 800 / mx(30.f, o.fRef))) * .001f * SR;
    const float r = cl(q.r + dr * q.scat + par.spot * .55f, 0.f, .97f);
    const float force = Pow(v, 1.55f) * q.gain * (o.s.kind > .5f && o.s.casc > 4 && v < .8f ? Pow(mx(.05f, v) / .8f, -.75f) : 1.f);
    const float tz = mn(.9f, (q.choke > 0 ? .25f + .6f * q.choke : .06f) * (.4f + .6f * v));
    if (D <= 0) o.touch(tz);
    if (q.choke > 0) {
      o.damp = q.choke * q.choke * .0042f;
      o.hold = q.hold > 0 ? (int)(q.hold * .001f * SR / B) + 1 : 0;
    } else {
      o.damp = 0;
      o.hold = 0;
    }
    if (q.glT > 0) {
      o.glA = q.glA;
      o.glB = 1 + (q.glB - 1) * (.6f + .5f * v);
      o.glT = o.glN = (int)(q.glT * .001f * SR / B) + 1;
    } else {
      o.glide = 1;
      o.glN = 0;
    }
    if (D > 0) {
      o.hitBack(r, a, force, (int)ct, D, rise);
      if (q.g2 > 0 && (int)q.b2 < (int)s.nb) b[(int)q.b2].hitBack(r * .8f, a + 1, force * q.g2, (int)(ct * 1.3f), D);
      if (q.g3 > 0 && (int)q.b3 < (int)s.nb) b[(int)q.b3].hitBack(r * .7f, a + 2, force * q.g3, (int)(ct * 1.2f), D);
      o.shape(o.c[o.cn].phi, r, a);
      o.note(o.c[o.cn], ct / SR);
      const float x1 = mx(.03f, s.x1);
      rd = Exp(6.91f / (x1 * SR));
      re = force * mx(.3f, s.x0) * .055f * (.25f + 1.2f * par.rattle) * Exp(-6.91f * D / (x1 * SR));
      rc = mn(.5f, TAU * mx(900.f, q.nf) / SR);
      rback = D;
      if (s.jn > 0) jin.e = mx(jin.e, q.jing * v * .25f);
      if (s.gn > 0) grs.e = mx(grs.e, q.grn * v * .25f);
      last = bi;
      since = 0;
      act = 1;
      return;
    }
    const int nf = q.rub > 0 ? 0 : q.fing < 1.5f ? 1 : (int)q.fing, len = q.rub > 0 ? (int)(mx(40.f, q.hold) * .001f * SR) : 0;
    if (len) o.drag(at, r, a, force * .5f, (int)ct, q.rub * (.86f + .28f * v), len, q.noise * .5f);
    for (int i = 0; i < nf; ++i) {
      const float da = i ? rg.b() * .35f : 0, rr = cl(r + (i ? rg.b() * .1f : 0), 0, .97f);
      o.hit(at + (i ? (int)(rg.u() * q.fsp * .001f * SR) : 0), rr, a + da, force / Sqrt((float)nf) * (i ? .5f + .7f * rg.u() : 1),
            (int)(ct * (i ? .8f + .5f * rg.u() : 1)), q.noise * .5f * dn, rise);
    }
    o.note(o.c[(o.cn + CN - 1) % CN], ct / SR);
    if (q.g2 > 0 && (int)q.b2 < (int)s.nb) b[(int)q.b2].hit(at, r * .8f, a + 1, force * q.g2, (int)(ct * 1.3f), 0, rise);
    if (q.g3 > 0 && (int)q.b3 < (int)s.nb) b[(int)q.b3].hit(at, r * .7f, a + 2, force * q.g3, (int)(ct * 1.2f), 0, rise);
    if (q.noise > 0) {
      Tap& p = tap[tn];
      tn = (tn + 1) % 4;
      p.on = true;
      p.t = -at;
      p.e = force * Pow(dn, .15f + 2.4f * sf) * q.noise * .16f * (.3f + 1.17f * par.rattle);
      p.d = Exp(-1 / (mx(.0012f, q.ct * .0011f * hard) * SR));
      p.g = (float)(jsin(PI * mn(.4f, q.nf * Pow(mx(.05f, v), .25f) / SR)) / jcos(PI * mn(.4f, q.nf * Pow(mx(.05f, v), .25f) / SR)));
      p.f.a = p.f.b = 0;
      p.len = len;
      if (len) {
        p.e *= .3f;
        p.k = 0;
      }
    }
    if (rback > 0) {
      rback = 0;
      re = 0;
    }
    if (s.x0 > 0 && !len) {
      re = re * .5f + force * Pow(dn, .1f + 2.2f * sf) * s.x0 * .055f * (.25f + 1.2f * par.rattle);
      rd = Exp(-6.91f / (mx(.03f, s.x1 * (q.choke > .3f ? .35f : 1.f)) * SR));
      rc = mn(.85f, TAU * mx(1300.f, q.nf * 1.5f) * (.5f + .7f * v) / SR);
    }
    wsoft = Pow(mx(.03f, mn(1.f, v / .8f)), 1.7f);
    if (len) {
      rubs.left = len;
      rubs.j = q.jing * v;
      rubs.g = q.grn * v;
    } else {
      const float slow = q.ct > 8 ? q.ct * .0005f : 0; // a slow push takes its time
      if (s.jn > 0) jin.feed(q.jing * v * (.7f + .5f * v), mx(s.ja, slow));
      if (s.gn > 0) grs.feed(q.grn * v * (.7f + .5f * v), mx(s.ga, slow));
    }
    last = bi;
    since = -at / SR;
    act = 1;
    if (par.hit3 > 0) cup.strike(rg, v);
    {
      const float po = neg(par.amt3);
      thin = po > .02f ? .5f * Ex2(-8.2f * Pow(po, .8f)) : 1.f;
      thinG = mn(9.f, 1 / Sqrt(thin));
    }
  }
  void still() {
    for (auto& q : b) {
      for (int k = 0; k < MM; ++k) q.x[k] = q.y[k] = 0;
      for (auto& g : q.ge) g = 0;
      for (auto& c : q.c) c.on = false;
      q.rv.on = q.live = false;
      q.en = q.low = q.casc = q.damp = 0;
      q.hold = 0;
      q.bend = q.glide = 1;
      q.glN = 0;
    }
    Rattle* two2[2] = {&jin, &grs};
    for (auto* r : two2) {
      r->e = r->q = r->l = 0;
      for (int k = 0; k < 32; ++k) r->x[k] = r->y[k] = 0;
    }
    rubs.left = 0;
    for (auto& p : tap) p.on = false;
    re = rl = rr = env = amt = hl = hr = hl2 = hr2 = act = 0;
    rback = 0;
    for (int i = 0; i < 8; ++i) wx[i] = wy[i] = 0;
    loose.env = 0;
    loose.on = false;
    cup.left = 0;
  }
  void mute() {
    for (int i = 0; i < (int)s.nb; ++i) {
      b[i].damp = .010f;
      b[i].hold = (int)(.25f * SR / B);
    }
    jin.e *= .2f;
    grs.e *= .2f;
    jin.q = grs.q = 0;
    rubs.left = 0;
  }
  void run(float* L, float* R, const float* ext) {
    f4 l4[B], r4[B];
    float head[B], h1[B];
    for (int n = 0; n < B; ++n) {
      l4[n] = r4[n] = v4(0);
      head[n] = 0;
    }
    bool any = false;
    const bool ans = par.answer > 0;
    for (int i = 0; i < (int)s.nb; ++i)
      if (b[i].live || (ans && s.b[i].kind < .5f)) {
        b[i].run(l4, r4, h1, ext, ans && s.b[i].kind < .5f ? par.answer * hear * .0003f : 0, rg);
        if (s.b[i].kind < .5f)
          for (int n = 0; n < B; ++n) head[n] += h1[n];
        any = any || b[i].live;
      }
    for (int n = 0; n < B; ++n) {
      L[n] = hsum(l4[n]);
      R[n] = hsum(r4[n]);
    }
    for (auto& p : tap)
      if (p.on) {
        any = true;
        for (int n = 0; n < B; ++n, ++p.t)
          if (p.t >= 0) {
            float lp, bp;
            if (p.len > 0) {
              --p.len;
              p.k += (1 - p.k) * .0015f;
              p.f.run(grain() * p.e * p.k, p.g, .9f, lp, bp);
            } else {
              p.f.run(grain() * p.e, p.g, .9f, lp, bp);
              p.e *= p.d;
            }
            L[n] += bp;
            R[n] += bp;
          }
        if (p.e < 1e-6f) p.on = false;
      }
    if (re > 1e-6f) {
      any = true;
      float pk = 1e-6f;
      for (int n = 0; n < B; ++n) pk = mx(pk, Abs(head[n]));
      rpk = mx(pk, rpk * .97f);
      const float iv = .75f / rpk;
      for (int n = 0; n < B; ++n) {
        const float e = re * (.55f + iv * head[n]);
        rl += rc * (grain() * e - rl);
        rr += rc * (grain() * e - rr);
        L[n] += rl + .5f * rr;
        R[n] += rr + .5f * rl;
        re *= rd;
      }
      rc = mx(rc * (rback > 0 ? 1.0015f : .9968f), .012f);
      rc = mn(rc, .85f);
      if (rback > 0 && (rback -= B) <= 0) {
        rback = 0;
        re = 0;
      }
    } else if (rback > 0) {
      any = true;
      if ((rback -= B) <= 0) rback = 0;
      else {
        const float g = Exp(Log(mx(1.0000001f, rd)) * B);
        re *= g;
      }
    }
    if (s.wn > 0) wires(head, L, R, any);
    if (rubs.left > 0) {
      const float u = B / (.045f * SR);
      if (s.jn > 0) jin.e += (mx(jin.e, rubs.j) - jin.e) * mn(1.f, u);
      if (s.gn > 0) grs.e += (mx(grs.e, rubs.g) - grs.e) * mn(1.f, u);
      rubs.left -= B;
      any = true;
    }
    if (jin.n) jin.run(s.jn, s.jg * par.rattle * 1.6f, s.jr, s.jd, rg, L, R, any);
    if (grs.n) grs.run(s.gn, s.gg * par.rattle * 1.6f, s.gr, s.gd, rg, L, R, any);
    if (par.tone3 > .02f) {
      loose.run(L, par.tone3, L, R, rg);
      any = any || loose.on;
    }
    if (par.hit3 > .02f && cup.left > 0) {
      cup.run(par.hit3 * .10f, L, R);
      any = true;
    }
    for (int n = 0; n < B; ++n) {
      hl += hz * (L[n] - hl);
      L[n] -= hl;
      hl2 += hz * (L[n] - hl2);
      L[n] = (L[n] - hl2) * s.level;
      hr += hz * (R[n] - hr);
      R[n] -= hr;
      hr2 += hz * (R[n] - hr2);
      R[n] = (R[n] - hr2) * s.level;
    }
    voice(L, R);
    act = any ? 1.f : act * .9f - 1e-3f;
    if (act < 0) act = 0;
  }
  void wires(const float* head, float* L, float* R, bool& any) {
    {
      float a = 0;
      for (int n = 0; n < B; n += 3) a = mx(a, Abs(head[n]));
      if (a < 2e-5f && wq > 200) {
        wp = head[B - 1] * .02f;
        for (int i = 0; i < 8; ++i) wx[i] = wy[i] = 0;
        return;
      }
      wq = a < 2e-5f ? wq + 1 : 0;
    }
    const int W = (int)s.wn;
    const float g = wsoft * s.wt * 1.1e-5f * (48000 / SR) * (48000 / SR), sc = .02f;
    float peak = 0;
    f4 X[2] = {*(f4*)wx, *(f4*)(wx + 4)}, Y[2] = {*(f4*)wy, *(f4*)(wy + 4)};
    const f4 C[2] = {*(f4*)wc, *(f4*)(wc + 4)}, S[2] = {*(f4*)ws, *(f4*)(ws + 4)};
    const float out = s.wg * par.rattle * 1.6f;
    for (int n = 0; n < B; ++n) {
      const float p = head[n] * sc, dp = p - wp;
      wp = p;
      float im = 0;
      peak = mx(peak, Abs(p));
      for (int i = 0; i < W; ++i) {
        float v = wv[i] - g * wg[i] - wh[i] * 2e-6f, h = wh[i] + v;
        if (h < p) {
          const float rel = dp - v;
          if (rel > 1e-7f) {
            im += rel * (i & 1 ? 1.3f : -1.1f) * wg[i];
            v = dp + .32f * rel;
          } else v = dp;
          h = p;
        }
        wv[i] = v;
        wh[i] = h;
      }
      const float k = im * 260;
      const f4 f = v4(k);
      f4 o = v4(0);
      for (int q = 0; q < 2; ++q) {
        const f4 t = X[q] * C[q] - Y[q] * S[q] + f;
        Y[q] = X[q] * S[q] + Y[q] * C[q];
        X[q] = t;
        o = o + Y[q];
      }
      const float a = o[0] + o[2], b2 = o[1] + o[3];
      L[n] += out * (a * .6f + b2 * .4f + k * .5f);
      R[n] += out * (a * .4f + b2 * .6f + k * .5f);
    }
    *(f4*)wx = X[0];
    *(f4*)(wx + 4) = X[1];
    *(f4*)wy = Y[0];
    *(f4*)(wy + 4) = Y[1];
    if (peak > 1e-7f) any = true;
    if (!(Abs(wx[0]) < 1e5f)) {
      for (int i = 0; i < 8; ++i) wx[i] = wy[i] = 0;
      for (int i = 0; i < 16; ++i) wh[i] = wv[i] = 0;
    }
  }
  // real and synth. The synth listens to the real drum: it takes its note, its loudness, its brightness and every bend from it, so it
  // is as alive as the player. layer says how the two share a stroke: 0 mixed throughout, 1 real start, 2 synth start, 3 real lows, 4 synth lows, 5 both
  float pv = 0, fcS = 800, xa[4] = {0, 0, 0, 0};
  Svf nl, nr2, xl[4];
  void voice(float* L, float* R) {
    if (par.synth < .004f && amt < .001f) {
      since += B / SR;
      return;
    }
    Body& o = b[last];
    float pk = 0, s2 = 1e-12f, d2 = 0;
    for (int n = 0; n < B; ++n) {
      const float m = (L[n] + R[n]) * .5f, d = m - pv;
      pv = m;
      pk = mx(pk, Abs(m));
      s2 += m * m;
      d2 += d * d;
    }
    float f = o.fSyn * o.bend * o.glide;
    const float hold = Exp(-B / SR / mx(.010f, .55f / mx(30.f, f))), e = mx(pk, env * hold);
    const float fc = mn(9000.f, Sqrt(d2 / s2) * SR / TAU);
    if (pk > .02f * e || since < .01f) fcS += (fc - fcS) * (fc > fcS ? .5f : .05f);
    drift += (rg.b() * .004f - drift * .02f);
    const int kd = (int)(par.kind + .5f), ly = (int)(par.layer + .5f);
    while (f > (kd == 0 ? 150.f : 430.f)) f *= .5f;
    while (f < 34) f *= 2;
    f *= 1 + drift;
    const float q = since < 0 ? 0 : 1 - Exp(-since / mx(.01f, par.hand)), to = par.synth * (ly == 1 ? q : ly == 2 ? 1 - q : 1.f);
    const float a0 = amt, st = (to - amt) * (ly == 2 || since < .003f ? 1.f : .25f) / B, v0 = env, vs = (e - env) / B;
    env = e;
    const float inc = f / SR, inc2 = inc * 1.0063f, br = cl((fcS - 500) / 4500, 0, 1);
    const float cut = mn(.42f, (f * 1.6f + fcS * 1.7f) / SR), g = (float)(jsin(PI * cut) / jcos(PI * cut)),
                gn = (float)(jsin(PI * mn(.36f, (fcS * 1.25f + 250) / SR)) / jcos(PI * mn(.36f, (fcS * 1.25f + 250) / SR)));
    const float hz2 = 90 * Pow(mx(.02f, par.hand) / .02f, .75f), gx = (float)(jsin(PI * mn(.4f, hz2 / SR)) / jcos(PI * mn(.4f, hz2 / SR)));
    const float sg = s.syn[kd & 3] > 0 ? s.syn[kd & 3] : 1.f, nf = .58f / (.577f * Sqrt(PI * f * 2 / (.03f * SR))), tone = 1 - .72f * br,
                air = br * 1.15f;
    for (int n = 0; n < B; ++n) {
      const float w = a0 + st * n, v = v0 + vs * n;
      float sl = 0, srr = 0;
      if (kd == 0) {
        ph += inc;
        if (ph >= 1) ph -= 1;
        const float t = fsin(ph) * (1 + 1.6f * mn(1.f, v));
        sl = srr = t / (1 + Abs(t) * .55f) * .95f;
      } // deep
      else if (kd == 1) {
        sl = saw(ph, inc) * .8f;
        srr = saw(ph2, inc2) * .8f;
        float lp, bp;
        fl.run(sl + .25f * srr, g, .6f, lp, bp);
        sl = lp + .25f * bp;
        fr2.run(srr + .25f * sl, g, .65f, lp, bp);
        srr = lp + .25f * bp;
      } // reed
      else if (kd == 2) {
        ph += inc * 2;
        if (ph >= 1) ph -= 1;
        pm += inc * 7.02f;
        if (pm >= 1) pm -= (int)pm;
        ph2 += inc * 2.004f;
        if (ph2 >= 1) ph2 -= 1;
        const float md = fsin(pm) * mn(1.f, v) * .4f;
        sl = fsin(wrap(ph + md)) * .74f;
        srr = fsin(wrap(ph2 + md)) * .74f;
      } // glass
      else {
        float lp, bp;
        fl.run(rg.b() * cx->wide, PI * f * 2 / SR, .03f, lp, bp);
        sl = bp * nf;
        fr2.run(rg.b() * cx->wide, PI * f * 3.01f / SR, .03f, lp, bp);
        srr = bp * nf * .8f;
        const float t = sl;
        sl = t + .5f * srr;
        srr = srr + .5f * t;
      } // fog
      {
        float lp, bp;
        nl.run(rg.b() * cx->wide, gn, .8f, lp, bp);
        sl = sl * tone + bp * air;
        nr2.run(rg.b() * cx->wide, gn, .8f, lp, bp);
        srr = srr * tone + bp * air;
      }
      sl *= v * sg;
      srr *= v * sg;
      if (ly < 3) {
        const float p0 = Sqrt(mx(0, 1 - w)), p1 = Sqrt(mx(0, w));
        L[n] = L[n] * p0 + sl * p1;
        R[n] = R[n] * p0 + srr * p1;
      } else if (ly == 5) {
        L[n] = L[n] * .85f + sl * w * .7f;
        R[n] = R[n] * .85f + srr * w * .7f;
      } else {
        float lp, bp, lq;
        xl[0].run(L[n], gx, 1.414f, lp, bp);
        xl[1].run(sl, gx, 1.414f, lq, bp);
        L[n] = ly == 3 ? lp + (L[n] - lp) * (1 - w) + (sl - lq) * w : (L[n] - lp) + lp * (1 - w) + lq * w;
        xl[2].run(R[n], gx, 1.414f, lp, bp);
        xl[3].run(srr, gx, 1.414f, lq, bp);
        R[n] = ly == 3 ? lp + (R[n] - lp) * (1 - w) + (srr - lq) * w : (R[n] - lp) + lp * (1 - w) + lq * w;
      }
    }
    amt = a0 + st * B;
    since += B / SR;
  }
  static inline float wrap(float p) {
    p -= (float)(int)p;
    return p < 0 ? p + 1 : p;
  }
  static inline float fsin(float p) {
    p = p < .5f ? p : p - 1;
    const float a = p * (1 - 2 * Abs(p)) * 8;
    return a * (.775f + .225f * Abs(a));
  }
  static inline float saw(float& p, float d) {
    p += d;
    if (p >= 1) p -= 1;
    float v = 2 * p - 1;
    if (p < d) {
      const float t = p / d;
      v -= t + t - t * t - 1;
    } else if (p > 1 - d) {
      const float t = (p - 1) / d;
      v -= t * t + t + t + 1;
    }
    return v;
  }
};
