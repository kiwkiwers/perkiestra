#include "Knobs.h"
#include "../engine/Synth.h"

Knob::Knob (int s, const juce::String& id, const juce::String& label1, Way w, float low, float high, float standard, Say sayIt, juce::StringArray list)
    : AudioProcessorParameterWithID (juce::ParameterID { id, 1 }, label1), setting (s), kind (w), lo (low), hi (high), say (sayIt), names (std::move (list)),
      standardValue (standard), value (standard)
{
}

float Knob::clean (float v) const noexcept
{
    if (! std::isfinite (v)) return standardValue;
    v = juce::jlimit (lo, hi, v);
    return isDiscrete() ? std::round (v) : v;
}
float Knob::toNorm (float v) const noexcept
{
    v = juce::jlimit (lo, hi, v);
    return juce::jlimit (0.0f, 1.0f, kind == stretched ? std::log (v / lo) / std::log (hi / lo) : (v - lo) / (hi - lo));
}
float Knob::toRaw (float n) const noexcept
{
    n = juce::jlimit (0.0f, 1.0f, n);
    return clean (kind == stretched ? lo * std::pow (hi / lo, n) : lo + (hi - lo) * n);
}
int Knob::getNumSteps() const { return kind == onOff ? 2 : kind == words ? names.size() : juce::AudioProcessor::getDefaultNumParameterSteps(); }

juce::String Knob::getText (float n, int most) const
{
    const auto v = toRaw (n);
    auto t = kind == onOff ? juce::String (v > 0.5f ? "on" : "off") : kind == words ? names[juce::roundToInt (v)] : say (v);
    return most > 0 ? t.substring (0, most) : t;
}
float Knob::getValueForText (const juce::String& t) const
{
    const auto x = t.trim().toLowerCase();
    if (kind == onOff) return x == "on" || x == "1" || x == "yes" ? 1.0f : 0.0f;
    if (kind == words) { const int i = names.indexOf (x); return toNorm ((float) (i >= 0 ? i : x.getIntValue())); }

    // read back what it says itself: look for the place on the way that reads the same, or else for the nearest number
    const auto number = [] (const juce::String& s) { return s.retainCharacters ("0123456789.").getFloatValue(); };
    const auto rest = [] (const juce::String& s) { return s.removeCharacters ("0123456789.+- ").toLowerCase(); };
    float best = getDefaultValue(), off = 1.0e9f;
    for (int i = 0; i <= 2000; ++i)
    {
        const float n = (float) i / 2000.0f;
        const auto s = getText (n, 0);
        if (s == x) { if (off > -1.0f) { best = n; off = -1.0f; } break; }
        const float d = std::abs (number (s) - number (x)) + (rest (s) == rest (x) ? 0.0f : 1000.0f) + ((s.containsChar ('-') != x.containsChar ('-')) ? 500.0f : 0.0f);
        if (d < off) { off = d; best = n; }
    }
    return best;
}

