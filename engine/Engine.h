// The players and the way in from outside. One Engine is one stage; a program can have as many as it likes.
#pragma once
#include "Space.h"

// a stroke on its way: which seat, which of its players. tag: which note of the pattern it came from
struct Ev {
  double t;
  int seat, k, stroke, hand, tag;
  float v;
  bool on;
};

struct Player {
  Drum d;
  int seat = 0, k = 0;
  bool on = false;
  Rng rg;
  float drift = 0, spotR = 0, spotA = 0, weak = .85f;
  float habit = 0, sway = 0, hard = 0, loud = 0; // against the others of the section: wanders in time, a harder or a softer stick, a stronger or a weaker arm
  int strong = 0, next = 0;
  double lastT = -9e9;
  int idle = 0;
  float age = 9;
  int wr = 0;
  float px = 0, wt = 1, ox = 0, oy = 0, amp = 0, bend = 0, slide = 0;
  Ray way;
  float line[kLine], sline[kLine];
  float lean = 0;
  double tph = -1e9, tAt = 0, burst = -1e9;
  u32 heard = 0;
  float fog = 0, struck = 9, shape = 1; // seconds since the last stroke, and what attack and sustain make of it right now
  struct Roll {
    bool on = false;
    int st = 0;
    float v = 0, rate = 9, cur = 0;
    double nx = 0;
  } roll[3];
};
struct Seat {
  int who[MAXP] = {}, count = 0;
  float gain = 1, lv = 0, nA = 1, nB = 1;
  bool mute = false, hush = false, fresh = true;
  Vec at, v;
  float close = 1, dir = 0, r = 5, wet = 1, wide = 1;
  Ray wall[6];
  int idle = 9999, wr = 0;
  float line[kLine];
};

class Engine {
public:
  Cx own_;
  Cx* cx = &own_;
  Heads heads;
  DrumS inbox, inboxB;
  P base, sp[SEATS], stage;
  float ownV[SEATS][NP] = {};
  bool ownOn[SEATS][NP] = {};
  float expr[SEATS][3] = {};
  Ev evs[768] = {};
  int tag = 0;
  double now = 0;
  float outEv[256 * 6] = {};
  int nOut = 0;
  Player pl[MAXP];
  int nP = 0;
  Seat seat[SEATS];
  Fx fxs[SEATS];
  Tank tank;
  Hall hall;
  Lis lis;
  Room room;
  bool stir = true;
  float extB[B] = {};
  float gLim = 1, hallD = -1, hallT = -1;
  int placeWant = 0, placeNow = 0;
  float there = 1, thereWas = 1; // the walls fade out, others take their place, and fade in again
  int turnP = 0;
  bool split = false;
  alignas(16) float oL[1024], oR[1024], soL[SEATS][1024], soR[SEATS][1024];

