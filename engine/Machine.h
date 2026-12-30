// The whole instrument without a window and without a host: the settings as people see them, the stage, somebody who reads rhythms, and the keys.
// The page and the plugin both talk to this, in the same words, so they cannot drift apart.
#pragma once
#include "Engine.h"

// settings, in the units the window shows. only ever append
enum Q {
  qForce,
  qLife,
  qSpace,
  qCharacter,
  qSilk,
  qWool,
  qPoly,
  qLayers,
  qNoise,
  qRing,
  qAnswer,
  qHandover,
  qBecomes,
  qDecay,
  qAir,
  qDistance,
  qDrive,
  qCrush,
  qSkip,
  qSpring,
  qBack,
  qApproach,
  qRolls,
  qPace,
  qTogether,
  qDepth,
  qHuman,
  qVolume,
  qMorph,
  qTune,
  qSwing,
  qFills,
  qLx,
  qLy,
  qLz,
  qTurn,
  qEars,
  qPlay,
  qLook,
  qApart,
  qPlace,
  qPattern,
  qDensity,
  NQ,
  qSeat = 48,
  qAround = 0,
  qAway,
  qHeight,
  qLoud,
  qMute,
  qSolo,
  qWet,
  qAttack,
  qSustain,
  qCoarse,
  qFine,
  qLoose,
  qOdd,
  qWide,
  QSEAT,
  QALL = qSeat + SEATS * QSEAT
};
// what the page works out and hands over in one piece each. a drum is only made again when its own piece changed
enum Part { pSeat0, pMotion = SEATS, pKeys, pPattern, pGoal, pMine, pPattern2, pPattern3, pPattern4, PARTS };
// four patterns. the four lowest keys that belong to no drum play them for as long as they are held
constexpr int PATS = 4, kPatKey = 12;
constexpr int kSeatHead = 6, kSpec = sizeof(DrumS) / 4, kSeatMax = kSeatHead + 2 * kSpec + 2 * BOD * (2 + 1 + 96 * 3);

class Machine {
public:
  static constexpr float kLook = .06f; // how early a clip has to be known, so that people can also come too soon
  Engine e;
  float q[QALL], shown[QALL]; // where the settings should be, and where they are on their way there
  int state = 0;              // 0 quiet, 1 waits for the song, 2 plays by itself, 3 plays with the song
  float peak = 0;
  int way = 0;     // what a key does: one stroke, flam, drag, ruff, roll, endless roll
  float ahead = 0; // seconds. with it, strokes from a clip get human timing too, and everything comes out this much later
  bool held[128] = {};
  float played[64 * 4]; // what was played by hand: seat, stroke, how hard, beat
  int nPlayed = 0;
  float wheel = -1; // the mod wheel moved: the window and the host want to know

