// The only file with the engine in it. It wants clang (on Windows clang-cl), because of the vector types.
#include "Synth.h"
#include <cstring>
#include <memory>
#include <new>
#include "Machine.h"

#if defined(__SSE2__) || defined(_M_X64)
#include <xmmintrin.h>
struct NoTinyNumbers {
  unsigned was = _mm_getcsr();
  NoTinyNumbers() { _mm_setcsr(was | 0x8040); }
  ~NoTinyNumbers() { _mm_setcsr(was); }
};
#else
struct NoTinyNumbers {};
#endif

namespace {
static_assert(QALL == pk::kSettings && PARTS == pk::kPieces && SEATS == pk::kSeats, "the outside has to know the same numbers");

class Real final : public pk::Synth {
public:
  Machine m;
  explicit Real(float sr) { m.init(sr); }
  void set(int i, float v) override { m.set(i, v); }
  void piece(int part, const float* d, int n) override { m.piece(part, d, n); }
  void midi(int s, int a, int b, int o) override { m.midi(s, a, b, o); }
  void hit(int s, int k, float v, int orn, float tone) override { m.hit(s, k, v, orn, tone); }
  void rollOn(int s, int k, float v) override { m.rollOn(s, k, v); }
  void press(int s, int k, float v) override { m.press(s, k, v); }
  void rollOff(int s, int k) override { m.rollOff(s, k); }
  void way(int w) override { m.way = w < 0 || w > 5 ? 0 : w; }
  void alone() override { m.alone(); }
  void hush() override { m.hush(); }
  void still(int part) override { m.still(part); }
  int latency() const override { return m.early(); }
  void process(float* l, float* r, float* const* each, int n, bool runs, double beat, double bpm) override {
    NoTinyNumbers guard;
    m.process(l, r, each, n, runs, beat, bpm);
  }
  void report(pk::Report& r) override {
    const int n = m.e.nev(), k = m.nPlayed;
    for (int i = 0; i < n && r.events < pk::Report::kEvents; ++i) memcpy(r.event + 6 * r.events++, m.e.outEv + 6 * i, 24);
    for (int i = 0; i < k && r.played < pk::Report::kPlayed; ++i) memcpy(r.hand + 4 * r.played++, m.played + 4 * i, 16);
    m.nPlayed = 0;
    for (int i = 0; i < 8; ++i) r.moves[i] = m.value(i);
    r.links = m.links();
    for (int i = 0; i < r.links; ++i) r.link[i] = m.linked(i);
    for (int i = 0; i < 9; ++i) {
      const Vec& v = i ? m.e.seat[i - 1].at : m.e.lis.at;
      r.at[i * 3] = v.x;
      r.at[i * 3 + 1] = v.y;
      r.at[i * 3 + 2] = v.z;
    }
    for (int i = 0; i < 8; ++i) r.seat[i] = m.e.lvl(i);
    r.turn = Atan2(m.e.lis.s, m.e.lis.c) * 57.29578f;
    r.beat = (float)m.beat();
    r.peak = r.peak > m.peak ? r.peak : m.peak;
    m.peak = 0;
    r.wheel = m.wheel;
    r.state = m.state;
    r.pattern = m.pattern();
    r.alive = m.e.alive();
    for (int i = 0; i < 128; ++i) r.held[i] = m.held[i];
  }
};
} // namespace

pk::Synth* pk::Synth::make(float sr) {
  // aligned for the vectors inside, whatever the program around it does
  void* p = ::operator new(sizeof(Real), std::align_val_t(64));
  return new (p) Real(sr);
}
void pk::Synth::free(Synth* s) {
  if (!s) return;
  auto* r = static_cast<Real*>(s);
  r->~Real();
  ::operator delete(static_cast<void*>(r), std::align_val_t(64));
}