  void init(float sr) {
    SR = sr;
    own_.slow = 48000 / sr;
    own_.wide = Sqrt(sr / 48000);
    ready();
    heads.make(sr);
    lis.sr = sr;
    lis.slow = own_.slow;
    for (auto& q : pl) q.d.join(cx);
    for (auto& f : fxs) f.cx = cx;
    tank.cx = hall.cx = cx;
    hall.go(0);
    hall.set(base.decay, base.tone);
    tank.prepare();
    for (int i = 0; i < SEATS; ++i) {
      sp[i] = base;
      fxs[i].rg.seed(i + 40);
      seat[i].count = 0;
      for (float& v : seat[i].line) v = 0;
      for (auto& w : seat[i].wall) w.reset();
    }
    par = stage = base;
    for (int i = 0; i < 8; ++i) mods[i].rg.seed(i * 31 + 9);
  }
  void setPlace(int i, bool now_) {
    placeWant = i < 0 || i >= kPlaces ? 0 : i;
    if (now_) moveTo();
  }
  void moveTo() {
    placeNow = placeWant;
    hall.go(placeNow);
    hallD = -1;
    room = Room(PLACES[placeNow]);
    room.hold(lis.at);
    for (auto& S : seat) {
      if (S.count) room.hold(S.at);
      for (auto& w : S.wall) w.reset();
    }
    stir = true;
    settle = 400;
  }
  float* tau(int slot) { return own_.learnt[slot < 0 || slot >= TAUS ? 0 : slot]; }
  // tables that are the same for everybody, made once
  static void ready() {
    static const bool done = [] {
      makeBessel();
      for (int k = 0; k < 4; ++k) {
        const float n = 2 * k + 1.f, w = .5f + .5f * Cos(PI * n / 9);
        hb4[k] = .6366f / n * (k & 1 ? -1 : 1) * w;
      }
      float t = 0;
      for (float q : hb4) t += 2 * q;
      for (float& q : hb4) q /= t;
      return true;
    }();
    (void)done;
  }
  // ---- what moves things ----
  // eight of them, of any kind. each can be put on any control, of one drum or of the whole stage
  //  1 wave   shape, beats, 0 with the song or 1 from every stroke     2 drift  seconds          3 steps  how many, beats each, heights
  //  4 follow a seat, fade      5 touch, how hard the last stroke was   6 dice   new at every stroke   7 fall   seconds after every stroke
  //  8 rise   beats             9 pressure   10 wheel
  Mod mods[8];
  Link links[64];
  int nLinks = 0;
  double beatPos = 0;
  float bpmNow = 100, pressNow = 0, wheelNow = .7f;
  float tHard[SEATS + 1], tSince[SEATS + 1];
  int tCount[SEATS + 1], tSeen[8][SEATS + 1];
  float modAt(Mod& m, int mi, int s) {
    const float dt = B / SR, spb = 60 / bpmNow;
    switch (m.kind) {
    case 1: {
      double p = m.v[2] > .5f ? tSince[s] / (mx(.01f, m.v[1]) * spb) : beatPos / mx(.01f, m.v[1]);
      p -= __builtin_floor(p);
      const float x = (float)p;
      switch ((int)m.v[0]) {
      case 0:
        return Sin(TAU * x);
      case 1:
        return x < .5f ? 4 * x - 1 : 3 - 4 * x;
      case 2:
        return 2 * x - 1;
      case 3:
        return 1 - 2 * x;
      default:
        return x < .5f ? 1.f : -1.f;
      }
    }
    case 2: {
      const float k = dt / mx(.02f, m.v[0]);
      if (m.rg.u() < k * 1.6f) m.to[s] = m.rg.b();
      return m.val[s] + (m.to[s] - m.val[s]) * mn(1.f, 3 * k);
    }
    case 3: {
      const int n = (int)cl(m.v[0], 1, 16);
      const double p = __builtin_floor(beatPos / mx(.01f, m.v[1]));
      int i = (int)(p - n * __builtin_floor(p / n));
      return m.val[s] + (m.pt[i < 0 ? 0 : i >= n ? n - 1 : i] - m.val[s]) * .35f;
    }
    case 4: {
      const float e = mn(1.f, seat[(int)cl(m.v[0], 0, SEATS - 1)].lv * 1.3f);
      return e > m.val[s] ? m.val[s] + (e - m.val[s]) * .4f : m.val[s] + (e - m.val[s]) * mn(1.f, dt / mx(.01f, m.v[1]));
    }
    case 5:
      return tHard[s];
    case 6:
      if (tSeen[mi][s] != tCount[s]) {
        tSeen[mi][s] = tCount[s];
        m.to[s] = m.rg.b();
      }
      return m.to[s];
    case 7: {
      const float x = tSince[s] / mx(.01f, m.v[0]);
      return x < 8 ? Exp(-x * 3) : 0;
    }
    case 8: {
      double p = beatPos / mx(.1f, m.v[0]);
      return (float)(p - __builtin_floor(p));
    }
    case 9:
      return m.val[s] + (pressNow - m.val[s]) * .08f;
    case 10:
      return m.val[s] + (wheelNow - m.val[s]) * .08f;
    }
    return 0;
  }
  void movement() {
    beatPos += (double)B * bpmNow / 60 / SR;
    for (int s = 0; s <= SEATS; ++s) tSince[s] += B / SR;
    for (int i = 0; i < 8; ++i)
      if (mods[i].kind)
        for (int s = 0; s <= SEATS; ++s) mods[i].val[s] = modAt(mods[i], i, s);
    for (int s = 0; s <= SEATS; ++s) {
      if (s < SEATS && !seat[s].count) continue;
      P& o = s < SEATS ? sp[s] : stage;
      float* f = (float*)&o;
      const float* b = (const float*)&base;
      for (int i = 0; i < NP; ++i) f[i] = s < SEATS && ownOn[s][i] ? ownV[s][i] : b[i];
      for (int k = 0; k < nLinks; ++k) {
        const Link& l = links[k];
        if (l.s < 0 || l.s == s) f[l.p] += l.a * mods[l.m].val[s];
      }
      if (s < SEATS) {
        o.pitch += expr[s][0];
        o.spot += expr[s][1];
        o.damp += expr[s][2];
      }
      for (int i = 0; i < NP; ++i) f[i] = cl(f[i], LIM[i][0], LIM[i][1]);
    }
  }
  inline void sit(int s) { par = sp[s]; }
  void movement1(int s) {
    float* f = (float*)&par;
    for (int k = 0; k < nLinks; ++k) {
      const Link& l = links[k];
      if ((l.s < 0 || l.s == s) && (mods[l.m].kind == 6 || mods[l.m].kind == 5)) {
        const float v = mods[l.m].kind == 5 ? tHard[s] : mods[l.m].val[s], b = ownOn[s][l.p] ? ownV[s][l.p] : ((float*)&base)[l.p];
        f[l.p] = cl(b + l.a * v, LIM[l.p][0], LIM[l.p][1]);
      }
    }
    sp[s] = par;
  } // dice and touch are there in time for the stroke itself

  void post(double t, int seat, int k, int st, int hand, float v) {
    for (auto& e : evs)
      if (!e.on) {
        e = {t, seat, k, st, hand, tag, v, true};
        return;
      }
  }
  int handFor(Player& q, const StrokeS& s, double t) {
    if (s.hand > .5f) return s.hand > 1.5f ? 1 - q.strong : q.strong;
    const bool quick = t - q.lastT < .28 * SR;
    q.next = quick ? 1 - q.next : q.strong;
    q.lastT = t;
    return q.next;
  }

  void stroke(int p, int st, int hand, float v, int at, bool back = false) {
    Player& q = pl[p];
    sit(q.seat);
    par.spot += q.slide;
    par.touch = cl(par.touch + .3f * par.odd * q.hard, 0, 1);
    const float apart = .4f + 1.2f * par.odd;
    if (q.wt < .01f || st >= (int)q.d.s.ns) return;
    q.age = 0;
    q.struck = back ? -par.backLen : -at / SR;
    v *= .35f + .65f * q.wt;
    {
      const int z = q.seat;
      if (q.k == 0 || tSince[z] > .03f) {
        tHard[z] = tHard[SEATS] = mn(1.f, v);
        tSince[z] = tSince[SEATS] = -at / SR;
        ++tCount[z];
        ++tCount[SEATS];
        for (int i = 0; i < 8; ++i)
          if (mods[i].kind == 6) { mods[i].val[z] = modAt(mods[i], i, z); }
        movement1(z);
      }
    }
    const StrokeS& s = q.d.s.s[st];
    const float feel = par.feel * 2 * (1 - neg(par.amt3)) + pos(par.amt3) * .7f;
    float f = v * (1 + .07f * feel * q.rg.g());
    if (hand != q.strong) f *= 1 - (1 - q.weak) * feel;
    f = cl(f * Ex2(.5f * par.odd * q.loud), .02f, 1.15f);
    const float a = q.spotA + (hand ? .8f : 0) + .22f * feel * q.rg.g();
    if (q.fog != 0) {
      const float k = q.fog;
      q.fog = 0;
      q.d.strike(st, f, at, q.spotR * apart + k * 4, a + k * 9);
    } else q.d.strike(st, f, at, q.spotR * apart + .42f * feel * q.rg.g() + (hand ? .25f : 0), a, back ? (int)(par.backLen * SR) : 0);
    if (!back) fxs[q.seat].stroke(par.skip, f);
    if (nOut < 256) {
      float* o = outEv + 6 * nOut++;
      o[0] = (float)q.seat;
      o[1] = (float)q.k;
      o[2] = (float)hand;
      o[3] = (float)st;
      o[4] = f;
      o[5] = (float)((now + at) / SR);
    }
    if (s.bounce > 0 && !back)
      for (double t = now + at, g = .034 * SR * (1 + .2 * q.rg.b()); s.bounce > 0 && f > .05f;) {
        float vv = f;
        const int n = (int)s.bounce;
        for (int i = 0; i < n; ++i) {
          t += g;
          g *= .82;
          vv *= .62f;
          post(t, q.seat, q.k, st | 64, hand, vv);
        }
        break;
      }
  }

