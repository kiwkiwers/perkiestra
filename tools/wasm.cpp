// The engine for the browser: the page uses it to try things out in silence (teach, ideas) and, without the plugin around it, to play.
extern "C" { void* memset (void* d, int c, unsigned long n) { unsigned char* p = (unsigned char*) d; for (unsigned long i = 0; i < n; ++i) p[i] = (unsigned char) c; return d; }
void* memcpy (void* d, const void* s, unsigned long n) { unsigned char* p = (unsigned char*) d; const unsigned char* q = (const unsigned char*) s; for (unsigned long i = 0; i < n; ++i) p[i] = q[i]; return d; } void __wasm_call_ctors(); }
#include "../engine/Machine.h"
#define EXP(n) __attribute__ ((export_name (#n)))
static Machine M;
static Engine& E = M.e;
static float rooms[PARTS][2][48000], oL[1024], oR[1024];
static int turnOf[PARTS];
static float scratch[QALL + NP];
extern "C" {
EXP (init) void w_init (float sr) { __wasm_call_ctors(); E.init (sr); }
EXP (inbox) float* w_inbox() { return (float*) &E.inbox; }
EXP (inbox2) float* w_inbox2() { return (float*) &E.inboxB; }
EXP (taught) float* w_taught (int slot) { return E.tau (slot); }
EXP (outL) float* w_outL() { return E.oL; }
EXP (outR) float* w_outR() { return E.oR; }
EXP (events) float* w_events() { return E.outEv; }
EXP (nevents) int w_nevents() { return E.nev(); }
EXP (modes) float* w_modes (int p, int b) { return E.md (p, b); }
EXP (gains) float* w_gains (int p, int b) { return E.gns (p, b); }
EXP (nmodes) int w_nmodes (int p, int b) { return E.nmd (p, b); }
EXP (clear) void w_clear() { E.clear(); }
EXP (seatDrum) void w_seatDrum (int s, int n, float x, float d, float g, int seed) { E.seatDrum (s, n, x, d, g, seed); }
EXP (seatTwo) void w_seatTwo (int s, int n, float x, float d, float g, int seed, int two, int a, int b) { E.seatTwo (s, n, x, d, g, seed, two, a, b); }
EXP (place) void w_place (int s, float x, float d, float g) { E.place (s, x, d, g); }
EXP (gain) void w_gain (int s, float g) { E.setGain (s, g); }
EXP (param) void w_param (int i, float v) { E.param (i, v); }
EXP (own) void w_own (int s, int i, float v, int on) { E.own (s, i, v, on); }
EXP (getp) float w_getp (int s, int i) { return E.getp (s, i); }
EXP (expr) void w_expr (int s, int p, int w, float v) { E.setExpr (s, p, w, v); }
EXP (hands) void w_hands (float p, float w) { E.hands (p, w); }
EXP (mod) void w_mod (int i, int k) { E.setMod (i, k); }
EXP (modv) void w_modv (int i, int j, float v) { E.modv (i, j, v); }
EXP (modval) float w_modval (int i, int s) { return E.modval (i, s); }
EXP (nlinked) int w_nlinked() { return M.links(); }
EXP (linked) float w_linked (int k) { return M.linked (k & 63); }
EXP (link) void w_link (int k, int m, int s, int p, float a) { E.link (k, m, s, p, a); }
EXP (nlinks) void w_nlinks (int n) { E.setLinks (n); }
EXP (clock) void w_clock (double b, float bpm) { E.clock (b, bpm); }
EXP (step) void w_step (float s) { E.setStep (s); }
EXP (hitAt) int w_hitAt (int s, int st, float v, float t) { return E.hitAt (s, st, v, t); }
EXP (hit) void w_hit (int s, int st, float v, double at, int ahead, int orn) { E.hit (s, st, v, at, ahead, orn); }
EXP (rollOn) void w_rollOn (int s, int st, float v) { E.rollOn (s, st, v); }
EXP (rollPress) void w_rollPress (int s, int st, float v) { E.rollPress (s, st, v); }
EXP (rollOff) void w_rollOff (int s, int st) { E.rollOff (s, st); }
EXP (damp) void w_damp (int s) { E.dampS (s); }
EXP (stop) void w_stop() { E.stop(); }
EXP (at_place) void w_at_place (int i) { E.setPlace (i, true); }
EXP (time) double w_time() { return E.tm(); }
EXP (level) float w_level (int s) { return E.lvl (s); }
EXP (alive) int w_alive() { return E.alive(); }
EXP (turnAt) float w_turnAt() { return Atan2 (E.lis.s, E.lis.c) * 57.29578f; }
EXP (at) float w_at (int s, int k) { const Vec& v = s < 0 ? E.lis.at : E.seat[s & 7].at; return k == 0 ? v.x : k == 1 ? v.y : v.z; }
EXP (process) void w_process (int n) { E.process (n); }
// the whole instrument
EXP (wake) void w_wake (float sr) { __wasm_call_ctors(); M.init (sr); }
EXP (set) void w_set (int i, float v) { M.set (i, v); }
EXP (room) float* w_room (int part) { turnOf[part] ^= 1; return rooms[part][turnOf[part]]; }
EXP (piece) void w_piece (int part, int len) { M.piece (part, len ? rooms[part][turnOf[part]] : nullptr, len); }
EXP (play) void w_play (int on) { M.play (on); }
EXP (alone) void w_alone() { M.alone(); }
EXP (tempo) void w_tempo (double b) { M.tempo (b); }
EXP (hush) void w_hush() { M.hush(); }
EXP (still) void w_still (int part) { M.still (part); }
EXP (strike) void w_strike (int s, int k, float v, int orn, float tone) { M.hit (s, k, v, orn, tone); }
EXP (midi) void w_midi (int s, int a, int b) { M.midi (s, a, b, 0); }
EXP (way) void w_way (int w) { M.way = w; }
EXP (ahead) void w_ahead (float s) { M.ahead = s; }
EXP (render) void w_render (int n, int songRuns, double song, double bpm) { M.process (oL, oR, nullptr, n, songRuns, song, bpm); }
EXP (outl) float* w_outl() { return oL; }
EXP (outr) float* w_outr() { return oR; }
EXP (beat) double w_beat() { return M.beat(); }
EXP (playing) int w_playing() { return M.state; }
EXP (pattern) int w_pattern() { return M.pattern(); }
EXP (peak) float w_peak() { const float p = M.peak; M.peak = 0; return p; }
EXP (wheelAt) float w_wheelAt() { return M.wheel; }
EXP (held) int w_held (int n) { return M.held[n & 127]; }
EXP (played) float* w_played() { return M.played; }
EXP (nplayed) int w_nplayed() { const int n = M.nPlayed; M.nPlayed = 0; return n; }
EXP (scratch) float* w_scratch() { return scratch; }
EXP (numbers) void w_numbers() { Machine::numbers (scratch, scratch + QALL); }
EXP (shown) float w_shown (int i) { return M.shown[i]; }
}