  static float standard(int i) {
    static const float d[NQ] = {.7f, .5f, .3f, .5f, 0,   0,   0,   0,   .45f, 0, 0, .25f, 0, 1, .5f, .5f, 0, 0, 0, 0,
                                0,   .6f, 0,   6,   .5f, .8f, .5f, .8f, 0,    0, 0, .25f, 0, 0,    0,   0,   1, 0, 0, 0, 0, 0, 1};
    if (i < NQ) return d[i];
    if (i < qSeat || i >= QALL) return 0;
    const int k = (i - qSeat) % QSEAT;
    return k == qAway ? 5.f : k == qWet ? 1.f : k >= qLoose ? .5f : 0.f;
  }
  void init(float sr) {
    e.init(sr);
    for (int i = 0; i < QALL; ++i) q[i] = shown[i] = standard(i);
    for (float& v : was) v = -1e9f;
    for (auto& r : wasOwn)
      for (float& v : r) v = -1e9f;
    dirty = true;
    settle(true);
  }
  void set(int i, float v) {
    if (i < 0 || i >= QALL || !(v > -1e6f && v < 1e6f)) return;
    if (q[i] == v) return;
    q[i] = v;
    dirty = true;
    if (i == qPlay) play(v > .5f);
    if (i == qLook) ahead = v > .5f ? kLook : 0;
  }
  // ---- the pieces from the page ----
  // the memory behind d has to stay until the same piece is set again (or, for a seat, until ready() says so)
  void piece(int part, const float* d, int len) {
    if (part < 0 || part >= PARTS) return;
    if (!d) len = 0;
    if (part < SEATS) {
      if (len && (len < kSeatHead + kSpec || len > kSeatMax)) return;
      wait[part] = d;
      waitN[part] = len;
      waiting |= 1u << part;
    } else if (part == pMotion) motion(d, len);
    else if (part == pKeys) {
      // for every key which stroke of every drum, -1: this drum is not on this key. before 3.1 a key had one drum: seat, stroke, note
      const bool one = len == 128 * 3;
      for (int n = 0; n < 128; ++n) {
        Key& K = keys[n];
        K = Key();
        if (one && d[n * 3] > -.5f) {
          K.k[(int)cl(d[n * 3], 0, SEATS - 1)] = (signed char)cl(d[n * 3 + 1], 0, STR - 1);
          K.r = cl(d[n * 3 + 2], 0, 20);
        }
        if (!one && (n + 1) * SEATS <= len)
          for (int i = 0; i < SEATS; ++i) K.k[i] = (signed char)cl(d[n * SEATS + i], -1, STR - 1);
        for (int i = 0; i < SEATS; ++i) K.any |= K.k[i] >= 0;
      }
    } else if (part == pPattern || part >= pPattern2) {
      pats[part == pPattern ? 0 : part - pPattern2 + 1] = check(d, len) ? d : nullptr;
    } else if (part == pGoal) {
      for (int i = 0; i < NQ; ++i) {
        goalOn[i] = i * 2 + 1 < len && d[i * 2 + 1] > .5f;
        goal[i] = goalOn[i] ? d[i * 2] : 0;
      }
      for (int s = 0; s < SEATS; ++s) {
        const int o = NQ * 2 + s * 5;
        aimOn[s] = o + 4 < len && d[o] > .5f;
        for (int k = 0; k < 4; ++k) aim[s][k] = aimOn[s] ? d[o + 1 + k] - (k == 2 ? .4f : 0) : 0;
      }
      dirty = true;
    } else if (part == pMine) {
      for (int s = 0; s < SEATS; ++s)
        for (int i = 0; i < NQ; ++i) {
          const int o = (s * NQ + i) * 2;
          mineOn[s][i] = o + 1 < len && d[o + 1] > .5f;
          mine[s][i] = mineOn[s][i] ? d[o] : 0;
        }
      dirty = true;
    }
  }
  bool ready() const { return !waiting; }
  int early() const { return (int)(ahead * rate() + .5); }

  // ---- playing ----
  // on: it plays as soon as the song does. it never begins by itself when a project is opened
  void play(bool on) {
    if (on == want) return;
    want = on;
    if (!on && patKey < 0) quiet();
  }
  // somebody pressed play here in the window, and the song stands still
  void alone() {
    if (want && !runs && !live) begin();
  }
  void hush() {
    unplan();
    e.stop();
    for (int s = 0; s < SEATS; ++s) e.dampS(s);
    for (bool& b : endless) b = false;
  }
  // as if nothing had ever been struck: no tails either. in so many steps, one after another
  static constexpr int kWipes = Engine::kWipes;
  void still(int part) {
    if (!part) {
      hush();
      patKey = -1;
      for (bool& h : held) h = false;
      nMail = nLater = 0;
    }
    e.still(part);
  }
  double beat() const { return state >= 2 ? at() : -1; }
  int pattern() const { return patKey >= 0 ? patKey : (int)cl(shown[qPattern] + .5f, 0, PATS - 1); }
  void hit(int s, int k, float v, int orn, float tone = 0) {
    if (!waiting) strike(s, k, v, orn, tone, e.now, false);
    else if (nLater < 32) later[nLater++] = {s, k, orn, v, tone}; // the drum is still on its way to the stage
  }
  void rollOn(int s, int k, float v) {
    if (ok(s, k)) e.rollOn(s, k, v);
  }
  void press(int s, int k, float v) {
    if (ok(s, k)) e.rollPress(s, k, v);
  }
  void rollOff(int s, int k) {
    if (ok(s, k)) e.rollOff(s, k);
  }
  // a message from a keyboard, so many samples from now
  void midi(int st, int a, int b, int offset) {
    // with look ahead, a stroke has to be known early, so that people can also come too soon. everything else waits for its time
    const bool first = (st & 0xF0) == 0x90 && b && way < 4 && !(keys[a & 127].r > 0);
    if (nMail < 512) mail[nMail++] = {e.now - have + offset + (first ? 0. : (double)early()), (u8)st, (u8)(a & 127), (u8)(b & 127)};
  }
  void bend(float range) { bendRange = range; }