namespace
{
juce::String percent (float v) { return juce::String (juce::roundToInt (v * 100.0f)) + "%"; }
juce::String off (float v) { return v < 0.005f ? juce::String ("off") : percent (v); }
juce::String loudnessWord (float v) { static const char* w[] = { "ppp", "pp", "p", "mp", "mf", "f", "ff", "fff" }; return juce::String (w[juce::jlimit (0, 7, (int) (v * 8.0f))]) + ", " + percent (v); }
juce::String characterWord (float v) { return v < 0.485f ? "real " + juce::String (juce::roundToInt ((0.5f - v) * 200.0f)) : v > 0.515f ? "synth " + juce::String (juce::roundToInt ((v - 0.5f) * 200.0f)) : juce::String ("neutral"); }
template <int N> juce::String pairWord (float v)
{
    static const char* a[] = { "silk ", "wool ", "polyester " }; static const char* b[] = { "rust ", "porcelain ", "bark " };
    return std::abs (v) < 0.02f ? juce::String ("neutral") : juce::String (v < 0 ? a[N] : b[N]) + percent (std::abs (v));
}
juce::String ringWord (float v) { return std::abs (v) < 0.02f ? juce::String ("natural") : (v > 0 ? "longer " : "shorter ") + juce::String (juce::roundToInt (std::abs (v) * 100.0f)); }
juce::String seconds (float v) { return v < 1.0f ? juce::String (juce::roundToInt (v * 1000.0f)) + " ms" : juce::String (v, 2) + " s"; }
juce::String longSeconds (float v) { return juce::String (v, 1) + " s"; }
juce::String airWord (float v) { return (v < 0.4f ? "dark, " : v > 0.65f ? "bright, " : "neutral, ") + percent (v); }
juce::String humanWord (float v) { return juce::String (juce::roundToInt (v * 200.0f)) + "%"; }
juce::String metres (float v) { return juce::String (v, 2) + " m"; }
juce::String degrees (float v) { return juce::String (juce::roundToInt (v)) + " deg"; }
juce::String placeWord (float v) { return std::abs (v - 1.0f) < .015f ? juce::String ("as the place") : percent (v) + " of it"; }
juce::String signedPercent (float v) { const int n = juce::roundToInt (v * 100.0f); return (n > 0 ? "+" : "") + juce::String (n) + "%"; }
juce::String semitones (float v) { return (v > 0.005f ? "+" : "") + juce::String (v, std::abs (v - std::round (v)) < 0.005f ? 0 : 2) + " st"; }
juce::String cents (float v) { const int n = juce::roundToInt (v); return (n > 0 ? "+" : "") + juce::String (n) + " ct"; }
// the same words as on the players page
juce::String playerTime (float v) { return juce::String (juce::roundToInt (v * (12.0f + 60.0f * v))) + " ms"; }
juce::String playerTone (float v) { return juce::String (v * (.5f + 3.0f * v), 1) + " st"; }
juce::String playerSpace (float v) { return juce::String (.95f * std::pow (3.0f, 2.0f * v - 1.0f), 1) + " m"; }
juce::String decibels (float v) { return juce::String (v, 1) + " dB"; }
}