  // ---- long rolls ----
  // Left alone, twelve players who swell and fade add up to a roll that stands still. So their slow movements are coupled the way fireflies are (Kuramoto), as in syntkiestra:
  // everybody keeps a time of their own and is drawn towards the time of the stage. A little of it and the movement travels from seat to seat; all of it and they breathe as one.
  u32 cueId = 1;
  double cueAt = -1e9, cueNext = 0;
  float cueX = 0;
  int now_n = 0;
  float smooth(float x) {
    x = cl(x, 0, 1);
    return x * x * (3 - 2 * x);
  }
  float longRoll(Player& q, int i, double t, float& fast) {
    const int k = (int)(par.tex + .5f);
    if (k <= 0) return 1;
    const float x = cl(q.px, -1, 1) * .5f + .5f, tg = par.together, dep = par.depth;
    Rng own;
    own.seed((u32)i * 97 + 5);
    const float r1 = own.u(), r2 = own.u(), r3 = own.u();
    if (k == 1) {
      const double turn = t / SR / par.pace, want = turn - .70 * (1 - smooth((tg - .5f) / .45f)) * x;
      if (q.tph < -1e8 || t < q.tAt) {
        q.tph = r1 >= 2.4f * tg ? __builtin_floor(turn) + .7 * r2 : want;
        q.tAt = t;
      }
      const float dt = (float)((t - q.tAt) / SR / par.pace);
      q.tAt = t;
      const float pace = 1 / (1 + .32f * (2 * r3 - 1) * (1 - .7f * tg)), pull = 9 * tg * Sqrt(tg);
      const double d = want - q.tph;
      q.tph += dt * (pace + pull * .159f * Sin(TAU * (float)(d - __builtin_floor(d))));
      const float u = ((float)(q.tph - __builtin_floor(q.tph)) - .02f) / .93f, w = u <= 0 || u >= 1 ? 0 : Sin(PI * Pow(u, 1.25f)), sw = w * Sqrt(w);
      fast = .85f + .4f * sw;
      return 1 - dep + dep * sw * 1.25f;
    }
    if (k == 2) {
      fast = 1 - dep * (.35f + .45f * q.rg.u());
      q.fog = dep * q.rg.b() * .8f;
      if (Abs(q.fog) < 1e-3f) q.fog = 1e-3f;
      const float a = .5f + .5f * Sin(TAU * (float)(t / SR / par.pace * (.6f + .8f * r1) + r2));
      return q.rg.u() < dep * .35f ? 0.f : 1 - dep + dep * (.34f + .5f * a * a) * (.6f + .8f * q.rg.u());
    }
    if (t > cueNext) {
      cueAt = cueNext > 0 ? cueNext : t;
      cueNext = t + par.pace * SR * (.35f + 1.1f * q.rg.u());
      cueX = q.rg.u();
      ++cueId;
    }
    if (q.heard != cueId && t > cueAt + (Abs(x - cueX) * 1.3f * (1 - smooth((tg - .45f) / .5f)) + .04f * r1) * SR) {
      q.heard = cueId;
      if (q.rg.u() < .25f + .95f * tg) q.burst = t;
    }
    const float u = (float)((t - q.burst) / SR), e = u < 0 || u > 6 ? 0 : (u < .16f ? u / .16f : Exp(-(u - .16f) * (1.2f + 1.6f * r2)));
    fast = 1 + .7f * e;
    return (1 - dep) + dep * (.27f + 1.0f * e);
  }

