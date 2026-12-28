// What moves things, the effects and the hall.
#pragma once
#include "Drum.h"

struct Mod {
  int kind = 0;
  float v[8] = {0, 1, 0, 0, 0, 0, 0, 0}, pt[16] = {};
  float val[SEATS + 1] = {}, to[SEATS + 1] = {};
  Rng rg;
};
struct Link {
  int m = 0, s = 0, p = 0;
  float a = 0;
};

// ---- effects, one set for every seat ----
static float hb4[4];
struct Half {
  float z[16] = {};
  int w = 0;
  inline float tap(float x, float& mid) {
    z[w] = x;
    float o = 0;
    for (int k = 0; k < 4; ++k) o += hb4[k] * (z[(w - 3 + k) & 15] + z[(w - 4 - k) & 15]);
    mid = z[(w - 4) & 15];
    w = (w + 1) & 15;
    return o;
  }
}; // half a sample between two samples
struct Fx {
  Cx* cx = nullptr;
  static constexpr int Z = 65536;
  float dr = 0, cr = 0, bl = 0, br = 0, dc[2] = {}, dl[2] = {};
  Half up[2], dn[2];
  float held[2] = {}, was[2] = {}, sm[2] = {}, al[2] = {}, cyc = 1;
  float buf[2][Z];
  int w = 0;
  bool on = false;
  int wait = 0, len = 0, at = 0, cnt = 0, from = 0;
  float shr = 1, live = 1, g = 1;
  bool rev = false;
  Rng rg;
  void stroke(float amt, float v) {
    if (amt < .01f || on || rg.u() > .12f + .88f * amt) return;
    const float u = rg.u();
    len = (int)((.016f + .105f * u * u) * SR);
    wait = len;
    cnt = 2 + (int)(rg.u() * (2 + 7 * amt));
    shr = rg.u() < .35f ? .80f + .12f * rg.u() : 1;
    rev = rg.u() < .18f;
    from = w;
    at = 0;
    g = 1;
    on = true;
  }
  static inline float sat(float x) {
    const float a = mn(4.f, Abs(x)), t = a * (27 + a * a) / (27 + 9 * a * a);
    return x < 0 ? -mn(1.f, t) : mn(1.f, t);
  }
  bool busy() const { return dr > .001f || cr > .001f || on || live < .999f; }
  bool run(float* L, float* R, const P& p) {
    const bool need = p.drive > .003f || p.crush > .003f || p.skip > .003f || dr > .001f || cr > .001f || on || live < .999f;
    if (!need) return false;
    float* io[2] = {L, R};
    if (p.drive > .003f || dr > .001f) {
      static const float TB[6] = {1.f, .85f, .72f, .60f, .55f, .57f};
      const float ix = p.drive * 5;
      const int i0 = ix >= 5 ? 4 : (int)ix;
      const float fix = TB[i0] + (TB[i0 + 1] - TB[i0]) * (ix - i0);
      const float d0 = dr, st = (p.drive - dr) / B;
      dr = p.drive;
      const float bias = .28f, sb = sat(bias), lp = 1 - .55f * p.drive;
      for (int c = 0; c < 2; ++c)
        for (int n = 0; n < B; ++n) {
          const float a = d0 + st * n, gn = 1 + 34 * a * a * a + 5 * a, mk = 1 / (1 + 3.1f * a / (.22f + a) * (.5f + .9f * a)), wet = mn(1.f, a * 9);
          float mid;
          const float x = io[c][n], h = up[c].tap(x, mid);
          const float y0 = sat(mid * gn + bias) - sb, y1 = sat(h * gn + bias) - sb;
          float m2;
          const float o1 = dn[c].tap(y1, m2);
          (void)m2;
          float y = .5f * (dn2(c, y0) + o1) * mk * 1.35f * fix;
          dc[c] += .0008f * (y - dc[c]);
          y -= dc[c];
          dl[c] += lp * (y - dl[c]);
          io[c][n] = x + (dl[c] - x) * wet;
        }
    }
    if (p.crush > .003f || cr > .001f) {
      const float c0 = cr, st = (p.crush - cr) / B;
      cr = p.crush;
      const float rate = 26000 * Ex2(-4.2f * Pow(mx(.003f, p.crush), .8f)), step = mn(1.f, rate / SR), lv = Ex2(11 - 8.6f * p.crush),
                  al1 = 1 - Exp(-TAU * mn(.45f * SR, rate * .55f) / SR), sm1 = 1 - Exp(-TAU * mn(.45f * SR, rate * 1.6f) / SR);
      for (int n = 0; n < B; ++n) {
        const float wet = mn(1.f, (c0 + st * n) * 10);
        cyc += step;
        const bool tick = cyc >= 1;
        if (tick) cyc -= 1;
        for (int c = 0; c < 2; ++c) {
          const float x = io[c][n];
          al[c] += al1 * (x - al[c]);
          if (tick) {
            const float v = cl(al[c], -1.4f, 1.4f), u = Sqrt(Abs(v));
            const float q = (float)(int)(u * lv + .5f) / lv;
            held[c] = (v < 0 ? -q * q : q * q);
          }
          sm[c] += sm1 * (held[c] - sm[c]);
          io[c][n] = x + (sm[c] * (1 - .16f * p.crush) - x) * wet;
        }
      }
    }
    if (p.skip > .003f || on || live < .999f) {
      const int fd = (int)(.0022f * SR);
      for (int n = 0; n < B; ++n) {
        buf[0][w & (Z - 1)] = L[n];
        buf[1][w & (Z - 1)] = R[n];
        float y0 = 0, y1 = 0;
        bool cut = false;
        if (on) {
          if (wait > 0) --wait;
          else {
            cut = true;
            const int i = rev && (cnt & 1) ? len - 1 - at : at;
            const float e = mn(1.f, mn((float)at, (float)(len - at)) / fd) * g;
            y0 = buf[0][(from + i) & (Z - 1)] * e;
            y1 = buf[1][(from + i) & (Z - 1)] * e;
            if (++at >= len) {
              at = 0;
              g *= .93f;
              len = (int)(len * shr);
              if (len < 3 * fd) len = 3 * fd;
              if (--cnt <= 0) on = false;
            }
          }
        }
        live += ((cut ? 0.f : 1.f) - live) * .02f;
        L[n] = L[n] * live + y0;
        R[n] = R[n] * live + y1;
        ++w;
      }
    }
    return true;
  }
  float d2z[2][8] = {};
  int d2w[2] = {};
  inline float dn2(int c, float x) {
    d2z[c][d2w[c] & 7] = x;
    const float o = d2z[c][(d2w[c] - 3) & 7];
    ++d2w[c];
    return o;
  }
};
struct Tank {
  Cx* cx = nullptr;
  static constexpr int S = 80, MK = 32, HF = 48, CAP = 8192;
  f4 ap[S * MK], hf[HF], lA[CAP], lB[CAP], fb, fbH, lp, lpH;
  float len[4], ph = 0, a1 = 0, a2 = 0, hp = 0, in1 = 0, e = 0;
  int K = 10, pos = 0, w = 0;
  Rng rg; // three springs: a chirp that bounces, from ciperki
  void prepare() {
    K = (int)(9.5f * SR / 44100 + .5f);
    if (K > MK) K = MK;
    static const float det[4] = {1, 1.071f, .932f, 1};
    float a[4], b[4];
    for (int i = 0; i < 4; ++i) {
      const float sec = .0555f * det[i];
      len[i] = sec * SR;
      a[i] = i < 3 ? Pow(10.f, -3 * sec / 2.1f) : 0;
      b[i] = i < 3 ? Pow(10.f, -3 * sec * .5f / 1.26f) : 0;
    }
    fb = f4{a[0], a[1], a[2], a[3]};
    fbH = f4{b[0], b[1], b[2], b[3]};
    a1 = 1 - Exp(-TAU * 3000 / SR);
    a2 = 1 - Exp(-TAU * 6000 / SR);
  }
  void run(float x, float& l, float& r) {
    hp += (x - hp) * (TAU * 90 / SR);
    x -= hp;
    in1 += (x - in1) * a2;
    x = in1 * 2.2f / Sqrt(1 + in1 * in1 * 3);
    ph += .37f / SR;
    if (ph >= 1) ph -= 1;
    const float md = Drum::fsin(ph) * .0004f * SR + rg.b() * .3f;
    f4 ta, tb;
    const int m = CAP - 1;
    for (int i = 0; i < 4; ++i) {
      const float d = len[i] + md;
      const int q = (int)d;
      const float f = d - q;
      ta[i] = lA[(w - q) & m][i] * (1 - f) + lA[(w - q - 1) & m][i] * f;
      const float d2 = len[i] * .43f;
      const int q2 = (int)d2;
      const float f2 = d2 - q2;
      tb[i] = lB[(w - q2) & m][i] * (1 - f2) + lB[(w - q2 - 1) & m][i] * f2;
    }
    const f4 A = v4(.62f), X = v4(x);
    f4 u = X + fb * ta;
    f4* t = ap + pos;
    for (int k = 0; k < S; ++k, t += MK) {
      const f4 o = *t, nw = u - A * o;
      u = A * nw + o;
      *t = nw;
    }
    lp = lp + (u - lp) * v4(a1);
    lA[(w + 1) & m] = lp;
    const f4 AH = v4(-.62f);
    f4 h = X * v4(.3f) + fbH * tb;
    for (int k = 0; k < HF; ++k) {
      const f4 y = AH * h + hf[k];
      hf[k] = h - AH * y;
      h = y;
    }
    lpH = lpH + (h - lpH) * v4(a2);
    lB[(w + 1) & m] = lpH;
    w = (w + 1) & m;
    pos = pos + 1 >= K ? 0 : pos + 1;
    const f4 o = lp + lpH * v4(.26f);
    l = (o[0] * .95f + o[1] * .42f + o[2] * .05f) * .62f;
    r = (o[0] * .05f + o[1] * .55f + o[2] * .95f) * .62f;
    e = mx(Abs(l) + Abs(r), e * .9999f);
  }
};