std::vector<std::unique_ptr<Knob>> makeKnobs()
{
    std::vector<std::unique_ptr<Knob>> k;
    const auto add = [&k] (int s, const char* id, const char* name, Knob::Way w, float lo, float hi, float d, Knob::Say say, juce::StringArray list = {}) { k.push_back (std::make_unique<Knob> (s, id, name, w, lo, hi, d, say, std::move (list))); };
    using W = Knob::Way;
    add (0, "force", "dynamics", W::plain, 0, 1, .7f, loudnessWord);
    add (1, "life", "variation", W::plain, 0, 1, .5f, percent);
    add (2, "space", "reverb mix", W::plain, 0, 1, .3f, percent);
    add (3, "character", "character", W::middle, 0, 1, .5f, characterWord);
    add (4, "silk", "silk or rust", W::middle, -1, 1, 0, pairWord<0>);
    add (5, "wool", "wool or porcelain", W::middle, -1, 1, 0, pairWord<1>);
    add (6, "polyester", "polyester or bark", W::middle, -1, 1, 0, pairWord<2>);
    add (7, "layers", "drum and synth", W::words, 0, 5, 0, nullptr, { "blend", "real start", "synth start", "real lows", "synth lows", "together" });
    add (8, "noise", "noise", W::plain, 0, 1, .45f, percent);
    add (9, "ring", "decay", W::middle, -1, 1, 0, ringWord);
    add (10, "answer", "resonance", W::plain, 0, 1.6f, 0, off);
    add (11, "handover", "crossfade", W::stretched, .02f, 3, .25f, seconds);
    add (12, "becomes", "synth", W::words, 0, 3, 0, nullptr, { "deep", "reed", "glass", "fog" });
    add (13, "decay", "reverb length", W::stretched, .1f, 4, 1, placeWord);
    add (14, "air", "reverb tone", W::plain, 0, 1, .5f, airWord);
    add (15, "distance", "reverb distance", W::plain, 0, 1, .5f, percent);
    add (16, "drive", "drive", W::plain, 0, 1, 0, off);
    add (17, "crush", "crush", W::plain, 0, 1, 0, off);
    add (18, "skip", "stutter", W::plain, 0, 1, 0, off);
    add (19, "spring", "spring reverb", W::plain, 0, 1, 0, off);
    add (20, "backwards", "reverse", W::plain, 0, 1, 0, off);
    add (21, "approach", "reverse length", W::stretched, .12f, 3, .6f, seconds);
    add (22, "rolls", "roll shape", W::words, 0, 3, 0, nullptr, { "steady", "waves", "mist", "flares" });
    add (23, "pace", "roll speed", W::stretched, 1, 24, 6, longSeconds);
    add (24, "together", "roll sync", W::plain, 0, 1, .5f, percent);
    add (25, "depth", "roll depth", W::plain, 0, 1, .8f, percent);
    add (26, "human", "humanize", W::plain, 0, 1, .5f, humanWord);
    add (27, "volume", "volume", W::plain, 0, 1, .8f, percent);
    add (28, "morph", "morph", W::plain, 0, 1, 0, percent);
    add (30, "swing", "swing", W::plain, 0, 1, 0, percent);
    add (31, "fills", "ghost notes", W::plain, 0, 1, .25f, percent);
    add (32, "youx", "you, sideways", W::middle, -10, 10, 0, metres);
    add (33, "youy", "you, forward", W::middle, -10, 10, 0, metres);
    add (34, "youz", "you, up", W::middle, -6, 6, 0, metres);
    add (35, "youturn", "you, turning", W::middle, -180, 180, 0, degrees);
    add (36, "listening", "listening on", W::words, 0, 4, 1, nullptr, { "loudspeakers", "headphones", "headphones, another head", "headphones, larger ears", "headphones, smaller ears" });
    add (37, "play", "play", W::onOff, 0, 1, 0, nullptr);
    add (38, "lookahead", "look ahead", W::onOff, 0, 1, 0, nullptr);
    add (39, "apart", "separate outputs", W::onOff, 0, 1, 0, nullptr);
    add (40, "place", "room", W::words, 0, 11, 0, nullptr, { "concert hall", "studio", "wooden room", "church", "temple", "cave", "cistern", "courtyard", "tent", "forest", "open land", "gorge" });
    add (41, "pattern", "pattern", W::words, 0, 3, 0, nullptr, { "1", "2", "3", "4" });
    add (42, "density", "density", W::plain, 0, 1, 1, percent);
    for (int s = 0; s < pk::kSeats; ++s)
    {
        const auto id = "drum" + juce::String (s + 1), n = "drum " + juce::String (s + 1) + " ";
        const auto one = [&] (int j, const char* i, const char* name, Knob::Way w, float lo, float hi, float d, Knob::Say say) { k.push_back (std::make_unique<Knob> (48 + s * 14 + j, id + i, n + name, w, lo, hi, d, say)); };
        one (0, "around", "direction", W::middle, -180, 180, 0, degrees);
        one (1, "distance", "distance", W::stretched, .5f, 16, 5, metres);
        one (2, "height", "height", W::middle, -6, 6, 0, metres);
        one (3, "loudness", "volume", W::middle, -24, 12, 0, decibels);
        one (4, "mute", "mute", W::onOff, 0, 1, 0, nullptr);
        one (5, "solo", "solo", W::onOff, 0, 1, 0, nullptr);
        one (6, "hall", "reverb", W::middle, 0, 2, 1, percent);
        one (7, "attack", "attack", W::middle, -1, 1, 0, signedPercent);
        one (8, "sustain", "sustain", W::middle, -1, 1, 0, signedPercent);
        one (9, "coarse", "coarse", W::middle, -24, 24, 0, semitones);
        one (10, "fine", "fine", W::middle, -100, 100, 0, cents);
        one (11, "timing", "player timing", W::plain, 0, 1, .5f, playerTime);
        one (12, "tone", "player tone", W::plain, 0, 1, .5f, playerTone);
        one (13, "spacing", "player spacing", W::plain, 0, 1, .5f, playerSpace);
    }
    return k;
}
