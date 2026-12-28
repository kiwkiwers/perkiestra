// Where everything is. A drum stands somewhere, the listener stands somewhere and looks somewhere, and walls stand around both.
//   on its way    every sound takes as long as it takes: 343 metres in a second, to each ear on its own path around the head. Whoever walks past bends the pitch a little
//   distance      quieter and duller, and more hall in proportion, because the hall stays as loud as it is
//   headphones    each ear hears it the way a measured head hears it from there: in front, behind, above, below
//   loudspeakers  two speakers can place things between them. Height and behind keep their colour, their floor and their ceiling, not more
//   walls         floor, ceiling and four walls answer as mirror images of the drum, and move when it moves
#pragma once
#include "Moves.h"

typedef float f4u __attribute__((vector_size(16), aligned(4)));
constexpr int kTapsMax = 160, kLine = 16384;
struct Vec {
  float x = 0, y = 0, z = 0;
};
static inline float Atan(float t) {
  const float a = Abs(t), b = a > 1 ? 1 / a : a, s = b * b,
              r = b * (.99997726f + s * (-.33262347f + s * (.19354346f + s * (-.11643287f + s * (.05265332f + s * -.01172120f))))),
              q = a > 1 ? PI / 2 - r : r;
  return t < 0 ? -q : q;
}
static inline float Atan2(float y, float x) {
  if (Abs(x) < 1e-9f) return y > 0 ? PI / 2 : y < 0 ? -PI / 2 : 0;
  const float a = Atan(y / x);
  return x > 0 ? a : y >= 0 ? a + PI : a - PI;
}

struct Heads {
  float h[kHeads][kHeadEl][kHeadAz][kTapsMax];
  int taps = kHeadTaps;
  float rate = 0;
  // the table was measured at 48 kHz; other rates get their own
  void make(float sr) {
    if (rate == sr) return;
    rate = sr;
    const float q = 48000 / sr;
    const bool same = Abs(q - 1) < 1e-4f;
    // three samples of room in front, or the beginning of every answer would be cut in half. at high rates the end is left out, nobody hears it
    const int keep = q < .9f ? 36 : kHeadTaps, lead = same ? 0 : 3;
    taps = same ? kHeadTaps : (int)((keep + lead) / q + .99f);
    taps = (taps + 3) & ~3;
    if (taps > kTapsMax) taps = kTapsMax;
    float w[kTapsMax][kHeadTaps];
    if (!same)
      for (int n = 0; n < taps; ++n)
        for (int k = 0; k < kHeadTaps; ++k) {
          const float x = n * q - lead - k, bw = q > 1 ? 1 / q : 1.f, a = Abs(x), out = k < keep - 8 ? 1.f : k >= keep ? 0.f : (keep - k) / 8.f;
          w[n][k] = a > 12 ? 0 : (a < 1e-5f ? bw : Sin(PI * bw * x) / (PI * x)) * (.5f + .5f * Cos(PI * a / 12)) * q * (keep < kHeadTaps ? out : 1.f);
        }
    for (int s = 0; s < kHeads; ++s)
      for (int e = 0; e < kHeadEl; ++e)
        for (int a = 0; a < kHeadAz; ++a)
          for (int n = 0; n < kTapsMax; ++n) {
            float v = 0;
            if (same) v = n < kHeadTaps ? kHead[s][e][a][n] : 0;
            else if (n < taps)
              for (int k = 0; k < kHeadTaps; ++k) v += w[n][k] * kHead[s][e][a][k];
            h[s][e][a][n] = v * kHeadScale;
          }
  }
  // az: from the front towards the left, el: up. both in radians
  void look(int set, float az, float el, float* o) const {
    float a = az / TAU * kHeadAz;
    a -= __builtin_floorf(a / kHeadAz) * kHeadAz;
    int a0 = (int)a;
    const float fa = a - a0;
    a0 %= kHeadAz;
    const int a1 = (a0 + 1) % kHeadAz;
    const float e = cl((el * 57.29578f + 75) / 15, 0, kHeadEl - 1.001f);
    const int e0 = (int)e;
    const float fe = e - e0;
    const float *p = h[set][e0][a0], *q = h[set][e0][a1], *r = h[set][e0 + 1][a0], *s = h[set][e0 + 1][a1];
    const float A = (1 - fa) * (1 - fe), C = fa * (1 - fe), D = (1 - fa) * fe, E = fa * fe;
    for (int k = 0; k < taps; ++k) o[k] = p[k] * A + q[k] * C + r[k] * D + s[k] * E;
  }
};