  // ---- sound ----
  // song: where the song is in beats, if it moves. bpm: how fast, if somebody knows
  // out: left and right. each: left and right of every seat, or nothing
  void process(float* L, float* R, float* const* each, int n, bool songRuns, double song, double songBpm) {
    if (songBpm > 10) tempo(songBpm);
    follow(songRuns, song);
    e.split = each != nullptr;
    int o = 0;
    while (o < n) {
      if (!have) {
        block();
        have = B;
      }
      const int k = have < n - o ? have : n - o, f = B - have;
      for (int i = 0; i < k; ++i) {
        L[o + i] = e.oL[f + i];
        R[o + i] = e.oR[f + i];
      }
      if (each)
        for (int s = 0; s < SEATS * 2; ++s)
          if (each[s]) {
            const float* src = s & 1 ? e.soR[s >> 1] : e.soL[s >> 1];
            for (int i = 0; i < k; ++i) each[s][o + i] = src[f + i];
          }
      o += k;
      have -= k;
    }
    for (int i = 0; i < n; i += 4) peak = mx(peak, Abs(L[i]));
  }
  void tempo(double b) {
    b = b < 20 ? 20 : b > 400 ? 400 : b;
    if (b == bpm) return;
    if (live && !runs) {
      const double x = at();
      bpm = b;
      t0 = e.now - x * 60 / bpm * rate();
    } else bpm = b;
  }
  double bpm = 100;
  float value(int i) { return e.modval(i, SEATS); }
  int links() const { return e.nLinks; }
  float linked(int k) { return e.modval(e.links[k].m, e.links[k].s); } // what this link brings right now, for the drum it belongs to

  // from settings to what the engine wants to know. a real drum has more skin and hands and wires in it, and more difference between strokes
  static void numbers(const float* v, float* o) {
    const float c = v[qCharacter], re = mx(0.f, .5f - c) * 2;
    o[0] = v[qLife] * (1 + .6f * re);
    o[1] = mx(0.f, c - .5f) * 2;
    o[2] = v[qHandover];
    o[3] = v[qBecomes];
    o[4] = v[qRing];
    o[6] = v[qAnswer];
    o[7] = v[qSpace];
    o[8] = v[qDecay];
    o[9] = v[qAir];
    o[11] = v[qNoise] + .5f * re;
    o[14] = v[qDistance];
    o[16] = v[qLayers];
    o[17] = v[qSilk];
    o[18] = v[qWool];
    o[19] = v[qPoly];
    o[25] = v[qDrive];
    o[26] = v[qCrush];
    o[27] = v[qSkip];
    o[28] = v[qSpring];
    o[29] = v[qBack];
    o[30] = v[qApproach];
    o[31] = v[qMorph];
    o[32] = v[qRolls];
    o[33] = v[qPace];
    o[34] = v[qTogether];
    o[35] = v[qDepth];
    o[36] = v[qHuman];
    o[37] = v[qTune];
    o[41] = v[qLx];
    o[42] = v[qLy];
    o[43] = v[qLz];
    o[44] = v[qTurn];
    o[45] = v[qEars];
    o[52] = v[qForce];
    o[53] = v[qDensity];
    o[54] = v[qFills];
  }

private:
  // several drums can share a key
  struct Key {
    signed char k[SEATS] = {-1, -1, -1, -1, -1, -1, -1, -1};
    bool any = false;
    float r = 0;
  } keys[128];
  struct Mail {
    double t;
    u8 st, a, b;
  } mail[512];
  int nMail = 0;
  struct Later {
    int s, k, orn;
    float v, tone;
  } later[32];
  int nLater = 0;
  const float* wait[SEATS] = {};
  int waitN[SEATS] = {};
  u32 waiting = 0;
  float now_[SEATS][kSeatMax];
  int nowN[SEATS] = {}; // the piece every seat was made of
  float goal[NQ], aim[SEATS][4], mine[SEATS][NQ];
  bool goalOn[NQ] = {}, aimOn[SEATS] = {}, mineOn[SEATS][NQ] = {};
  float was[NP], wasOwn[SEATS][NP], wasMotion[8] = {-1, -1, -1, -1, -1, -1, -1, -1};
  bool dirty = true, moving = false, endless[SEATS * STR] = {};
  int have = 0, turn = 0;
  double rate() const { return e.own_.sr; }
  static constexpr int kWet = 46;
  static bool steps(int i) { return i == qLayers || i == qBecomes || i == qRolls || (i >= qEars && i < NQ); }
  bool ok(int s, int k) const { return s >= 0 && s < SEATS && k >= 0 && k < STR; }

