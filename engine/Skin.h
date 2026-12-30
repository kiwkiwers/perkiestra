// perkiestra: the engine. Every drum is something that keeps ringing; a stroke only adds to it. No recordings, no libraries.
//   Skin.h     banks of partials: skins, metal, wood and what was taught, struck through a contact of finite length
//   Drum.h     a whole drum: bodies, wires, jingles, noise, and the synth that listens to it
//   Moves.h    what moves things, and the effects
//   Space.h    where everything is: heads, loudspeakers, walls, hall
//   Engine.h   people who play, long rolls, and the way in from outside
// The same files run in the browser (clang --target=wasm32, see tools/) and in the plugin.
#pragma once
#include "Head.h"
typedef unsigned int u32;
typedef unsigned char u8;
typedef float f4 __attribute__((vector_size(16), aligned(16)));
#ifdef __wasm__
#define PK_IMP(n) __attribute__((import_module("env"), import_name(#n)))
extern "C" {
PK_IMP(sin) double jsin(double);
PK_IMP(cos) double jcos(double);
PK_IMP(exp) double jexp(double);
PK_IMP(log) double jlog(double);
PK_IMP(pow) double jpow(double, double);
}
#else
#include <cmath>
static inline double jsin(double x) { return std::sin(x); }
static inline double jcos(double x) { return std::cos(x); }
static inline double jexp(double x) { return std::exp(x); }
static inline double jlog(double x) { return std::log(x); }
static inline double jpow(double a, double b) { return std::pow(a, b); }
#endif
static inline float Sin(float x) { return (float)jsin(x); }
static inline float Cos(float x) { return (float)jcos(x); }
static inline float Exp(float x) { return (float)jexp(x); }
static inline float Log(float x) { return (float)jlog(x); }
static inline float Pow(float a, float b) { return (float)jpow(a, b); }
static inline float Sqrt(float x) { return __builtin_sqrtf(x); }
static inline float Abs(float x) { return __builtin_fabsf(x); }
static inline float mn(float a, float b) { return a < b ? a : b; }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float cl(float x, float a, float b) { return mn(b, mx(a, x)); }
static inline f4 v4(float x) { return f4{x, x, x, x}; }
static inline float hsum(f4 a) { return a[0] + a[1] + a[2] + a[3]; }
static const float PI = 3.14159265f, TAU = 6.2831853f;
struct Rng {
  u32 s = 1;
  inline u32 n() {
    s ^= s << 13;
    s ^= s >> 17;
    s ^= s << 5;
    return s;
  }
  inline float u() { return (float)(n() >> 8) * (1.0f / 16777216.0f); }
  inline float b() { return 2 * u() - 1; }
  float g() {
    float a = 0;
    for (int i = 0; i < 6; ++i) a += u();
    return (a - 3) * 1.4142f;
  }
  void seed(u32 a) {
    s = a * 2654435761u ^ 0x9E3779B9u;
    if (!s) s = 7;
    for (int i = 0; i < 6; ++i) n();
  }
};

constexpr int B = 32, MM = 320, MAXP = 28, SEATS = 8, BOD = 4, STR = 10, TAUS = SEATS * 2 * BOD; // a drum has up to four bodies: skins, a shell, a bell

// ---- Bessel functions: the shapes in which a round skin can move ----
constexpr int BM = 16, BZ = 1000;
static float J[BM][BZ + 2];
struct ZM {
  u8 m, n;
  float z;
};
static ZM zm[264];
static int nzm = 0;
static inline float bes(int m, float z) {
  const float p = z * 20.0f;
  const int i = (int)p;
  if (i >= BZ) return 0;
  return J[m][i] + (J[m][i + 1] - J[m][i]) * (p - i);
}
static void makeBessel() {
  for (int i = 0; i <= BZ + 1; ++i) {
    const double z = i * .05;
    for (int k = 0; k < 96; ++k) {
      const double t = 3.14159265358979 * (k + .5) / 96, a = z * jsin(t);
      for (int m = 0; m < BM; ++m) J[m][i] += (float)(jcos(m * t - a) / 96);
    }
  }
  for (int m = 0; m < BM; ++m) {
    int n = 0;
    for (int i = m * 20 + 20; i < BZ && nzm < 260; ++i)
      if (J[m][i] * J[m][i + 1] < 0) zm[nzm++] = {(u8)m, (u8)++n, (i + J[m][i] / (J[m][i] - J[m][i + 1])) * .05f};
  }
  for (int i = 1; i < nzm; ++i) {
    ZM a = zm[i];
    int j = i;
    while (j > 0 && zm[j - 1].z > a.z) {
      zm[j] = zm[j - 1];
      --j;
    }
    zm[j] = a;
  }
}