  int nev() {
    const int n = nOut;
    nOut = 0;
    return n;
  }
  float* md(int p, int b) { return pl[p].d.b[b].hf; }
  float* gns(int p, int b) { return pl[p].d.b[b].gl; }
  int nmd(int p, int b) { return pl[p].d.b[b].N; }
  void clear() {
    for (auto& e : evs) e.on = false;
    for (int s = 0; s < SEATS; ++s) leave(s);
  }
  void leave(int s) {
    for (auto& q : pl)
      if (q.on && q.seat == s) {
        q.on = false;
        for (auto& r : q.roll) r.on = false;
      }
    seat[s].count = 0;
    nP = 0;
    for (int i = 0; i < MAXP; ++i)
      if (pl[i].on) nP = i + 1;
  }
  // put the drum in the inbox on a seat, with so many players
  void refresh(int s) {
    P& o = sp[s];
    float* f = (float*)&o;
    const float* b = (const float*)&base;
    for (int i = 0; i < NP; ++i) f[i] = cl(ownOn[s][i] ? ownV[s][i] : b[i], LIM[i][0], LIM[i][1]);
  }
  void seatDrum(int s, int count, float x, float dist, float gain, int seed) { seatTwo(s, count, x, dist, gain, seed, 0, count, count); }
  // two: the second inbox holds what this drum can turn into. nA, nB: how many play at either end
  // spread evenly instead of at random: however many players there are, no two are alike and the whole range is used
  static float evenly(u32 seed, int i, int what) {
    static const float step[5] = {.6180340f, .7548777f, .5698403f, .8191725f, .6710436f};
    Rng r;
    r.seed(seed * 31 + what * 577 + 11);
    const float x = r.u() + i * step[what];
    return 2 * (x - (float)(int)x) - 1;
  }
  void seatTwo(int s, int count, float x, float dist, float gain, int seed, int two, int nA, int nB) {
    refresh(s);
    sit(s);
    Seat& S = seat[s];
    leave(s);
    if (dist > 0) place(s, x, dist, gain);
    S.gain = gain;
    for (int i = 0, z = 0; i < count; ++i) {
      while (z < MAXP && pl[z].on) ++z;
      if (z >= MAXP) break;
      Player& q = pl[z];
      if (z >= nP) nP = z + 1;
      S.who[S.count++] = z;
      q.on = true;
      q.seat = s;
      q.k = i;
      const u32 sd = (u32)(seed * 977 + s * 131 + i * 17 + 5);
      q.rg.seed(sd);
      q.lean = q.rg.g();
      // the first one is the reference: in tune, in the middle, as loud as the drum is
      q.d.size = i ? evenly((u32)seed, i, 0) : 0;
      q.d.rings = i ? evenly((u32)seed, i, 1) : 0;
      q.hard = i ? evenly((u32)seed, i, 2) : 0;
      q.loud = i ? evenly((u32)seed, i, 3) : 0;
      q.habit = i ? (i & 1 ? .8f : -.8f) * (1 + evenly((u32)seed, (i + 1) / 2, 4)) : 0; // always a little early, or always a little late. in pairs, so that together they stay on the beat
      q.d.make(inbox, two ? &inboxB : nullptr, sd, i == 0, z);
      q.tph = -1e9;
      q.burst = -1e9;
      q.wt = 1;
      S.nA = (float)nA;
      S.nB = (float)nB;
      q.strong = q.rg.u() < .14f;
      q.next = q.strong;
      q.weak = .74f + .14f * q.rg.u();
      q.drift = 0;
      q.sway = q.rg.g();
      q.spotR = q.rg.g() * .6f;
      q.spotA = q.rg.u() * TAU;
      for (auto& r : q.roll) r.on = false;
      for (int n = 0; n < kLine; ++n) q.line[n] = q.sline[n] = 0;
      q.way.reset();
      q.idle = 9999;
      q.amp = 0;
      q.bend = q.slide = 0;
      q.wr = 0;
      {
        const int per = count > 8 ? 5 : count > 4 ? 4 : count, row = i / per, in = (count - row * per) < per ? count - row * per : per;
        q.ox = (i % per - (in - 1) * .5f) * .95f;
        q.oy = row * 1.15f + (i & 1) * .25f * (count > 1);
      }
    }
    S.fresh = true;
  }
  // the short way to say where a seat is: x -1..1 from left to right, metres, loudness. everything else about places are settings: around, away, height, and lx, ly, lz, turn for the listener
  void place(int s, float x, float dist, float gain) {
    if (s < 0 || s >= SEATS) return;
    seat[s].gain = gain;
    own(s, 38, x * 65.9f, 1);
    own(s, 39, dist, 1);
  }
  void setGain(int s, float gain) {
    if (s >= 0 && s < SEATS) seat[s].gain = gain;
  }
  void param(int i, float v) {
    if (i < 0 || i >= NP) return;
    ((float*)&base)[i] = v;
    ((float*)&stage)[i] = v;
    for (int s = 0; s < SEATS; ++s) refresh(s);
  }
  void own(int s, int i, float v, int on) {
    if (s < 0 || s >= SEATS || i < 0 || i >= NP) return;
    ownV[s][i] = v;
    ownOn[s][i] = on;
    refresh(s);
  }
  float getp(int s, int i) { return ((float*)&sp[s])[i]; }
  // a hand that stays on the drum: 0 bends it (semitones), 1 slides along it, 2 damps it. player: -1 is the whole seat
  void setExpr(int s, int player, int what, float v) {
    if (s < 0 || s >= SEATS || what < 0 || what > 2) return;
    if (player < 0 || what == 2) expr[s][what] = v;
    else if (player < nP) (what ? pl[player].slide : pl[player].bend) = v;
  }
  void hands(float press, float wheel) {
    pressNow = press;
    wheelNow = wheel;
  }
  void setMod(int i, int kind) {
    if (i >= 0 && i < 8) {
      mods[i].kind = kind;
      for (float& v : mods[i].val) v = 0;
    }
  }
  void modv(int i, int j, float v) {
    if (i >= 0 && i < 8 && j >= 0 && j < 24) (j < 8 ? mods[i].v[j] : mods[i].pt[j - 8]) = v;
  }
  float modval(int i, int s) { return mods[i & 7].val[s < 0 || s > SEATS ? SEATS : s]; }
  void link(int k, int m, int s, int p, float a) {
    if (k >= 0 && k < 64 && p >= 0 && p < NP) links[k] = {m & 7, s, p, a};
  }
  void setLinks(int n) { nLinks = n < 0 ? 0 : n > 64 ? 64 : n; }
  void clock(double beat, float bpm) {
    if (beat >= 0) beatPos = beat;
    bpmNow = mx(20, bpm);
  }
  // a stroke from the keyboard or the pattern. ahead: the pattern knows it early, so that people can also come too soon
  // How people play a rhythm, measured on solos by three samba players and on tabla solos, 15 000 strokes in all (BRID and the tabla set of Rohit et al., Zenodo):
  //   they are off by 6 to 12 % of a step, and not at random: whoever is late stays late for a while (.72 .62 .52 .44 from stroke to stroke). about a sixth of it is new at every stroke
  //   loudness is the opposite. it is off by 2 to 3.5 dB, and one stroke knows nothing of the next. soft strokes vary more
  //   two players of a tight group are 18 to 29 ms apart (candombe, Cuban son, stambeli, raga: Jacoby, Polak, London 2021)
  float stepSec = .15f, groupV = 0;
  // attack and sustain, as in ciperki. every stroke is made here, so it is known when it lands and nothing has to be guessed. in octaves of loudness
  static float shaped(float t, float at, float su, float len) {
    const float x = t / len, a = Exp(-x * x * .7f), s = 1 - Exp(-Abs(t) / (.03f + len * 2));
    return Ex2((at * (at > 0 ? 11.f : 20.f) * a + su * (su > 0 ? 14.f : 26.f) * s) / 6.02f);
  }
  // how hard the rhythm is played. the mod wheel moves it, for held rolls as well: in the middle a roll is as loud as the key was struck
  float force(int s) const { return .15f + 1.03f * sp[s].force; }
  double groupT = 0;
  Rng groupR;
  float breath(double t) {
    const float dt = (float)((t - groupT) / SR);
    if (dt < 0 || dt > 60) {
      groupT = t;
      groupV = 0;
      return 0;
    }
    if (dt > 0) {
      const float f = Exp(-dt / 4.5f);
      groupV = groupV * f + Sqrt(1 - f * f) * groupR.g();
      groupT = t;
    }
    return groupV;
  }
  // The players of a section against each other, in seconds. In the middle they are about 20 ms apart, which is what has been measured between people who know each other well.
  // everybody has a habit of their own, wanders around it, and no stroke is quite like the last
  float away(Player& q, float loose) {
    q.sway = .885f * q.sway + .466f * q.rg.g();
    return loose * (.012f + .060f * loose) * (.6f * q.habit + .55f * q.sway + .45f * q.rg.g());
  }
  double humanTime(Player& q, double t) {
    const float a = base.human * 2, st = cl(stepSec, .06f, .26f);
    q.drift = .885f * q.drift + .466f * q.rg.g();
    if (a <= 0) return 0;
    const float lim = mn(.055f, .4f * st);
    return cl(a * (st * (.066f * q.drift + .021f * q.rg.g()) + .0085f * q.lean + .006f * breath(t)), -lim, lim);
  }
  float humanForce(Player& q, float v) {
    const float a = base.human * 2;
    return a <= 0 ? v : v * Pow(10.f, a * (v > .55f ? 1.6f : 2.6f) * cl(q.rg.g(), -2.2f, 2.2f) / 31);
  }
  void setStep(float sec) { stepSec = sec; }
  // orn: 0 to 3 the little strokes before it, 16 backwards, so that it ends at that time. tone: another note than its own; then one player after another takes it, each on a drum of their own
  int hitAt(int s, int st, float v, float tone) {
    Seat& S = seat[s];
    sit(s);
    int b = -1;
    float a = -1;
    for (int i = 0; i < S.count; ++i) {
      Player& q = pl[S.who[i]];
      const float g = Abs(q.d.tone / tone - 1) < .003f ? 1e9f : q.age;
      if (g > a) {
        a = g;
        b = S.who[i];
      }
    }
    if (b < 0) return -1;
    Player& q = pl[b];
    if (st >= (int)q.d.s.ns) return -1;
    if (Abs(q.d.tone / tone - 1) >= .0005f) {
      q.d.tone = tone;
      q.d.retune(true, false);
    }
    post(now, s, q.k, st, handFor(q, q.d.s.s[st], now), v);
    return b;
  }
  void hit(int s, int st, float v, double at, int ahead, int orn) {
    Seat& S = seat[s];
    sit(s);
    const float feel = par.feel * 2, loose = S.count > 1 ? par.loose : 0;
    const bool back = (orn & 16) || (!ahead && par.back > .001f && S.count && pl[S.who[0]].rg.u() < par.back);
    orn &= 15;
    if (back) {
      if (ahead) at -= par.backLen * SR;
      orn = 0;
    }
    const double t0 = at < now ? now : at;
    // the section is as human as one person is, and its players stray from that by themselves
    const double off0 = ahead && S.count ? humanTime(pl[S.who[0]], t0) : 0;
    const float far = ahead ? mx(.02f, .45f * cl(stepSec, .06f, .4f)) : .18f;
    for (int i = 0; i < S.count; ++i) {
      Player& q = pl[S.who[i]];
      if (st >= (int)q.d.s.ns) continue;
      // by hand nobody can be early, and the first one is there at once
      const float gone = away(q, loose);
      const double off = ahead ? off0 + cl(gone, -far, far) : i ? mn(far, Abs(gone)) : 0.;
      const int h = handFor(q, q.d.s.s[st], t0);
      double t = t0 + off * SR;
      const float fv = ahead ? humanForce(q, v) : v * (S.count > 1 ? 1 + .06f * feel * q.rg.g() : 1.f);
      if (orn) { // little strokes before it. somebody who knows the rhythm begins them early, so that the big one is on time
        const int n = orn == 1 ? 1 : orn == 2 ? 2 : 3;
        const double g = (1 + .4 * loose * q.rg.b()) * (orn == 1 ? .026 + .010 * q.rg.u() : orn == 2 ? .040 + .008 * q.rg.u() : .062) * SR;
        double b0 = t, len = n * g;
        if (ahead) {
          b0 = t - len < now ? now : t - len;
          len = t - b0;
        } else t += len * 1.03;
        if (len > .4 * n * g)
          for (int k = 0; k < n; ++k)
            post(b0 + len * (k + (k ? .05 * q.rg.g() : 0)) / n, s, i, st | 64, (n - k) & 1 ? 1 - h : h,
                 fv * (orn == 1 ? .3f + .12f * q.rg.u() : orn == 2 ? .34f + .08f * k : .38f + .16f * k));
      }
      post(t, s, i, back ? st | 128 : st, h, fv);
    }
  }
  void rollOn(int s, int st, float v) {
    Seat& S = seat[s];
    for (int i = 0; i < S.count; ++i) {
      Player& q = pl[S.who[i]];
      if (st >= (int)q.d.s.ns) continue;
      sit(s);
      const float loose = S.count > 1 ? par.loose : 0;
      auto* r = &q.roll[0];
      for (auto& k : q.roll)
        if (!k.on || k.st == st) {
          r = &k;
          break;
        }
      r->on = true;
      r->st = st;
      r->v = v;
      r->cur = v * .55f;
      r->rate = q.d.s.s[st].rate * (1 + (.01f + .1f * loose) * cl(q.rg.g(), -2, 2));
      r->nx = now + (i ? mn(1.f, 2.5f * loose) * q.rg.u() * SR / r->rate : 0);
    }
  }
  void rollPress(int s, int st, float v) {
    Seat& S = seat[s];
    for (int i = 0; i < S.count; ++i)
      for (auto& r : pl[S.who[i]].roll)
        if (r.on && r.st == st) r.v = v;
  }
  void rollOff(int s, int st) {
    Seat& S = seat[s];
    for (int i = 0; i < S.count; ++i)
      for (auto& r : pl[S.who[i]].roll)
        if (r.on && (r.st == st || st < 0)) r.on = false;
  }
  void dampS(int s) {
    Seat& S = seat[s];
    for (int i = 0; i < S.count; ++i) pl[S.who[i]].d.mute();
  }
  void stop() {
    for (auto& e : evs) e.on = false;
    for (auto& p : pl)
      for (auto& r : p.roll) r.on = false;
  }
  // every sound gone, also what is still in the room. it is a lot of memory, so it is wiped in pieces, one in every block
  static constexpr int kWipes = 20;
  void still(int part) {
    if (part == 0) {
      stop();
      for (auto& S : seat) {
        for (float& v : S.line) v = 0;
        for (auto& w : S.wall) w.reset();
        S.idle = 9999;
        S.lv = 0;
      }
      for (float& v : extB) v = 0;
      tank.still();
      stir = true;
      settle = 400;
    } else if (part <= 7)
      for (int i = (part - 1) * 4; i < part * 4 && i < MAXP; ++i) {
        Player& q = pl[i];
        q.amp = 0;
        q.age = 9;
        q.d.still();
        if (q.idle > kLine / B + 2) continue;
        q.idle = 9999;
        for (int n = 0; n < kLine; ++n) q.line[n] = q.sline[n] = 0;
        q.way.reset();
      }
    else if (part <= 9)
      for (int i = (part - 8) * 4; i < (part - 7) * 4; ++i) fxs[i].still();
    else hall.still(part - 10);
  }
  double tm() { return now; }
  // take back what the pattern had planned. what: only the strokes with this tag
  void unplan(int what) {
    for (auto& e : evs)
      if (e.on && e.tag == what) e.on = false;
  }
  float lvl(int s) { return seat[s].lv; }
  int alive() {
    int n = 0;
    for (int i = 0; i < nP; ++i) n += pl[i].on && pl[i].d.live();
    return n;
  }
  void process(int frames) {
    for (int o = 0; o < frames; o += B) step32(o);
  }
  void step32(int o) {
    movement();
    {
      if (nP && ((now_n = now_n + 1) & 1)) {
        turnP = (turnP + 1) % nP;
        for (int k = 0; k < nP; ++k) {
          const int i = (turnP + k) % nP;
          Player& q = pl[i];
          if (!q.on) continue;
          sit(q.seat);
          if (q.d.stale()) {
            q.d.fresh();
            turnP = i;
            break;
          }
        }
      }
    }
    for (int i = 0; i < nP; ++i)
      for (auto& r : pl[i].roll)
        if (r.on) {
          Player& q = pl[i];
          sit(q.seat);
          const float rollForce = force(q.seat) / .871f;
          while (r.nx < now + B) {
            r.cur += (r.v - r.cur) * .16f;
            const int h = q.next = 1 - q.next;
            const float fe = par.feel * 2;
            float fast = 1;
            const float lv = longRoll(q, i, r.nx < now ? now : r.nx, fast);
            if (lv < .05f) {
              r.nx = mx(r.nx, now) + .04 * SR;
              continue;
            }
            post(r.nx < now ? now : r.nx, q.seat, q.k, r.st, h, r.cur * .8f * lv * rollForce * (1 + .05f * fe * q.rg.g()));
            r.nx += SR / (r.rate * fast * (.72f + .5f * mn(1.1f, r.cur * rollForce) * mn(1.f, lv))) * (1 + (h ? .05f : -.05f) * fe + .035f * fe * q.rg.g());
          }
        }
    for (auto& e : evs)
      if (e.on && e.t < now + B) {
        int at = (int)(e.t - now);
        if (at < 0) at = 0;
        e.on = false;
        const bool plain = e.stroke & 64, bk = e.stroke & 128;
        const int st = e.stroke & 63;
        if (e.k < seat[e.seat].count) {
          const int w = seat[e.seat].who[e.k];
          if (plain) {
            const float b = pl[w].d.s.s[st].bounce;
            pl[w].d.s.s[st].bounce = 0;
            stroke(w, st, e.hand, e.v, at);
            pl[w].d.s.s[st].bounce = b;
          } else stroke(w, st, e.hand, e.v, at, bk);
        }
      }
    thereWas = there;
    if (placeWant != placeNow) {
      there -= B / (.05f * SR);
      if (there <= 0) {
        there = 0;
        moveTo();
      }
    } else if (there < 1) there = mn(1.f, there + B / (.14f * SR));
    space();
    float l[B], r[B], hl[B], hr[B], sb[SEATS][B], nx[B], bL[SEATS][B], bR[SEATS][B], wL[SEATS][B], wR[SEATS][B], spr[B];
    bool busy[SEATS], sprs = false;
    for (int n = 0; n < B; ++n) hl[n] = hr[n] = nx[n] = spr[n] = 0;
    for (int s = 0; s < SEATS; ++s) {
      busy[s] = false;
      seat[s].lv *= 1 - .015f * own_.slow;
      for (int n = 0; n < B; ++n) sb[s][n] = bL[s][n] = bR[s][n] = wL[s][n] = wR[s][n] = 0;
    }
    const int T = heads.taps;
    for (int i = 0; i < nP; ++i) {
      Player& q = pl[i];
      if (!q.on) continue;
      Seat& S = seat[q.seat];
      sit(q.seat);
      {
        const float bend = par.pitch + q.bend, pt = bend == 0 ? 1.f : Ex2(cl(bend, -5, 5) / 12);
        for (int k = 0; k < (int)q.d.s.nb; ++k) q.d.b[k].pt = pt;
      }
      q.age += B / SR;
      const float sg = q.age < 1.4f ? (1 - q.age / 1.4f) * (1 - q.age / 1.4f) : 0;
      q.d.hear = 1 - sg;
      const bool lv = q.d.live() || (par.answer > 0 && Abs(extB[0]) + Abs(extB[17]) > 3e-5f);
      if (S.count) q.wt = cl(S.nA + (S.nB - S.nA) * par.morph - q.k, 0, 1);
      const bool woke = lv && q.idle > kLine / B + 2;
      if (lv) {
        q.d.run(l, r, extB);
        q.idle = 0;
        q.struck += B / SR;
        const bool need = Abs(par.att) > .004f || Abs(par.sus) > .004f;
        if (need || q.shape != 1) {
          const float to = need ? shaped(q.struck, par.att, par.sus, cl(1.5f / q.d.s.b[0].f0, .007f, .03f)) : 1, st = (to - q.shape) / B;
          float g = q.shape;
          for (int n = 0; n < B; ++n) {
            g += st;
            l[n] *= g;
            r[n] *= g;
          }
          q.shape = to;
        }
      } else {
        if (q.idle > kLine / B + 2) continue;
        ++q.idle;
        for (int n = 0; n < B; ++n) l[n] = r[n] = 0;
      }
      const float full = (S.mute ? 0 : S.gain) * q.wt * (par.level == 0 ? 1.f : Ex2(par.level / 6.02f)) / Sqrt(1 + .55f * (S.count - 1)),
                  want = woke ? full : S.hush ? q.amp * .8f : q.age > .02f ? q.amp + (full - q.amp) * .3f : full, st = woke ? 0.f : (want - q.amp) / B;
      // it was asleep: whatever was turned meanwhile, it begins where the knobs are now
      if (woke) q.amp = full;
      float a = q.amp, pk = 0;
      q.amp = want;
      for (int n = 0; n < B; ++n) {
        a += st;
        const float m = (l[n] + r[n]) * .5f, d = (l[n] - r[n]) * .5f * a;
        pk = mx(pk, Abs(m));
        nx[n] += m * a * sg;
        sb[q.seat][n] += m * a;
        q.line[(q.wr + n) & (kLine - 1)] = m * a;
        q.sline[(q.wr + n) & (kLine - 1)] = d;
      }
      S.lv = mx(S.lv, pk);
      if (stir || !q.way.set || !q.way.done) q.way.aim(heads, lis, where(S, q.ox * S.wide, q.oy * S.wide), 1, 0);
      if (q.idle * B < q.way.d1[0] + T + 2 * B) {
        q.way.run(q.line, q.sline, q.wr, T, bL[q.seat], bR[q.seat]);
        busy[q.seat] = true;
      }
      q.wr = (q.wr + B) & (kLine - 1);
    }
    for (int n = 0; n < B; ++n) extB[n] = cl(nx[n], -3, 3);
    const PlaceS& here = PLACES[placeNow];
    const float em = (.15f + 1.1f * stage.mix) * here.early, thS = (there - thereWas) / B;
    for (int s = 0; s < SEATS; ++s) {
      Seat& S = seat[s];
      if (!S.count) continue;
      sit(s);
      Fx& f = fxs[s];
      const bool fx = par.drive > .003f || par.crush > .003f || par.skip > .003f || f.busy();
      // effects sit at the drum, not at the ear: how far away it is changes how loud they are, not how much they do
      if (fx) {
        const float in = 1 / mx(.03f, S.close);
        for (int n = 0; n < B; ++n) {
          bL[s][n] *= in;
          bR[s][n] *= in;
        }
        f.run(bL[s], bR[s], par);
        for (int n = 0; n < B; ++n) sb[s][n] = (bL[s][n] + bR[s][n]) * .5f;
        for (int n = 0; n < B; ++n) {
          bL[s][n] *= S.close;
          bR[s][n] *= S.close;
        }
        busy[s] = true;
      }
      if (par.spring > .002f) {
        sprs = true;
        const float a = par.spring * par.spring * .5f, k = 1 - .4f * par.spring * par.spring;
        for (int n = 0; n < B; ++n) {
          spr[n] += (bL[s][n] + bR[s][n]) * a;
          bL[s][n] *= k;
          bR[s][n] *= k;
        }
      }
      if (busy[s] && S.idle > kLine / B + 2) S.wet = par.wet;
      if (busy[s]) S.idle = 0;
      else if (++S.idle > kLine / B + 2) continue;
      for (int n = 0; n < B; ++n) S.line[(S.wr + n) & (kLine - 1)] = sb[s][n];
      for (int i = 0; i < 6; ++i) {
        if (here.back[i] <= 0) continue;
        if (stir || !S.wall[i].set || !S.wall[i].done) S.wall[i].aim(heads, lis, room.mirror(S.at, i), here.back[i], here.soak[i]);
        S.wall[i].run(S.line, nullptr, S.wr, T, wL[s], wR[s]);
      }
      S.wr = (S.wr + B) & (kLine - 1);
      {
        const float pn = Sin(S.dir) * .8f, g = .17f * Pow(5 / mx(1.f, S.r), .2f), gl = g * Sqrt(1 - .6f * pn), gr = g * Sqrt(1 + .6f * pn);
        // how much of the place this drum gets: none of it, as much as the others, more
        const float w0 = S.wet, w1 = par.wet, e0 = Pow(mx(1e-6f, w0), .7f) * em, e1 = Pow(mx(1e-6f, w1), .7f) * em;
        S.wet = w1;
        for (int n = 0; n < B; ++n) {
          const float u = (n + 1) / (float)B, wt = w0 + (w1 - w0) * u, ee = (e0 + (e1 - e0) * u) * (thereWas + thS * n);
          hl[n] += (sb[s][n] * gl + wL[s][n] * .5f) * wt;
          hr[n] += (sb[s][n] * gr + wR[s][n] * .5f) * wt;
          wL[s][n] = bL[s][n] + wL[s][n] * ee;
          wR[s][n] = bR[s][n] + wR[s][n] * ee;
        }
      }
    }
    float dl[B], dr[B], wl[B], wr[B];
    for (int n = 0; n < B; ++n) dl[n] = dr[n] = 0;
    for (int s = 0; s < SEATS; ++s)
      if (seat[s].count)
        for (int n = 0; n < B; ++n) {
          if (!split) {
            dl[n] += wL[s][n];
            dr[n] += wR[s][n];
          }
          soL[s][o + n] = wL[s][n] * stage.gain;
          soR[s][o + n] = wR[s][n] * stage.gain;
        }
      else if (split)
        for (int n = 0; n < B; ++n) soL[s][o + n] = soR[s][o + n] = 0;
    if (sprs || tank.e > 1e-5f)
      for (int n = 0; n < B; ++n) {
        float a, b;
        tank.run(spr[n], a, b);
        dl[n] += a * .8f;
        dr[n] += b * .8f;
      }
    par = stage;
    if (Abs(par.decay - hallD) > .02f || Abs(par.tone - hallT) > .01f) {
      hallD = par.decay;
      hallT = par.tone;
      hall.set(hallD, hallT);
    }
    hall.run(hl, hr, wl, wr);
    const float wm = par.mix * par.mix * 1.9f + par.mix * .25f;
    const float gs = (par.gain - gWas) / B;
    float gn = gWas;
    gWas = par.gain;
    for (int n = 0; n < B; ++n) {
      gn += gs;
      const float wn = wm * (thereWas + thS * n);
      float a = (dl[n] + wl[n] * wn) * gn, b = (dr[n] + wr[n] * wn) * gn;
      const float p = mx(Abs(a), Abs(b));
      const float t = p > .8f ? .8f / p : 1;
      gLim += (t - gLim) * (t < gLim ? .25f : .00012f * own_.slow);
      a *= gLim;
      b *= gLim;
      auto sat = [](float x) {
        const float y = Abs(x);
        return y < .8f ? x : (x > 0 ? 1.f : -1.f) * (.8f + .19f * (y - .8f) / (.19f + (y - .8f)));
      };
      oL[o + n] = sat(a);
      oR[o + n] = sat(b);
    }
    now += B;
  }
  float gWas = .8f;
  bool first = true;
  Vec lisV;
  float turnWas[2] = {1, 0}, turnV[2] = {};
  // one player of a seat: side by side, in rows, facing the middle of the stage
  Vec where(const Seat& S, float ox, float oy) const {
    const float L = Sqrt(S.at.x * S.at.x + S.at.y * S.at.y), dx = L > .05f ? S.at.x / L : 0, dy = L > .05f ? S.at.y / L : 1;
    return {S.at.x + dy * ox + dx * oy, S.at.y - dx * ox + dy * oy, S.at.z};
  }
  // everybody walks smoothly to where they should be. nothing jumps, so nothing clicks
  void space() {
    const float dt = B / SR, k = 1 - Exp(-dt / .07f), w1 = 28, w2 = w1 * w1 * dt;
    bool any = first;
    // like something with weight: it starts gently, stops gently, and nobody is faster than 20 metres in a second
    auto go = [&](float& x, float& v, float to, float top) {
      const float d = to - x;
      if (first || (Abs(d) < 3e-5f && Abs(v) < 1e-3f)) {
        x = to;
        v = 0;
        return;
      }
      v = cl((v + w2 * d) / (1 + 2 * w1 * dt + w2 * dt), -top, top);
      x += v * dt;
      any = true;
    };
    go(lis.at.x, lisV.x, stage.lx, 20);
    go(lis.at.y, lisV.y, stage.ly, 20);
    go(lis.at.z, lisV.z, stage.lz, 20);
    {
      const float a = stage.turn * .0174533f;
      go(turnWas[0], turnV[0], Cos(a), 40);
      go(turnWas[1], turnV[1], Sin(a), 40);
      const float n = 1 / mx(.01f, Sqrt(turnWas[0] * turnWas[0] + turnWas[1] * turnWas[1]));
      lis.c = turnWas[0] * n;
      lis.s = turnWas[1] * n;
    }
    const int set = (int)cl(stage.ears + .5f, 0, kHeads - 1);
    const float law = .3f + stage.dist;
    if (set != lis.set || law != lis.law) any = true;
    lis.set = set;
    lis.law = law;
    Room to(PLACES[placeNow]);
    to.hold(lis.at);
    float rm = 1e9f;
    for (int s = 0; s < SEATS; ++s) {
      Seat& S = seat[s];
      if (!S.count) continue;
      const P& o = sp[s];
      {
        const float w = Exp(2.1972f * (o.wide - .5f)), was = S.wide; // a third to three times as far apart as people usually stand
        S.wide = S.fresh || first ? w : Abs(w - was) < 1e-4f * w ? w : was + (w - was) * k;
        any |= S.wide != was;
      }
      const float a = (o.around + o.pan * 57.29578f) * .0174533f, x = Sin(a) * o.away, y = Cos(a) * o.away;
      if (S.fresh) {
        S.at = {x, y, o.height};
        S.v = {};
        S.fresh = false;
        any = true;
      } else {
        go(S.at.x, S.v.x, x, 20);
        go(S.at.y, S.v.y, y, 20);
        go(S.at.z, S.v.z, o.height, 20);
      }
      to.hold(S.at);
      const float dx = S.at.x - lis.at.x, dy = S.at.y - lis.at.y, dz = S.at.z - lis.at.z, r = Sqrt(dx * dx + dy * dy + dz * dz);
      S.r = r;
      S.close = .47f * Pow(4 / mx(.45f, r), law);
      S.dir = Atan2(dx * lis.c - dy * lis.s, dx * lis.s + dy * lis.c);
      if (S.gain > 0) rm = mn(rm, r);
      for (int i = 0; i < S.count; ++i) pl[S.who[i]].px = cl((S.at.x + pl[S.who[i]].ox * S.wide) / 5, -1, 1);
    }
    if (any) {
      room.ease(to, first ? 1.f : k);
      settle = 400;
    } else if (settle > 0) {
      --settle;
      room.ease(to, k);
      any = settle > 0;
    }
    // the nearest drum sounds at once. everybody else is as much later as they are further away
    if (rm < 1e8f) {
      const float w = mx(.1f, rm - .1f);
      if (first || w < lis.ref) {
        if (w != lis.ref) any = true;
        lis.ref = w;
      } else if (w > lis.ref + 1e-4f) {
        lis.ref += mn(w - lis.ref, .3f * B / SR);
        any = true;
      }
    }
    stir = any;
    first = false;
  }
  int settle = 0;
};
#undef SR
#undef par
#undef tabs
#undef taught