  // ---- settings ----
  void settle(bool all) {
    if (dirty) moving = true;
    dirty = false;
    const float c = 1 - Exp(-2 * B / (.012f * (float)rate()));
    bool any = false;
    for (int i = 0; i < QALL; ++i) {
      const float d = q[i] - shown[i];
      if (d == 0) continue;
      const bool jump =
          all || steps(i) || (i >= qSeat && (i - qSeat) % QSEAT != qLoud && (i - qSeat) % QSEAT != qWet && (i - qSeat) % QSEAT != qAttack && (i - qSeat) % QSEAT != qSustain) || (i >= qLx && i <= qTurn) || Abs(d) < 1e-4f * (1 + Abs(q[i]));
      shown[i] = jump ? q[i] : shown[i] + d * c;
      any |= !jump;
    }
    moving = any;
    float m[NQ], o[NP], w[NP], x = shown[qMorph];
    for (int i = 0; i < NQ; ++i)
      m[i] = !goalOn[i] || x <= 0 ? shown[i] : steps(i) ? (x < .5f ? shown[i] : goal[i]) : shown[i] + (goal[i] - shown[i]) * x;
    for (int i = 0; i < NP; ++i) o[i] = w[i] = -1e9f;
    numbers(m, o);
    int n = 0;
    for (int s = 0; s < SEATS; ++s) n += e.seat[s].count > 0;
    o[13] = m[qVolume] * m[qVolume] * 1.15f / (1 + .10f * (n > 1 ? n - 1 : 0));
    for (int i = 0; i < NP; ++i)
      if (o[i] > -1e8f && o[i] != was[i]) e.param(i, was[i] = o[i]);
    e.setPlace((int)(m[qPlace] + .5f), all);
    bool alone = false; // somebody plays alone, so the others wait
    for (int s = 0; s < SEATS; ++s) alone |= e.seat[s].count && shown[qSeat + s * QSEAT + qSolo] > .5f;
    for (int s = 0; s < SEATS; ++s) {
      bool has = false;
      for (int i = 0; i < NQ; ++i) has |= mineOn[s][i];
      if (has) {
        float z[NQ];
        for (int i = 0; i < NQ; ++i) z[i] = mineOn[s][i] ? mine[s][i] : m[i];
        numbers(z, w);
      }
      for (int i = 0; i < NP; ++i) {
        if ((i >= 38 && i <= 40) || i >= kWet) continue;
        const float v = has && w[i] > -1e8f && w[i] != o[i] ? w[i] : -1e9f;
        if (v != wasOwn[s][i]) {
          e.own(s, i, v > -1e8f ? v : 0, v > -1e8f);
          wasOwn[s][i] = v;
        }
      }
      const float* p = shown + qSeat + s * QSEAT;
      float h[4] = {p[qAround], p[qAway], p[qHeight] - .4f, p[qLoud]}; // at height 0 it stands on the floor in front of you, a little below your ears
      if (aimOn[s] && x > 0)
        for (int k = 0; k < 4; ++k) h[k] += (aim[s][k] - h[k]) * x;
      for (int k = 0; k < 3; ++k)
        if (h[k] != wasOwn[s][38 + k]) e.own(s, 38 + k, wasOwn[s][38 + k] = h[k], 1);
      e.setGain(s, Pow(10.f, h[3] / 20));
      if (p[qWet] != wasOwn[s][kWet]) e.own(s, kWet, wasOwn[s][kWet] = p[qWet], 1);
      for (int k = 0; k < 3; ++k)
        if (p[qLoose + k] != wasOwn[s][kWet + 1 + k]) e.own(s, kWet + 1 + k, wasOwn[s][kWet + 1 + k] = p[qLoose + k], 1);
      for (int k = 0; k < 2; ++k)
        if (p[qAttack + k] != wasOwn[s][50 + k]) e.own(s, 50 + k, wasOwn[s][50 + k] = p[qAttack + k], 1);
      e.seat[s].mute = p[qMute] > .5f || (alone && p[qSolo] < .5f);
    }
  }
  void motion(const float* d, int len) {
    for (int i = 0; i < 8; ++i) {
      const float* m = d + i * 25;
      const bool in = (i + 1) * 25 <= len;
      const int kind = in ? (int)cl(m[0], 0, 10) : 0;
      if (kind != (int)wasMotion[i]) e.setMod(i, kind);
      wasMotion[i] = (float)kind;
      if (in)
        for (int j = 0; j < 24; ++j) e.modv(i, j, m[1 + j]);
    }
    int n = len > 200 ? (int)cl(d[200], 0, 64) : 0;
    if (201 + n * 4 > len) n = 0;
    for (int k = 0; k < n; ++k) {
      const float* l = d + 201 + k * 4;
      e.link(k, (int)cl(l[0], 0, 7), (int)cl(l[1], -1, SEATS - 1), (int)cl(l[2], 0, NP - 1), l[3]);
    }
    e.setLinks(n);
  }

