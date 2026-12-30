// The way into the engine for everybody else: plain numbers and pointers, no vector types, so that it can be built by one compiler and used by another.
#pragma once

namespace pk {

constexpr int kSettings = 160, kPieces = 16, kSeats = 8;

// what the window wants to know, taken from the audio thread after every block
struct Report {
  static constexpr int kEvents = 256, kPlayed = 64, kLinks = 64;
  int events = 0, played = 0, links = 0;
  float event[kEvents * 6] = {}, hand[kPlayed * 4] = {}; // seat, player, hand, stroke, how hard, when. and: seat, stroke, how hard, beat
  float moves[8] = {}, link[kLinks] = {}, at[27] = {}, seat[kSeats] = {}, turn = 0, // seat: how loud each drum is right now
      beat = -1, peak = 0, wheel = -1;
  int state = 0, alive = 0, pattern = 0; // pattern: which of the four is playing
  unsigned char held[128] = {};
};

class Synth {
public:
  static Synth* make(float sampleRate);
  static void free(Synth* s);
  virtual void set(int setting, float value) = 0;
  virtual void piece(int part, const float* data, int length) = 0; // the memory has to stay until the same piece is set again
  virtual void midi(int status, int a, int b, int offset) = 0;
  virtual void hit(int seat, int stroke, float force, int before, float tone) = 0;
  virtual void rollOn(int seat, int stroke, float force) = 0;
  virtual void press(int seat, int stroke, float force) = 0;
  virtual void rollOff(int seat, int stroke) = 0;
  virtual void way(int whatAKeyDoes) = 0;
  virtual void alone() = 0; // play now, without the song
  virtual void hush() = 0;
  virtual void still(int part) = 0; // forget everything that sounds, in kStill parts, because all of it at once takes too long
  static constexpr int kStill = 20;
  virtual int latency() const = 0;
  virtual void process(float* left, float* right, float* const* each, int frames, bool songRuns, double songBeat, double songBpm) = 0;
  virtual void report(Report& r) = 0; // adds events to what is there

protected:
  virtual ~Synth() = default;
};

} // namespace pk