// ---- hall ----
struct Hall {
  Cx* cx = nullptr;
  static constexpr int N = 16, Z = 8192;
  float buf[N][Z];
  int w = 0, len[N];
  float lp[N], hp[N], g[N], a1 = .5f, ap[2][4][1024];
  int aw = 0;
  float hpx[2], hpy[2];
  float lfo = 0;
  float pre[2][8192];
  int pw = 0;
  void set(float T, float tone) {
    static const int L0[N] = {1433, 1601, 1867, 2053, 2251, 2399, 2617, 2903, 3089, 3323, 3539, 3821, 4027, 4243, 4481, 4663};
    const float k = SR / 48000 * (.62f + .38f * cl(T / 4, 0, 1));
    for (int i = 0; i < N; ++i) {
      len[i] = (int)(L0[i] * k);
      if (len[i] > Z - 40) len[i] = Z - 40;
      g[i] = Pow(10.f, -3.f * len[i] / (T * SR));
    }
    a1 = .72f - .5f * tone;
  }
  void run(const float* inL, const float* inR, float* L, float* R) {
    static const int A[2][4] = {{211, 337, 523, 787}, {229, 317, 547, 761}};
    const int pd = (int)cl(par.pre * SR, 1, 8000);
    lfo += B / SR;
    const float m1 = 6 * Sin(lfo * 2.1f), m2 = 6 * Sin(lfo * 1.37f + 1);
    for (int n = 0; n < B; ++n) {
      pre[0][pw & 8191] = inL[n];
      pre[1][pw & 8191] = inR[n];
      float in[2] = {pre[0][(pw - pd) & 8191], pre[1][(pw - pd) & 8191]};
      ++pw;
      for (int c = 0; c < 2; ++c) {
        const float y = in[c] - hpx[c] + .9925f * hpy[c];
        hpx[c] = in[c];
        hpy[c] = y;
        float v = y;
        for (int a = 0; a < 4; ++a) {
          const float d = ap[c][a][(aw - A[c][a]) & 1023], u = v - .62f * d;
          ap[c][a][aw & 1023] = u;
          v = d + .62f * u;
        }
        in[c] = v;
      }
      ++aw;
      float s[N], sum = 0;
      for (int i = 0; i < N; ++i) {
        float o;
        if (i < 4) {
          const float p = len[i] + (i & 1 ? m1 : m2) * (i < 2 ? 1 : -1);
          const int k = (int)p;
          const float f = p - k;
          o = buf[i][(w - k) & (Z - 1)] * (1 - f) + buf[i][(w - k - 1) & (Z - 1)] * f;
        } else o = buf[i][(w - len[i]) & (Z - 1)];
        lp[i] += (o - lp[i]) * (1 - a1);
        s[i] = lp[i] * g[i];
        sum += s[i];
      }
      sum *= 2.f / N;
      float l = 0, r = 0;
      for (int i = 0; i < N; ++i) {
        buf[i][w & (Z - 1)] = s[i] - sum + (i & 1 ? in[1] : in[0]) * .35f + 1e-18f;
        if (i & 1) r += (i & 2) ? s[i] : -s[i];
        else l += (i & 2) ? -s[i] : s[i];
      }
      ++w;
      L[n] = l;
      R[n] = r;
    }
  }
};