// ---- numbers that describe a drum, sent from the page ----
struct BodyS {
  float kind, f0, n, load, r01, T0, fd, pd, q0, tilt, bend, split, casc, dens, fmax, width, cavF, cavG, cavT, harm;
}; // 20
struct StrokeS {
  float body, r, scat, ct, noise, nf, fing, fsp, choke, hold, gain, glA, glB, glT, jing, b2, g2, rate, bounce, hand, b3, g3, grn, rub;
}; // 24. b2 and b3: what else is struck along with it. grn: how much it stirs the grains. rub: it is rubbed, not struck, and slips so many times in a second
constexpr int kStroke = sizeof(StrokeS) / 4;
// jingles: how many, loudness, note, ringing, how many clashes in a second, how long they go on, how long they take to get going. the same for grains
struct DrumS {
  float level, nb, ns, wn, wg, wt, wf, wl, jn, jg, jf, jt, jr, jd, x0, x1, syn[4], ja, gn, gg, gf, gt, gr, gd, ga;
  BodyS b[BOD];
  StrokeS s[STR];
  float even[12], note[BOD];
}; // even: what the ends of the three pairs would add in loudness, in dB. note: where tuning pulls each body

struct P {
  float feel = .5f, synth = 0, hand = .25f, kind = 0, ring = 0, part = 0, answer = 0, mix = .3f, decay = 1, tone = .5f, touch = .5f, rattle = .6f,
        dyn = .5f, gain = .8f, dist = .5f, pre = .02f, layer = 0, tone3 = 0, hit3 = 0,
        amt3 = 0, // the last three, -1 to 1: silk and rust, wool and porcelain, polyester and bark (after ciperki)
      pitch = 0, level = 0, pan = 0, spot = 0, damp = 0, drive = 0, crush = 0, skip = 0, spring = 0, back = 0, backLen = .6f, morph = 0, tex = 0,
        pace = 6, together = .5f, depth = .8f, human = .5f, tune = 0, around = 0, away = 5, height = -.4f, lx = 0, ly = 0, lz = 0, turn = 0, ears = 1,
        wet = 1, // how much of the hall this drum gets
        loose = .5f, odd = .5f, wide = .5f, // the players of one section: how far apart in time, how different their drums and hands are, how far apart they stand
      att = 0, sus = 0, // attack and sustain, -1 to 1
      force = .7f, dense = 1, ghost = .25f; // how hard the rhythm is played, how much of it, how many of the small strokes
}; // 20: semitones, decibels, left to right, middle to edge, a hand on the skin. 25: effects. 31: from one drum to the other. 32: long rolls
constexpr int NP = sizeof(P) / 4;
static const float LIM[NP][2] = {{0, 1},    {0, 1},    {.02f, 3}, {0, 3},    {-1, 1},       {-1, 1},  {0, 1.6f}, {0, 1},  {.1f, 4},      {0, 1},
                                 {0, 1},    {0, 1.2f}, {0, 1},    {0, 1},    {0, 1},        {0, .2f}, {0, 5},    {-1, 1}, {-1, 1},       {-1, 1},
                                 {-5, 5},   {-60, 12}, {-1, 1},   {-1, 1},   {0, 1},        {0, 1},   {0, 1},    {0, 1},  {0, 1},        {0, 1},
                                 {.05f, 4}, {0, 1},    {0, 3},    {.8f, 30}, {0, 1},        {0, 1},   {0, 1},    {0, 1},  {-1080, 1080}, {.3f, 18},
                                 {-8, 8},   {-12, 12}, {-12, 12}, {-8, 8},   {-1080, 1080}, {0, 4},   {0, 2},
                                 {0, 1},    {0, 1},    {0, 1},    {-1, 1},   {-1, 1},       {0, 1},   {0, 1},    {0, 1}};
static inline float neg(float x) { return x < 0 ? -x : 0; }
static inline float pos(float x) { return x > 0 ? x : 0; }
static inline float Ex2(float x) { return Exp(x * .6931472f); }
static inline float Lg2(float x) { return Log(x) * 1.442695f; }

// ---- a contact: stick, mallet or finger on the skin ----
struct Contact {
  bool on = false;
  int t = 0, len = 0, tail = 0;
  float amp = 0, nz = 0, ne = 0, rise = .13f;
  float rub = 0, ph = 0, per = 1, vary = 1; // a finger that is pulled across: it sticks and slips, sticks and slips
  alignas(16) float phi[MM];
};
constexpr int CN = 5;