  // ---- the stage: a drum that is still ringing goes quiet first, then the new one takes its place. one in every block, so nothing stumbles ----
  static void tidy(DrumS& s) {
    float* f = (float*)&s;
    for (int i = 0; i < kSpec; ++i) f[i] = f[i] > -1e5f && f[i] < 1e5f ? f[i] : 0;
    s.nb = (float)(int)cl(s.nb, 1, BOD);
    s.ns = (float)(int)cl(s.ns, 1, STR);
    s.wn = cl(s.wn, 0, 16);
    s.jn = cl(s.jn, 0, 32);
    s.x1 = cl(s.x1, .01f, 5);
    for (auto& b : s.b) {
      b.kind = cl(b.kind, 0, 3);
      b.n = cl(b.n, 1, MM);
      b.f0 = cl(b.f0, 8, 12000);
      b.T0 = cl(b.T0, .001f, 60);
      b.fmax = cl(b.fmax, 50, 22000);
      if (b.kind == 2) b.dens = cl(b.dens, 0, TAUS - 1);
    }
    for (auto& t : s.s) {
      t.body = cl(t.body, 0, s.nb - 1);
      t.b2 = cl(t.b2, 0, s.nb - 1);
      t.ct = cl(t.ct, .02f, 300);
      t.fing = cl(t.fing, 0, 12);
      t.bounce = cl(t.bounce, 0, 12);
      t.rate = cl(t.rate, .5f, 60);
    }
    for (float& v : s.note) v = v > 0 ? cl(v, .1f, 10) : 0;
  }
  // coarse in semitones, fine in cents. a drum is made again for it, at most every 40 ms
  float tuneNow[SEATS] = {};
  double tuneAt[SEATS] = {};
  float tuneOf(int s) const { return cl(shown[qSeat + s * QSEAT + qCoarse] + shown[qSeat + s * QSEAT + qFine] * .01f, -48, 48); }
  void retune() {
    for (int s = 0; s < SEATS; ++s)
      if (!(waiting & (1u << s)) && nowN[s] && tuneOf(s) != tuneNow[s] && e.now - tuneAt[s] > .04 * rate()) {
        wait[s] = now_[s];
        waitN[s] = nowN[s];
        waiting |= 1u << s;
      }
  }
  static void tuned(DrumS& d, float k) {
    if (k != 1)
      for (auto& b : d.b) {
        b.f0 = cl(b.f0 * k, 8, 12000);
        b.cavF = cl(b.cavF * k, 8, 12000); // the air inside goes along
      }
  }
  bool same(int s) const {
    if (waitN[s] != nowN[s] || tuneOf(s) != tuneNow[s]) return false;
    for (int i = 0; i < waitN[s]; ++i)
      if (wait[s][i] != now_[s][i]) return false;
    return true;
  }
  void change() {
    for (int s = 0; s < SEATS; ++s)
      if (waiting & (1u << s)) {
        if (same(s)) {
          waiting &= ~(1u << s);
          e.seat[s].hush = false;
          continue;
        }
        e.seat[s].hush = true;
      }
    for (int i = 0; i < SEATS; ++i) {
      const int s = i;
      if (!(waiting & (1u << s))) continue;
      Seat& S = e.seat[s];
      bool loud = false;
      for (int k = 0; k < S.count; ++k) {
        const Player& p = e.pl[S.who[k]];
        loud |= p.idle < 2 && p.amp > .012f;
      }
      if (loud) continue;
      const float* d = wait[s];
      const int len = nowN[s] = waitN[s];
      for (int k = 0; k < len; ++k) now_[s][k] = d[k];
      waiting &= ~(1u << s);
      S.hush = false;
      if (!len) {
        e.leave(s);
        dirty = true;
        continue;
      }
      const bool two = d[4] > .5f && len >= kSeatHead + 2 * kSpec;
      memcpy((void*)&e.inbox, d + kSeatHead, sizeof(DrumS));
      const float tune = Pow(2.f, (tuneNow[s] = tuneOf(s)) / 12);
      tuneAt[s] = e.now;
      tidy(e.inbox);
      tuned(e.inbox, tune);
      int o = kSeatHead + kSpec;
      if (two) {
        memcpy((void*)&e.inboxB, d + o, sizeof(DrumS));
        tidy(e.inboxB);
        tuned(e.inboxB, tune);
        o += kSpec;
      }
      for (int t = (int)d[5]; t > 0 && o + 2 < len; --t) {
        const int slot = (int)cl(d[o], 0, TAUS - 1), n = (int)cl(d[o + 1], 0, 1 + 96 * 3);
        if (o + 2 + n > len || n < 1) break;
        float* f = e.tau(slot);
        for (int k = 0; k < n; ++k) f[k] = d[o + 2 + k];
        f[0] = cl(f[0], 0, (float)((n - 1) / 3));
        o += 2 + n;
      }
      const int c = (int)cl(d[0], 1, MAXP);
      e.seatTwo(s, c, 0, 0, S.gain, (int)d[3], two, (int)cl(d[1], 0, MAXP), (int)cl(d[2], 0, MAXP));
      dirty = true;
      return;
    }
  }