struct Lis {
  Vec at;
  float c = 1, s = 0;
  int set = 1;
  float ref = 4, law = .8f, sr = 48000, slow = 1;
}; // the listener: where, looking where (cosine and sine), with which head

// one sound on its way from one place to two ears
struct Ray {
  bool set = false, moved = false, done = false;
  float d0[2] = {}, d1[2] = {}, g0[2] = {}, g1[2] = {}, side0 = 0, side1 = 0, lp = 1, z[2] = {};
  Vec was;
  float laz = 9, lel = 9;
  int lset = -1;
  alignas(16) float h0[2][kTapsMax], h1[2][kTapsMax];
  float past[2][kTapsMax];
  void reset() {
    set = false;
    z[0] = z[1] = 0;
    for (auto& p : past)
      for (float& v : p) v = 0;
    lset = -1;
  }
  // where it has to go in the coming block. gain: everything but distance. L.law: one is as in nature, half is gentler
  void aim(const Heads& H, const Lis& L, const Vec& p, float gain, float wall) {
    const float dx = p.x - L.at.x, dy = p.y - L.at.y, dz = p.z - L.at.z, rx = dx * L.c - dy * L.s, ry = dx * L.s + dy * L.c,
                flat = Sqrt(rx * rx + ry * ry), r = mx(.12f, Sqrt(flat * flat + dz * dz)), az = Atan2(-rx, ry), el = Atan2(dz, mx(1e-4f, flat));
    float d[2], g[2];
    const float law = .47f * Pow(4 / mx(.45f, r), L.law);
    side1 = gain * law * .6f * mn(1.f, 1.5f / r);
    lp = wall > 0 ? wall : 1 / (1 + .006f * r);
    if (L.slow != 1) lp = 1 - Pow(1 - lp, L.slow);
    if (L.set > 0) {
      const float R = kHeadRadius[L.set];
      for (int e = 0; e < 2; ++e) { // to each ear: straight where it can, around the head where it can't
        const float sn = (e ? rx : -rx) / r, cs = cl(sn, -1, 1), th = PI / 2 - Atan2(cs, Sqrt(mx(1e-6f, 1 - cs * cs))), rr = mx(R * 1.05f, r),
                    lim = PI / 2 - Atan2(R / rr, Sqrt(1 - R * R / (rr * rr)));
        const float path = th <= lim ? Sqrt(rr * rr + R * R - 2 * rr * R * cs) : Sqrt(rr * rr - R * R) + R * (th - lim);
        d[e] = path;
        g[e] = gain * law * mn(2.2f, Pow(r / mx(.1f, path), .8f));
      }
    } else {
      float fa = az;
      if (fa > PI / 2) fa = PI - fa;
      else if (fa < -PI / 2) fa = -PI - fa;
      const float w = flat / r, pn = -Sin(fa) * w * .94f, spread = .9f + .1f * mx(-1.f, mn(1.f, 3 * Cos(az)));
      d[0] = r + .055f * pn;
      d[1] = r - .055f * pn;
      g[0] = gain * law * Sqrt(.5f * (1 - pn * spread)) * 1.414f;
      g[1] = gain * law * Sqrt(.5f * (1 + pn * spread)) * 1.414f;
    }
    for (int e = 0; e < 2; ++e) {
      d1[e] = cl((d[e] - L.ref) / 343 * L.sr + 3, 3, kLine - 200);
      g1[e] = g[e];
    }
    if (!set || L.set != lset || Abs(az - laz) > .0025f || Abs(el - lel) > .0025f) {
      const float a = L.set > 0 ? az : az, b = L.set > 0 ? -az : az;
      H.look(L.set, a, el, h1[0]);
      H.look(L.set, b, el, h1[1]);
      laz = az;
      lel = el;
      lset = L.set;
      moved = true;
    }
    if (!set) {
      set = true;
      for (int e = 0; e < 2; ++e) {
        d0[e] = d1[e];
        g0[e] = g1[e];
        for (int k = 0; k < kTapsMax; ++k) h0[e][k] = h1[e][k];
      }
      side0 = side1;
      moved = false;
    }
    done = true;
    for (int e = 0; e < 2; ++e) {
      const float w = d1[e] - d0[e], v = cl(w, -.3f * B, .3f * B);
      if (v != w) done = false;
      d1[e] = d0[e] + v;
    }
  }
  static inline float peek(const float* l, int w, float d) {
    const float p = d;
    const int i = (int)p;
    const float f = p - i, a = l[(w - i + 1) & (kLine - 1)], b = l[(w - i) & (kLine - 1)], c = l[(w - i - 1) & (kLine - 1)],
                e = l[(w - i - 2) & (kLine - 1)];
    const float c1 = .5f * (c - a), c2 = a - 2.5f * b + 2 * c - .5f * e, c3 = .5f * (e - a) + 1.5f * (b - c);
    return ((c3 * f + c2) * f + c1) * f + b;
  }
  static void fir(const float* x, const float* h, int T, f4* y) {
    for (int n = 0; n < B / 4; ++n) y[n] = v4(0);
    for (int k = 0; k < T; ++k) {
      const f4 c = v4(h[k]);
      for (int n = 0; n < B / 4; ++n) y[n] = y[n] + c * *(const f4u*)(x + n * 4 - k);
    }
  }
  // w: where the line was written last at the start of the block. side: the drum's own width, or nothing
  void run(const float* line, const float* sline, int w, int T, float* L, float* R) {
    for (int e = 0; e < 2; ++e) {
      alignas(16) float x[kTapsMax + B];
      float* X = x + kTapsMax;
      for (int k = 0; k < kTapsMax; ++k) x[k] = past[e][k];
      const float sd = (d1[e] - d0[e]) / B, sg = (g1[e] - g0[e]) / B;
      float d = d0[e], g = g0[e];
      if (lp < .999f) {
        for (int n = 0; n < B; ++n) {
          d += sd;
          g += sg;
          z[e] += lp * (peek(line, w + n, d) * g - z[e]);
          X[n] = z[e];
        }
      } else
        for (int n = 0; n < B; ++n) {
          d += sd;
          g += sg;
          X[n] = peek(line, w + n, d) * g;
        }
      f4 y[B / 4];
      fir(X, h1[e], T, y);
      float* o = e ? R : L;
      if (moved) {
        f4 q[B / 4];
        fir(X, h0[e], T, q);
        for (int n = 0; n < B; ++n) {
          const float u = (n + .5f) / B, t = u * u * (3 - 2 * u);
          o[n] += y[n >> 2][n & 3] * t + q[n >> 2][n & 3] * (1 - t);
        }
        for (int k = 0; k < T; ++k) h0[e][k] = h1[e][k];
      } else
        for (int n = 0; n < B; ++n) o[n] += y[n >> 2][n & 3];
      for (int k = 0; k < kTapsMax; ++k) past[e][k] = x[k + B];
      d0[e] = d1[e];
      g0[e] = g1[e];
    }
    if (sline) {
      const float d = .5f * (d1[0] + d1[1]), ss = (side1 - side0) / B;
      float s = side0;
      for (int n = 0; n < B; ++n) {
        s += ss;
        const float v = peek(sline, w + n, d) * s;
        L[n] += v;
        R[n] -= v;
      }
      side0 = side1;
    }
    moved = false;
  }
};