// ---- a table of partials: worked out once from the numbers of a drum, or measured from a recording. two of them can be blended ----
struct Tab {
  int N = 0;
  BodyS s;
  float f0 = 100;
  float f[MM], T[MM], gl[MM], gr[MM], z[MM], th[MM], rat[MM];
  u8 m[MM];
};
// what the parts of a drum need to know about the engine they belong to. now: the settings of whoever is being worked on
struct Cx {
  float sr = 48000, slow = 1, wide = 1; // slow: how much shorter a sample is than at 48 kHz. wide: noise has to be louder when it is spread over more
  P now;
  Tab tab[MAXP][2][BOD];
  float learnt[TAUS][1 + 96 * 3] = {};
};
#define SR (cx->sr)
#define par (cx->now)
#define tabs (cx->tab)
#define taught (cx->learnt) // taught: how many, then frequency, loudness and ringing time of each

struct Body {
  Cx* cx = nullptr;
  BodyS s;
  int N = 0;
  bool live = false;
  float en = 0, bend = 1, damp = 0;
  int hold = 0;
  float glide = 1, glA = 1, glB = 1, pt = 1;
  int glN = 0, glT = 1;
  float low = 0;
  float fRef = 100;
  Rng rg;
  float casc = 0;
  alignas(16) float x[MM], y[MM], c0[MM], s0[MM], w[MM], r0[MM], gl[MM], gr[MM], gd[MM], hf[MM], cg[MM], rat[MM];
  float z[MM], th[MM], ge[MM / 4];
  u8 m[MM];
  Contact c[CN];
  int cn = 0;
  void build(Tab& t0, const BodyS& S, u32 seed, float tuneBy) {
    Rng rg;
    rg.seed(seed);
    int& N = t0.N;
    auto& z = t0.z;
    auto& th = t0.th;
    auto& rat = t0.rat;
    auto& m = t0.m;
    auto& gl = t0.gl;
    auto& gr = t0.gr;
    auto& hf = t0.f;
    auto& T0s = t0.T;
    t0.s = S;
    const float f0 = S.f0 * tuneBy;
    t0.f0 = f0;
    const int want = (int)S.n;
    N = 0;
    const float top = mn(SR * .45f, S.fmax);
    const float silk = neg(par.tone3), rust = pos(par.tone3), wool = neg(par.hit3), porc = pos(par.hit3);
    float was = 1e-9f, is = 1e-9f;
    const float sq = Pow(silk, .75f);
    Rng rr;
    rr.seed(seed + 77);
    auto add = [&](float f, int mm, float zz, float phase, float g, float ratio, float tq) {
      const float f1 = f, g1 = g, o = mx(0.f, Lg2(mx(1.f, ratio)));
      if (silk > 0) {
        const float t = mx(1.f, (float)(int)(ratio + .5f));
        f *= Ex2(sq * (Lg2(t) - Lg2(mx(.5f, ratio))) * (ratio > .9f ? 1.f : 0.f));
        g *= Ex2(-.55f * silk * o);
      }
      if (rust > 0) f *= Ex2(rust * rr.b() * .21f * mn(1.f, .1f + o * 1.4f));
      if (wool > 0) {
        g *= Ex2(-1.0f * wool * o);
        tq *= Ex2(-.5f * wool * o) * (1 - .35f * wool);
      }
      if (porc > 0) {
        g *= Ex2(.55f * porc * o);
        tq *= Ex2(.28f * porc * o) * (1 + .3f * porc);
      }
      {
        const float u = f1 * .0024f, w1 = 1 / (1 + u * u);
        was += g1 * g1 * w1;
        is += g * g * w1;
      }
      if (N >= want || N >= MM || f1 > top || f1 < 15) return;
      const int k = N++;
      if (f > top) {
        f = top;
        g = 0;
      }
      T0s[k] = mx(.012f, S.T0 / (1 + Pow(f / S.fd, S.pd)) * tq);
      rat[k] = ratio;
      m[k] = (u8)mm;
      z[k] = zz;
      th[k] = phase;
      const float pan = S.width * rg.b();
      gl[k] = g * Sqrt(.5f * (1 - pan));
      gr[k] = g * Sqrt(.5f * (1 + pan));
      hf[k] = f;
    };
    if (S.kind >
        1.5f) { // taught: its partials come from a recording. x is a place on it, and the place it was struck at in the recording sounds as recorded
      const float* q = taught[(int)cl(S.dens, 0, TAUS - 1)];
      const int n = (int)q[0];
      for (int i = 0; i < n && i < 96; ++i) {
        const float f = q[1 + i * 3] * f0; // the list is written as multiples of the pitch, so tuning and the workshop move all of it
        add(f, 1, 1.5f + 7 * Sqrt(mx(1.f, f / f0)) * (.6f + .8f * rg.u()), rg.u() * TAU, q[2 + i * 3], f / f0, 1.f);
        if (N > 0) T0s[N - 1] = q[3 + i * 3] * (1 + .5f * porc) * (1 - .4f * wool);
      }
    } else if (S.kind < .5f) { // a skin
      const float ref = 2.4048f;
      auto law = [&](float zz) { return zz / ref * (1 + S.load * (1 - Exp(-(zz - ref) / 2.6f))); };
      const float base = S.r01 > 0 ? law(3.8317f) : 1; // kettledrums are named after their second shape
      const int exact = want > 60 ? want * 5 / 9 : want;
      for (int i = 0; i < nzm && N < exact; ++i) {
        const int mm = zm[i].m, nn = zm[i].n;
        float q;
        if (S.harm > .5f) {
          const float h = mm + 2 * nn - 1;
          q = h * (1 + .006f * (h - 1) * (S.harm - .5f)) * (1 + .008f * rg.b());
          if (h == 1) q = S.r01 > 0 ? S.r01 : 1;
        } // a loaded skin: tabla
        else {
          q = law(zm[i].z) / base * (1 + .006f * rg.b());
          if (i == 0 && S.r01 > 0) q = S.r01;
        }
        // the page can pull the partials into a harmonic row, or spread them like metal
        if (par.part < 0) {
          const float t = mx(1.f, (float)(int)(q + .5f));
          q = q * Pow(t / q, -par.part);
        } else if (par.part > 0) q = Pow(q, 1 + .55f * par.part) * (1 + .12f * par.part * rg.b());
        const float tq = (mm == 0   ? S.q0
                          : mm == 1 ? .5f + .5f * S.q0
                                    : 1.f) *
                         (nn > 1 ? .8f : 1.f),
                    g = Pow(mx(.3f, q), S.tilt) * Exp(-.10f * mm), sp = 1 + (S.split * (1 - .9f * silk) + 2.2f * rust) * (.3f + .7f * rg.u()) * .01f;
        const float ph = rg.u() * TAU;
        add(f0 * q, mm, zm[i].z, ph, g, q, tq);
        if (mm > 0) add(f0 * q * sp, mm, zm[i].z, ph + PI / 2, g, q * sp, tq);
      }
      if (N < want && N > 8) {
        float f = 0;
        for (int k = 0; k < N; ++k) f = mx(f, hf[k]);
        f *= .96f;
        const int left = want - N;
        const float step = Pow(mx(1.02f, top / f), 1.f / left), den = Sqrt(mx(1.f, step * 12 - 11));
        for (int i = 0; i < left; ++i) {
          f *= 1 + (step - 1) * (.3f + 1.4f * rg.u());
          const float q = f / f0;
          add(f, (int)(rg.u() * 6), mn(46.f, 2.4f * q * (.7f + .5f * rg.u())), rg.u() * TAU, Pow(mx(.3f, q), S.tilt) * .5f * den, q, .8f);
        }
      }
      if (S.cavG > 0) {
        const int keep = N;
        if (N >= want) N = want - 1;
        const int k = N;
        add(S.cavF * tuneBy, 0, 2.4048f, 0, S.cavG, 1, 1);
        if (N > k) T0s[k] = S.cavT;
        else N = keep;
      }      // the air in the shell
    } else { // metal or wood: many shapes, crowded together
      float f = f0;
      int k = 0;
      while (N < want && f < top) {
        float q = f / f0;
        if (par.part < 0) {
          const float t = mx(1.f, (float)(int)(q + .5f));
          q *= Pow(t / q, -par.part);
        } else q *= 1 + .1f * par.part * rg.b();
        const float g = Pow(q, S.tilt) * (k < 3 ? .9f : .45f + .55f * Abs(rg.g())) * (k == 0 && S.harm > 0 ? S.harm : 1.f);
        add(f0 * q, 3, 1.5f + 9 * Sqrt(q) * (.7f + .6f * rg.u()), rg.u() * TAU, g, q, 1.f);
        ++k;
        const float d = S.dens * f0;
        if (k < 3 && S.load > 0) f = f0 * (1 + S.load * k) * (1 + .02f * rg.b());
        else {
          const float grow = (top - f0) / mx(1.f, want * d);
          const float t = (float)N / want;
          f += d * (.35f + 1.3f * rg.u()) * (1 + (grow > 1 ? (grow - 1) * 3 * t * t : 0));
        }
      }
    }
    {
      const float fix = Sqrt(was / is);
      for (int k = 0; k < N; ++k) {
        gl[k] *= fix;
        gr[k] *= fix;
      }
    }
    const float rg2 = Pow(8.f, par.ring);
    for (int k = 0; k < N; ++k) T0s[k] *= rg2;
  }
  const Tab* ta = nullptr;
  const Tab* tb = nullptr;
  float mxAB = 0;
  // the bank is set from one table, or from two: every partial slides from where it is in one drum to where it is in the other
  void load(const Tab& A, const Tab* Bt, float q, bool keep, float by = 1) {
    ta = &A;
    tb = Bt;
    mxAB = Bt ? q : 0;
    s = A.s;
    if (!keep) {
      for (int k = 0; k < MM; ++k) x[k] = y[k] = 0;
      for (auto& g : ge) g = 0;
      for (auto& v : c) v.on = false;
      live = false;
      en = 0;
      bend = 1;
      damp = 0;
      grabN = 0;
      glide = 1;
      glN = 0;
      casc = 0;
      pt = 1;
      rv.on = false;
    }
    const float p = 1 - q;
    auto geo = [&](float a, float b) { return a > 0 && b > 0 ? Exp(Log(a) * p + Log(b) * q) : a * p + b * q; };
    if (Bt) {
      const BodyS& b = Bt->s;
      s.kind = q < .5f ? s.kind : b.kind;
      s.bend = s.bend * p + b.bend * q;
      s.casc = s.casc * p + b.casc * q;
      s.fmax = geo(s.fmax, b.fmax);
      fRef = geo(A.f0, Bt->f0) * by;
      N = A.N > Bt->N ? A.N : Bt->N;
    } else {
      fRef = A.f0 * by;
      N = A.N;
    }
    const float top = SR * .45f;
    for (int k = 0; k < N; ++k) {
      float f, T, l, r, ra;
      const bool a = k < A.N, b = Bt && k < Bt->N;
      if (a && b) {
        f = geo(A.f[k], Bt->f[k]);
        T = geo(A.T[k], Bt->T[k]);
        l = A.gl[k] * p + Bt->gl[k] * q;
        r = A.gr[k] * p + Bt->gr[k] * q;
        ra = A.rat[k] * p + Bt->rat[k] * q;
        m[k] = q < .5f ? A.m[k] : Bt->m[k];
      } else {
        const Tab& U = a ? A : *Bt;
        const float g = !Bt ? 1.f : a ? p : q;
        f = U.f[k];
        T = U.T[k];
        l = U.gl[k] * g;
        r = U.gr[k] * g;
        ra = U.rat[k];
        m[k] = U.m[k];
      }
      f *= by;
      if (f > top) {
        f = top;
        l = r = 0;
      }
      hf[k] = f;
      w[k] = TAU * f / SR;
      c0[k] = Cos(w[k]);
      s0[k] = Sin(w[k]);
      r0[k] = Exp(-6.91f / (T * SR));
      gl[k] = l;
      gr[k] = r;
      rat[k] = ra;
      gd[k] = (m[k] == 0 ? 1.f : .25f) / (ra * ra + .2f);
    }
    while (N & 3) {
      const int k = N++;
      w[k] = 0;
      c0[k] = 1;
      s0[k] = 0;
      r0[k] = 0;
      gl[k] = gr[k] = 0;
      rat[k] = 1;
      m[k] = 0;
      hf[k] = 0;
      gd[k] = 0;
    }
    for (int k = N; k < MM; ++k) x[k] = y[k] = 0;
  }
  static void shapeOf(const Tab& t, float* phi, float r, float a, int N) {
    const int n = t.N < N ? t.N : N;
    if (t.s.kind < .5f) {
      for (int k = 0; k < n; ++k) phi[k] = bes(t.m[k], t.z[k] * r) * (t.m[k] ? Cos(t.m[k] * a + t.th[k]) * 1.35f : 1.f) * 1.4f;
    } else if (t.s.kind > 1.5f)
      for (int k = 0; k < n; ++k) phi[k] = 1 + .7f * Sin(t.z[k] * (r - .5f) + .25f * Sin(a + t.th[k]));
    else
      for (int k = 0; k < n; ++k) phi[k] = Cos(t.z[k] * (r + .15f) + t.th[k]) * .7f;
    for (int k = n; k < N; ++k) phi[k] = 0;
  }
  void shape(float* phi, float r, float a) {
    if (!ta) return;
    shapeOf(*ta, phi, r, a, N);
    if (tb && mxAB > 0) {
      alignas(16) float u[MM];
      shapeOf(*tb, u, r, a, N);
      for (int k = 0; k < N; ++k) {
        if (k >= ta->N) phi[k] = u[k];
        else if (k < tb->N) phi[k] += (u[k] - phi[k]) * mxAB;
      }
    }
  }
  // a stroke backwards. the state the partials would have after so many seconds is worked out at once, then time runs the other way until the hand meets the skin
  struct Rev {
    bool on = false;
    int left = 0, n = 0;
    int from[MM / 4];
    alignas(16) float x[MM], y[MM], c[MM], s[MM];
  } rv;
  void hitBack(float r, float a, float amp, int len, int D, float rise = .13f) {
    if (len < 3) len = 3;
    alignas(16) float phi[MM];
    shape(phi, r, a);
    rv.on = true;
    rv.left = rv.n = D;
    const float A = amp / len;
    for (int k = 0; k < N; ++k) {
      double re = 0, im = 0;
      const float w1 = w[k];
      const int st = len > 96 ? len / 48 : 1;
      for (int n = 0; n < len; n += st) {
        const float p = (n + .5f) / len, sh = p < rise ? p / rise : 1 - (p - rise) / (1 - rise), f = A * (3 - 2 * sh) * sh * sh * 2.f * st;
        re += f * Cos(w1 * (len - n));
        im += f * Sin(w1 * (len - n));
      }
      const float lr = r0[k] > 0 ? Log(r0[k]) : -1.f;
      if (!(k & 3)) {
        float T = 0;
        for (int j = 0; j < 4; ++j) T = mx(T, r0[k + j] > 0 ? -30.f / Log(r0[k + j]) : 0);
        rv.from[k >> 2] = T < D ? (int)T : D;
      }
      const int D1 = rv.from[k >> 2];
      const float g = lr * D1 < -60 ? 0.f : Exp(lr * D1) * phi[k] * (s.casc > 0 ? 1 + mn(9.f, s.casc) * cl((hf[k] / fRef - 3) / 8, 0, 1) : 1.f),
                  ang = w1 * D1, co = Cos(ang), si = Sin(ang);
      rv.x[k] = (float)(re * co - im * si) * g;
      rv.y[k] = (float)(re * si + im * co) * g;
      const float q = Exp(mn(-lr, 60.f / D1));
      rv.c[k] = c0[k] * q;
      rv.s[k] = -s0[k] * q;
    }
    if (s.casc > 1 && s.casc < 5)
      for (int k = 0; k < N; ++k) {
        rv.x[k] *= .3f;
        rv.y[k] *= .3f;
      }
    live = true;
  }
  void runBack(f4* L, f4* R, f4* hd) {
    const int n1 = rv.left < B ? rv.left : B;
    for (int k = 0; k < N; k += 4) {
      if (rv.left > rv.from[k >> 2]) continue;
      f4 X = *(f4*)(rv.x + k), Y = *(f4*)(rv.y + k);
      const f4 C = *(f4*)(rv.c + k), S = *(f4*)(rv.s + k), GL = *(f4*)(gl + k), GR = *(f4*)(gr + k), GD = *(f4*)(gd + k);
      for (int n = 0; n < n1; ++n) {
        const f4 t = X * C - Y * S;
        Y = X * S + Y * C;
        X = t;
        const f4 e = v4(rv.left - n < 48 ? (rv.left - n) / 48.f : 1.f);
        L[n] = L[n] + Y * GL * e;
        R[n] = R[n] + Y * GR * e;
        if (k < 24) hd[n] = hd[n] + Y * GD * e;
      }
      *(f4*)(rv.x + k) = X;
      *(f4*)(rv.y + k) = Y;
    }
    rv.left -= n1;
    if (rv.left <= 0) rv.on = false;
  }
  void hit(int at, float r, float a, float amp, int len, float nz, float rise = .13f) {
    Contact& q = c[cn];
    q.rise = rise;
    q.rub = 0;
    cn = (cn + 1) % CN;
    q.on = true;
    q.t = -at;
    q.len = len < 3 ? 3 : len;
    q.tail = q.len;
    q.amp = amp / q.len;
    q.nz = nz;
    shape(q.phi, r, a);
    live = true;
    if (par.amt3 != 0) {
      const float poly = neg(par.amt3), bark = pos(par.amt3), c = q.len / SR * 1.2f;
      float best = 1e-9f, e0 = 1e-12f, e1 = 1e-12f;
      for (int k = 0; k < N; ++k) {
        const float u = hf[k] * c, v = q.phi[k] * (gl[k] + gr[k]) / (1 + u * u);
        best = mx(best, Abs(v));
        e0 += v * v;
      }
      for (int k = 0; k < N; ++k) {
        const float u = hf[k] * c, w = (gl[k] + gr[k]) / (1 + u * u), rel = mx(1e-4f, Abs(q.phi[k] * w) / best);
        if (poly > 0) q.phi[k] *= Pow(rel, 2.2f * poly * poly + .5f * poly);
        else q.phi[k] *= mn(6.f, Pow(rel, -.42f * bark)) * mx(.05f, 1 + .55f * bark * rg.g());
        e1 += q.phi[k] * w * q.phi[k] * w;
      }
      const float fx = Sqrt(e0 / e1);
      for (int k = 0; k < N; ++k) q.phi[k] *= fx;
    }
  }
  // rubbed: every slip is a small blow of so many samples, so many of them in a second, for a while
  void drag(int at, float r, float a, float amp, int slip, float hz, int len, float nz) {
    hit(at, r, a, amp, slip < 3 ? 3 : slip, nz);
    Contact& q = c[(cn + CN - 1) % CN];
    q.tail = q.len;
    q.len = len;
    q.rub = hz;
    q.ph = 0;
    q.per = 1;
    q.vary = 1;
  }
  float grab = 1;
  int grabN = 0;
  float fSyn = 100;
  void note(const Contact& q, float ct) {
    float best = -1;
    for (int k = 0; k < N && k < 72; ++k) {
      const float u = hf[k] * ct * 1.2f, v = Abs(q.phi[k]) * (gl[k] + gr[k]) / (1 + u * u);
      if (v > best) {
        best = v;
        fSyn = hf[k];
      }
    }
  }
  void touch(float k) {
    grabN = (int)(3 / cx->slow + .5f);
    if (grabN < 1) grabN = 1;
    grab = Pow(1 - k, 1.f / (B * grabN));
  } // what the hand or the stick stops when it lands
  // ext: sound of the other drums; head: how the skin itself moves
  void run(f4* L, f4* R, float* head, const float* ext, float extG, Rng& nz) {
    alignas(16) float F[CN][B];
    int act[CN], na = 0;
    for (int i = 0; i < CN; ++i)
      if (c[i].on) {
        Contact& q = c[i];
        bool any = false;
        for (int n = 0; n < B; ++n, ++q.t) {
          float f = 0;
          if (q.rub > 0) {
            if (q.t >= 0 && q.t < q.len) {
              const float u = (float)q.t / q.len, en = mn(1.f, u * 9) * mn(1.f, (1 - u) * 3.5f), p = (q.ph + .5f) / q.tail;
              if (p < 1) {
                const float sh = p < .2f ? p * 5 : 1 - (p - .2f) * 1.25f;
                f = q.amp * en * q.vary * (3 - 2 * sh) * sh * sh * 2.f * (1 + q.nz * nz.b() * 2 * cx->wide);
              }
              q.ph += 1;
              if (q.ph >= q.per * SR / (q.rub * glide * pt)) {
                q.ph = 0;
                q.per = 1 + .07f * nz.g();
                q.vary = 1 + .22f * nz.g();
              }
              any = true;
            }
          } else if (q.t >= 0 && q.t < q.len) {
            const float p = (q.t + .5f) / q.len, sh = p < q.rise ? p / q.rise : 1 - (p - q.rise) / (1 - q.rise);
            f = q.amp * (3 - 2 * sh) * sh * sh * 2.f;
            if (q.nz > 0) f += f * q.nz * nz.b() * 2 * cx->wide;
            any = true;
          }
          F[i][n] = f;
        }
        if (any) act[na++] = i;
        if (q.t >= q.len) q.on = false;
      }
    // pitch: a hard stroke stretches the skin; a hand can press it
    if (glN > 0) {
      --glN;
      const float p = 1 - (float)glN / glT;
      glide = glA + (glB - glA) * p * p * (3 - 2 * p);
    }
    const float tb = 1 + cl(s.bend * low, -.35f, .35f);
    bend += (tb - bend) * .35f;
    const float D = bend * glide * pt - 1;
    if (hold > 0) {
      if (--hold == 0) damp = 0;
    }
    const f4 dv = v4(D), one = v4(1), half = v4(.5f), six = v4(1.f / 6), q24 = v4(1.f / 24), q120 = v4(1.f / 120);
    f4 e4 = v4(0), l4 = v4(0);
    const bool sym = extG > 0;
    const float dk = 1 - (1 - mn(.02f, damp + par.damp * par.damp * .004f) * cx->slow) * (grabN > 0 ? grab : 1.f);
    if (grabN > 0) --grabN;
    f4 hd[B];
    for (int n = 0; n < B; ++n) hd[n] = v4(0);
    float cascIn = casc * (s.casc > 0 ? Sqrt(cx->slow) : 0.f);
    const bool pour = cascIn > 1e-7f;
    for (int k = 0; k < N; k += 4) {
      if (na == 0 && ge[k >> 2] < 1e-12f && !(sym && k < 16) && !(pour && hf[k + 3] > 3 * fRef)) {
        if (ge[k >> 2] > 0) {
          ge[k >> 2] = 0;
          *(f4*)(x + k) = v4(0);
          *(f4*)(y + k) = v4(0);
        }
        continue;
      } // rung out
      f4 X = *(f4*)(x + k), Y = *(f4*)(y + k);
      // turned a little further than usual when the pitch is bent. a quarter of the angle, brought back to length one and doubled twice:
      // a hair too long and high partials that ring for seconds would grow instead of fading
      const f4 c4 = *(f4*)(c0 + k), s4 = *(f4*)(s0 + k), d = *(f4*)(w + k) * dv * v4(.25f), d2 = d * d;
      f4 cd = one - d2 * half + d2 * d2 * q24, sd = d - d * d2 * six + d * d2 * d2 * q120;
      {
        const f4 len = (v4(3) - cd * cd - sd * sd) * half, c1 = cd * len, s1 = sd * len, c2 = c1 * c1 - s1 * s1, s2 = c1 * s1 * v4(2);
        cd = c2 * c2 - s2 * s2;
        sd = c2 * s2 * v4(2);
      }
      f4 rr = *(f4*)(r0 + k);
      // bent out of what can be heard, a partial has to go, or it would come back from above
      if (D > .2f)
        for (int j = 0; j < 4; ++j)
          if (w[k + j] * (1 + D) > 2.9f) rr[j] *= .97f;
      if (dk > 0) rr = rr * v4(1 - dk);
      const f4 C = (c4 * cd - s4 * sd) * rr, S = (s4 * cd + c4 * sd) * rr, GL = *(f4*)(gl + k), GR = *(f4*)(gr + k), GD = *(f4*)(gd + k);
      const bool hp = k < 24;
      if (pour && hf[k] > 3 * fRef) {
        f4 j = {rg.b(), rg.b(), rg.b(), rg.b()};
        const float hk = hf[k] / (s.fmax * .36f), q = cl((hf[k] / fRef - 3) / 8, 0, 1) / (1 + hk * hk);
        X = X + j * v4(cascIn * q);
      }
      if (na == 0 && !(sym && k < 16)) {
        if (hp)
          for (int n = 0; n < B; ++n) {
            const f4 t = X * C - Y * S;
            Y = X * S + Y * C;
            X = t;
            L[n] = L[n] + Y * GL;
            R[n] = R[n] + Y * GR;
            hd[n] = hd[n] + Y * GD;
          }
        else
          for (int n = 0; n < B; ++n) {
            const f4 t = X * C - Y * S;
            Y = X * S + Y * C;
            X = t;
            L[n] = L[n] + Y * GL;
            R[n] = R[n] + Y * GR;
          }
      } else
        for (int n = 0; n < B; ++n) {
          f4 f = v4(0);
          for (int a = 0; a < na; ++a) f = f + v4(F[act[a]][n]) * *(f4*)(c[act[a]].phi + k);
          if (sym && k < 16) f = f + v4(ext[n] * extG) * GD;
          const f4 t = X * C - Y * S + f;
          Y = X * S + Y * C;
          X = t;
          L[n] = L[n] + Y * GL;
          R[n] = R[n] + Y * GR;
          if (hp) hd[n] = hd[n] + Y * GD;
        }
      *(f4*)(x + k) = X;
      *(f4*)(y + k) = Y;
      const f4 e = X * X + Y * Y;
      ge[k >> 2] = hsum(e);
      e4 = e4 + e;
      if (hp) {
        const f4 q = *(f4*)(rat + k);
        l4 = l4 + e / (q * q);
      }
    }
    if (rv.on) runBack(L, R, hd);
    en = hsum(e4);
    low = hsum(l4);
    for (int n = 0; n < B; ++n) head[n] = hsum(hd[n]);
    if (s.casc > 0) {
      const float g = s.casc * .020f * low * Sqrt(low + 1e-12f) / (.012f + low);
      casc += (g - casc) * .03f * cx->slow;
      const float loss = mn(.003f, s.casc * low * .005f) * cx->slow;
      for (int k = 0; k < 24 && k < N; ++k) {
        x[k] *= 1 - loss;
        y[k] *= 1 - loss;
      }
    }
    if (!(en < 1e8f)) {
      for (int k = 0; k < MM; ++k) x[k] = y[k] = 0;
      en = low = casc = 0;
      bend = 1;
    }
    live = na > 0 || en > 1e-10f || rv.on;
    for (auto& q : c)
      if (q.on) live = true;
  }
};