  // ---- the one who reads the rhythm ----
  // pattern: how many lanes. every lane: beats, one step in beats, the swing grid in beats (0: none), how many strokes. every stroke: beat, seat, stroke,
  // how hard, little strokes before it, how likely, how much of the likelihood comes from the fills, and a die: strokes with the same one come or stay away together
  static constexpr int kHit = 8, kinds = 5;
  const float* pats[PATS] = {};
  int patKey = -1;      // the pattern a key holds
  float patForce = 1;   // and how hard that key was struck
  bool on() const { return want || patKey >= 0; }
  bool want = false, live = false, runs = false;
  double t0 = 0, cur[kinds] = {}, back0 = 1e18;
  int look = 0;
  struct Rec {
    int lane = -1, j = 0, tag = 0;
    double t = -1e18;
    bool lost = false;
  } rec[512];
  int nRec = 0, tags = 1;
  static bool check(const float* d, int len) {
    if (len < 1 || !(d[0] >= 0 && d[0] <= 64)) return false;
    int o = 1;
    for (int l = 0; l < (int)d[0]; ++l) {
      if (o + 4 > len || !(d[o] > .02f && d[o] < 4096) || !(d[o + 3] >= 0 && d[o + 3] < 8192)) return false;
      const int n = (int)d[o + 3];
      o += 4;
      if (o + n * kHit > len) return false;
      for (int j = 0; j < n; ++j, o += kHit)
        if (!(d[o] >= -8 && d[o] < 4096 && d[o + 1] >= 0 && d[o + 1] < SEATS && d[o + 2] >= 0 && d[o + 2] < STR && d[o + 3] >= 0 && d[o + 3] < 4))
          return false;
    }
    return true;
  }
  double at() const { return (e.now - t0) / rate() * bpm / 60; }
  void restart(double b) {
    for (double& c : cur) c = b - 1e-9;
    back0 = 1e18;
    live = true;
  }
  void begin() {
    t0 = e.now + .06 * rate();
    restart(0);
  }
  void unplan() {
    for (auto& r : rec) {
      if (r.lane >= 0) e.unplan(r.tag);
      r.lane = -1;
    }
  }
  void quiet() {
    live = false;
    unplan();
  }
  void follow(bool songRuns, double song) {
    const double here = e.now - have; // the samples that are still waiting were made for now
    if (songRuns && on()) {
      const double x = live && runs ? (here - t0) / rate() * bpm / 60 : 1e18;
      t0 = here - song * 60 / bpm * rate();
      if (!runs || !live) {
        unplan();
        again = 0;
        restart(song);
      } else if (Abs((float)(song - x)) > .03f) { // the song jumped, as at the end of a loop. what is planned and still right stays
        for (auto& r : rec) r.lost = r.lane >= 0 && r.t >= here - 2;
        restart(song);
        look = 0;
        ++again;
        read(true);
        for (auto& r : rec)
          if (r.lost) {
            e.unplan(r.tag);
            r.lane = -1;
            r.lost = false;
          }
      }
    } else if (runs && !songRuns) quiet(); // the song stopped
    runs = songRuns;
    state = !on() ? 0 : live ? (runs ? 3 : 2) : 1;
  }
  // the first time through, a song always gets the same small strokes. every time a loop goes round, it gets others
  int again = 0;
  double chance(double a, double b, double c) const {
    const double x = a * 374761393. + b * 668265263. + c * 2147483647. + again * 97.;
    u32 h = (u32)(long long)x;
    h = (h ^ (h >> 13)) * 1274126177u;
    h ^= h >> 16;
    return h / 4294967296.;
  }
  double swung(double b, double g) const {
    const double s = shown[qSwing];
    if (g <= 0 || s <= 0) return b;
    const double c = __builtin_floor(b / g + 1e-9), x = (b - c * g) / g;
    return (c + (x < .5 ? x * (1 + s * .34) : .5 + s * .17 + (x - .5) * (1 - s * .34))) * g;
  }
  // round: the song has just jumped. what comes first was already decided before it did
  void read(bool round = false) {
    const float* pat = pats[pattern()];
    if (!pat || !live) {
      for (double& c : cur) c = live && at() > c ? at() : c; // an empty pattern: time goes on all the same
      return;
    }
    const double b = at(), bps = bpm / 60;
    double most = 0;
    float crowd = 0; // a loose section has some who come far too early, and they have to know it in time
    for (int s = 0; s < SEATS; ++s) {
      if (e.seat[s].count && e.getp(s, 29) > .001f) most = mx((float)most, e.getp(s, 30));
      if (e.seat[s].count > 1) crowd = mx(crowd, .23f * (e.getp(s, 47) - .5f));
    }
    const double lead[kinds] = {.075 + crowd, .115 + crowd, .185 + crowd, .27 + crowd, .075 + crowd + most};
    double to[kinds], lo = 1e18, hi = -1e18;
    for (int k = 0; k < kinds; ++k) to[k] = b + lead[k] * bps;
    if (most > 0) {
      if (back0 > 1e17) {
        back0 = to[4];
        cur[4] = to[4];
      }
    } else {
      back0 = 1e18;
      to[4] = cur[4] = b;
    }
    for (int k = 0; k < kinds; ++k) {
      if (to[k] < cur[k]) to[k] = cur[k];
      lo = lo < cur[k] ? lo : cur[k];
      hi = hi > to[k] ? hi : to[k];
    }
    const float* d = pat + 1;
    for (int li = 0; li < (int)pat[0]; ++li) {
      const double len = d[0], stepB = d[1], grid = d[2];
      const int n = (int)d[3];
      d += 4;
      double c = __builtin_floor(lo / len) - 1;
      if (c < 0 && lo > -1) c = c < -1 ? -1 : c;
      for (; c * len <= hi + 1; c += 1)
        for (int j = 0; j < n; ++j) {
          const float* h = d + j * kHit;
          const double when = c * len + swung(h[0], grid);
          if (when <= lo || when > hi || when < -1e-6) continue;
          const int s = (int)h[1], k = (int)h[2];
          if (!e.seat[s].count) continue;
          float v = h[3];
          if (v < (1 - e.getp(s, 53)) * .95f) continue;
          int orn = (int)h[4] & 3;
          const float hu = e.getp(s, 36) * 2, p = h[6] > 0 ? e.getp(s, 54) * h[6] : h[5], rv = e.getp(s, 29);
          if (hu > 0 && !orn && v > .7f && chance(c, j, li + 37) < .014 * hu) orn = 1;
          const bool rev = rv > .001f && when > back0 && chance(c, j * 7 + li, 3) < rv;
          const int kind = rev ? 4 : orn;
          if (when <= cur[kind] || when > to[kind]) continue;
          const double t = t0 + when / bps * rate() + early();
          bool there = false;
          for (auto& r : rec)
            if (r.lost && r.lane == li && r.j == j && r.t - t < .006 * rate() && t - r.t < .006 * rate()) {
              r.lost = false;
              there = true;
              break;
            }
          if (there) continue;
          const bool sure = p >= 1 && !(hu > 0 && v < .6f);
          if (!sure && round) continue;
          if (p < 1 && chance(c, h[7], li + 11) >= p) continue;
          if (!sure && p >= 1 && chance(c, j, li + 23) < .05 * hu) continue;
          if (stepB > 0) e.setStep((float)(stepB / bps));
          e.tag = tags = tags >= 1 << 30 ? 1 : tags + 1;
          e.hit(s, k, cl(v * e.force(s) * (patKey >= 0 ? patForce : 1), .03f, 1.1f), t, 1, orn | (rev ? 16 : 0));
          e.tag = 0;
          Rec& r = rec[nRec = (nRec + 1) & 511];
          r.lane = li;
          r.j = j;
          r.tag = tags;
          r.t = t;
          r.lost = false;
        }
      d += n * kHit;
    }
    for (int k = 0; k < kinds; ++k) cur[k] = to[k];
  }