struct Room {
  float x0 = -11, x1 = 11, y0 = -8, y1 = 20, z0 = -1.6f, z1 = 8;
  void hold(const Vec& p) {
    x0 = mn(x0, p.x - 1.5f);
    x1 = mx(x1, p.x + 1.5f);
    y0 = mn(y0, p.y - 1.5f);
    y1 = mx(y1, p.y + 1.5f);
    z0 = mn(z0, p.z - .9f);
    z1 = mx(z1, p.z + 1.5f);
  }
  Room() = default;
  explicit Room(const PlaceS& p) {
    for (int i = 0; i < 6; ++i) (&x0)[i] = p.wall[i];
  }
  void ease(const Room& to, float k) {
    float* a = &x0;
    const float* b = &to.x0;
    for (int i = 0; i < 6; ++i) a[i] += (b[i] - a[i]) * k;
  }
  Vec mirror(const Vec& p, int i) const {
    switch (i) {
    case 0:
      return {2 * x0 - p.x, p.y, p.z};
    case 1:
      return {2 * x1 - p.x, p.y, p.z};
    case 2:
      return {p.x, 2 * y1 - p.y, p.z};
    case 3:
      return {p.x, 2 * y0 - p.y, p.z};
    case 4:
      return {p.x, p.y, 2 * z1 - p.z};
    default:
      return {p.x, p.y, 2 * z0 - p.z};
    }
  }
};