  // ---- keys ----
  struct Chan {
    int player = -1, note = -1;
    float bend = 0, slide = 0;
  } ch[16];
  bool mpe = false;
  float bendRange = 2, squeeze = 0;
  // a key that plays a pattern: struck, or let go (-1)
  void hold(int p, int vel) {
    patKey = p;
    if (vel) patForce = cl(vel / 100.f, .15f, 1.27f);
    if (p < 0 && !want) quiet();
    if (p >= 0 && !live && !runs) begin();
  }
  static float hand(float v) { return cl(v, .04f, 1.1f); }
  int strike(int s, int k, float v, int orn, float r, double t, bool plan) {
    if (!ok(s, k)) return -1;
    int who = -1;
    if (r > 0) who = e.hitAt(s, k, hand(v), r);
    else e.hit(s, k, hand(v), plan ? t + early() : t, plan, orn);
    if (nPlayed < 64) {
      float* o = played + 4 * nPlayed++;
      o[0] = (float)s;
      o[1] = (float)k;
      o[2] = v;
      o[3] = (float)beat();
    }
    return who;
  }
  void express(Chan& c) {
    if (c.note < 0) return;
    for (int s = 0; s < SEATS; ++s)
      if (keys[c.note].k[s] >= 0) {
        e.setExpr(s, c.player, 0, c.bend);
        e.setExpr(s, c.player, 1, c.slide);
      }
  }
  void press(int note, float v) {
    for (int s = 0; s < SEATS; ++s)
      if (keys[note].k[s] >= 0) e.rollPress(s, keys[note].k[s], v);
  }
  // another key that is still down holds the same roll
  bool kept(int s, int k) const {
    for (int n = 0; n < 128; ++n)
      if (held[n] && keys[n].k[s] == k) return true;
    return false;
  }
  void take(const Mail& m) {
    const int c = m.st & 15, what = m.st & 0xF0;
    const double t = m.t < e.now ? e.now : m.t;
    if (what == 0x90 && m.b) {
      const Key& K = keys[m.a];
      held[m.a] = true;
      if (!K.any) {
        if (m.a >= kPatKey && m.a < kPatKey + PATS) hold(m.a - kPatKey, m.b);
        return;
      }
      if (c) mpe = true;
      Chan& h = ch[c];
      h.note = m.a;
      h.player = -1;
      const float v = m.b / 127.f;
      for (int s = 0; s < SEATS; ++s) {
        const int k = K.k[s];
        if (k < 0) continue;
        if (way == 4) e.rollOn(s, k, hand(v));
        else if (way == 5) {
          bool& b = endless[s * STR + k];
          b = !b;
          if (b) e.rollOn(s, k, hand(v));
          else e.rollOff(s, k);
        } else h.player = strike(s, k, v, way, K.r, t, ahead > 0);
      }
      if (mpe && c) express(h);
    } else if (what == 0x80 || what == 0x90) {
      const Key& K = keys[m.a];
      held[m.a] = false;
      if (!K.any && m.a == kPatKey + patKey) {
        int next = -1;
        for (int i = 0; i < PATS; ++i)
          if (held[kPatKey + i]) next = i;
        hold(next, 0);
      }
      if (way == 4)
        for (int s = 0; s < SEATS; ++s)
          if (K.k[s] >= 0 && !kept(s, K.k[s])) e.rollOff(s, K.k[s]);
    } else if (what == 0xB0 && m.a == 1) {
      e.hands(squeeze, m.b / 127.f);
      wheel = m.b / 127.f;
      set(qForce, wheel);
    } else if (what == 0xB0 && m.a == 74) {
      ch[c].slide = (m.b / 127.f - .5f) * 1.4f;
      if (c) mpe = true;
      express(ch[c]);
    } else if (what == 0xB0 && (m.a == 120 || m.a == 123)) {
      if (m.a == 120) hush();
      else
        for (int s = 0; s < SEATS; ++s) e.rollOff(s, -1);
      for (bool& b : held) b = false;
      for (bool& b : endless) b = false;
    } else if (what == 0xE0) {
      const float x = (((m.b << 7) | m.a) - 8192) / 8192.f;
      ch[c].bend = cl(x * (mpe && c ? 48.f : bendRange), -5, 5);
      if (mpe && c) express(ch[c]);
      else
        for (int s = 0; s < SEATS; ++s) e.setExpr(s, -1, 0, ch[c].bend);
    } else if (what == 0xD0 || what == 0xA0) {
      squeeze = (what == 0xD0 ? m.a : m.b) / 127.f;
      e.hands(squeeze, wheel < 0 ? q[qForce] : wheel);
      const float v = .15f + .9f * squeeze;
      if (what == 0xA0) press(m.a, v);
      else if (c && ch[c].note >= 0) press(ch[c].note, v);
      else
        for (int n = 0; n < 128; ++n)
          if (held[n]) press(n, v);
    }
  }
  void block() {
    if (waiting) change();
    if ((++turn & 1) && (dirty || moving)) settle(false);
    if (!(turn & 7)) retune();
    if (!waiting) {
      for (int i = 0; i < nLater; ++i) strike(later[i].s, later[i].k, later[i].v, later[i].orn, later[i].tone, e.now, false);
      nLater = 0;
    }
    for (int i = 0; i < nMail && !waiting;) {
      if (mail[i].t < e.now + B) {
        take(mail[i]);
        --nMail;
        for (int k = i; k < nMail; ++k) mail[k] = mail[k + 1];
      } else ++i;
    }
    if (live && --look <= 0) {
      look = 4;
      read();
    }
    e.clock(live ? at() : -1, (float)bpm);
    e.process(B);
  }
};
