// Loads the built VST3 the way a host does and plays it: notes, the song, separate outputs, look ahead, saving and loading, other rates and odd blocks.
//   perkiestra_host_test <perkiestra.vst3>
#include <juce_audio_processors/juce_audio_processors.h>
#include <juce_events/juce_events.h>

namespace
{
int failures = 0;
void check (bool ok, const juce::String& what) { std::printf ("  %s  %s\n", ok ? "ok  " : "FAIL", what.toRawUTF8()); if (! ok) ++failures; }
float db (double x) { return (float) (10.0 * std::log10 (x + 1.0e-20)); }

struct Song final : juce::AudioPlayHead
{
    double beat = 0, bpm = 120; bool runs = false;
    juce::Optional<PositionInfo> getPosition() const override { PositionInfo p; p.setBpm (bpm); p.setPpqPosition (beat); p.setIsPlaying (runs); p.setTimeSignature (TimeSignature { 4, 4 }); return p; }
};

struct Rig
{
    juce::VST3PluginFormat format;
    std::unique_ptr<juce::AudioPluginInstance> p;
    Song song;
    double rate = 48000;
    int bad = 0;
    std::vector<double> level;   // of every output, from the last run
    float peak = 0;

    void prepare (double sr, int block) { rate = sr; p->releaseResources(); p->setRateAndBufferSizeDetails (sr, block); p->prepareToPlay (sr, block); }
    // events: seconds, message
    void run (double seconds, int block, std::vector<std::pair<double, juce::MidiMessage>> events = {})
    {
        const int ch = p->getTotalNumOutputChannels();
        juce::AudioBuffer<float> b (juce::jmax (2, ch), block);
        level.assign ((size_t) ch / 2, 0.0); peak = 0;
        const auto total = (juce::int64) (seconds * rate); juce::int64 at = 0;
        while (at < total)
        {
            const int n = (int) juce::jmin ((juce::int64) block, total - at);
            juce::AudioBuffer<float> part (b.getArrayOfWritePointers(), b.getNumChannels(), n);
            part.clear();
            juce::MidiBuffer m;
            for (auto& e : events) { const auto t = (juce::int64) (e.first * rate); if (t >= at && t < at + n) m.addEvent (e.second, (int) (t - at)); }
            p->processBlock (part, m);
            for (int c = 0; c < ch; ++c)
                for (int i = 0; i < n; ++i) { const float x = part.getSample (c, i); if (! std::isfinite (x) || std::abs (x) > 8.0f) ++bad; level[(size_t) c / 2] += (double) x * x; if (c < 2) peak = juce::jmax (peak, std::abs (x)); }
            at += n;
            if (song.runs) song.beat += n / rate * song.bpm / 60.0;
        }
        for (auto& x : level) x /= (double) total * 2;
    }
    juce::AudioProcessorParameter* knob (const juce::String& name) { for (auto* q : p->getParameters()) if (q->getName (64) == name) return q; std::printf ("  no parameter called %s\n", name.toRawUTF8()); ++failures; return p->getParameters()[0]; }
    void set (const juce::String& name, const juce::String& text) { auto* q = knob (name); q->setValueNotifyingHost (q->getValueForText (text)); }
    void wait (int ms) { juce::MessageManager::getInstance()->runDispatchLoopUntil (ms); }
};
juce::MidiMessage on (int note, int v = 100, int ch = 1) { return juce::MidiMessage::noteOn (ch, note, (juce::uint8) v); }
juce::MidiMessage offN (int note, int ch = 1) { return juce::MidiMessage::noteOff (ch, note); }
}

int main (int argc, char** argv)
{
    juce::ScopedJuceInitialiser_GUI gui;
    if (argc < 2) { std::printf ("which plugin?\n"); return 2; }
    Rig r;
    juce::OwnedArray<juce::PluginDescription> found;
    r.format.findAllTypesForFile (found, argv[1]);
    if (found.isEmpty()) { std::printf ("FAIL: nothing found in %s\n", argv[1]); return 1; }
    juce::String error;
    const auto make = [&] { auto x = r.format.createInstanceFromDescription (*found[0], 48000.0, 256, error); if (x == nullptr) std::printf ("FAIL: %s\n", error.toRawUTF8()); return x; };
    const auto t0 = juce::Time::getMillisecondCounterHiRes();
    r.p = make(); if (r.p == nullptr) return 1;
    std::printf ("%s %s, %d outputs, %d parameters, made in %.0f ms\n", found[0]->name.toRawUTF8(), found[0]->version.toRawUTF8(), r.p->getBusCount (false), r.p->getParameters().size(), juce::Time::getMillisecondCounterHiRes() - t0);
    r.p->setPlayHead (&r.song);
    r.p->enableAllBuses();
    check (r.p->getBusCount (false) == 9, "nine outputs: the main one and one for every drum");
    r.prepare (48000, 256);
    r.wait (60);

    std::printf ("notes\n");
    r.run (1.0, 256);
    check (r.level[0] < 1.0e-9, "nothing starts by itself");
    r.run (1.0, 256, { { .1, on (36) }, { .4, on (43) }, { .7, on (52) } });
    std::printf ("       %.1f dB, peak %.2f\n", db (r.level[0]), r.peak);
    check (db (r.level[0]) > -50 && r.peak > .1f, "it plays before its window was ever open");
    double others = 0; for (size_t i = 1; i < r.level.size(); ++i) others += r.level[i];
    check (others == 0, "the other outputs are silent until they are asked for");
    r.run (4.0, 256);
    // no two strokes are the same, so it takes a few of them
    const auto strokes = [&] (int v) { double sum = 0; for (int i = 0; i < 6; ++i) { r.run (.5, 256, { { .05, on (36, v) } }); sum += r.level[0]; r.run (2.0, 256); } return db (sum / 6); };
    const float soft = strokes (20), loud = strokes (120);
    std::printf ("       velocity 20: %.1f dB, 120: %.1f dB\n", soft, loud);
    check (loud - soft > 12, "single strokes follow velocity");
    r.set ("dynamics", "ppp, 0%");
    const float same = strokes (120);
    check (std::abs (same - loud) < 2.5f, "and not the mod wheel: " + juce::String (same, 1) + " dB");
    r.set ("dynamics", "f, 70%"); r.run (4.0, 256);
    r.run (.6, 256, { { .0, juce::MidiMessage::controllerEvent (1, 1, 10) } }); r.wait (120);
    check (std::abs (r.knob ("dynamics")->getValue() - 10 / 127.0f) < .02f, "the mod wheel moves the dynamics, and the host sees it: " + r.knob ("dynamics")->getCurrentValueAsText());
    r.set ("dynamics", "f, 70%");

    std::printf ("the song\n");
    r.set ("play", "on");
    r.run (2.0, 256);
    check (r.level[0] < 1.0e-9, "with the song standing still, it waits");
    r.song.runs = true; r.run (4.0, 256);
    std::printf ("       %.1f dB, peak %.2f\n", db (r.level[0]), r.peak);
    check (db (r.level[0]) > -40, "it plays with the song");
    r.song.runs = false; r.run (4.0, 256); r.run (3.0, 256);
    check (r.level[0] < 1.0e-7, "it stops with the song");
    r.song.runs = true; r.song.beat = 0;
    for (int i = 0; i < 6; ++i) { r.song.beat = 4; r.run (1.0, 256); }
    check (r.bad == 0, "it can be thrown around in a loop");

    std::printf ("separate outputs\n");
    r.set ("separate outputs", "on"); r.run (4.0, 256);
    std::printf ("       main %.1f, drums", db (r.level[0])); for (size_t i = 1; i < r.level.size(); ++i) std::printf (" %.0f", db (r.level[i])); std::printf ("\n");
    check (r.level.size() == 9 && db (r.level[1]) > -60 && db (r.level[2]) > -60 && db (r.level[3]) > -60, "every drum has an output of its own");
    check (db (r.level[0]) < db (r.level[1]) && db (r.level[0]) > -75, "the hall stays in the main one");
    r.set ("separate outputs", "off"); r.song.runs = false; r.set ("play", "off"); r.run (4.0, 256);

    std::printf ("solo, hall, places\n");
    {
        const auto play = [&] { r.run (.6, 256, { { .05, on (36, 110) }, { .3, on (48, 110) } }); };
        r.set ("separate outputs", "on"); r.set ("drum 2 solo", "on"); r.run (1.0, 256); play();
        check (db (r.level[1]) < -90 && db (r.level[2]) > -60, "solo leaves one drum");
        r.set ("drum 2 solo", "off"); r.run (3.0, 256);
        r.set ("reverb mix", "80%"); r.set ("drum 1 reverb", "0%"); r.set ("drum 2 reverb", "0%"); r.run (1.0, 256); play(); const float dry = db (r.level[0]);
        r.set ("drum 1 reverb", "100%"); r.set ("drum 2 reverb", "100%"); r.run (1.0, 256); play(); const float wet = db (r.level[0]);
        std::printf ("       %.1f and %.1f dB\n", dry, wet);
        check (wet - dry > 12, "every drum has its own share of the hall");
        r.set ("separate outputs", "off");
        for (const auto* place : { "studio", "church", "cave", "cistern", "courtyard", "forest", "open land", "gorge" }) { r.set ("room", place); play(); }
        check (r.bad == 0 && r.knob ("room")->getCurrentValueAsText() == "gorge", "and there are places to go to");
        r.set ("room", "concert hall"); r.set ("reverb mix", "30%"); r.run (4.0, 256);
    }

    std::printf ("shape and patterns\n");
    {
        const auto play = [&] { double sum = 0; for (int i = 0; i < 4; ++i) { r.run (.5, 256, { { .05, on (36, 110) } }); sum += r.level[0]; r.run (1.5, 256); } return db (sum / 4); };
        const float plain = play();
        r.set ("drum 1 attack", "-100%"); r.set ("drum 1 sustain", "-100%"); r.run (.5, 256); const float small = play();
        r.set ("drum 1 attack", "+100%"); r.set ("drum 1 sustain", "+100%"); r.run (.5, 256); const float large = play();
        std::printf ("       %.1f, %.1f and %.1f dB\n", small, plain, large);
        check (small < plain - 5 && large > plain + 5, "attack and sustain of one drum");
        r.set ("drum 1 attack", "0%"); r.set ("drum 1 sustain", "0%");
        for (const auto* st : { "+12 st", "-7 st", "0 st" }) { r.set ("drum 1 coarse", st); r.run (.3, 256, { { .1, on (36) } }); }
        check (r.bad == 0 && r.knob ("drum 1 coarse")->getCurrentValueAsText() == "0 st", "coarse can be moved while it plays");
        r.song.runs = false; r.run (3.0, 256);
        r.run (2.0, 256, { { .1, on (12, 100) } }); const float held = db (r.level[0]);
        r.run (.5, 256, { { .0, juce::MidiMessage::noteOff (1, 12) } }); r.run (5.0, 256); r.run (1.0, 256);
        check (held > -40 && r.level[0] < 1.0e-6, "the key c-1 plays the first pattern for as long as it is held");
    }

    std::printf ("look ahead\n");
    check (r.p->getLatencySamples() == 0, "no delay when played by hand");
    r.set ("look ahead", "on"); r.wait (120);
    std::printf ("       %d samples\n", r.p->getLatencySamples());
    check (r.p->getLatencySamples() == 2880, "sixty milliseconds, and the host knows");
    // a person may be a little early or late, but never before the note, and the host waits sixty milliseconds for both
    r.run (.005, 64, { { 0.0, on (36) } }); const float early = r.peak;
    r.run (.5, 256); check (r.peak > .1f && early < .001f, "strokes come, later");
    r.set ("look ahead", "off"); r.wait (120); r.run (3.0, 256);

    std::printf ("a seaboard\n");
    r.run (1.0, 256, { { .05, juce::MidiMessage::pitchWheel (3, 8192) }, { .1, on (36, 100, 3) }, { .2, juce::MidiMessage::pitchWheel (3, 8600) }, { .25, juce::MidiMessage::controllerEvent (3, 74, 100) }, { .3, juce::MidiMessage::channelPressureChange (3, 90) }, { .6, offN (36, 3) } });
    check (r.peak > .1f, "glide, slide and press do no harm");

    std::printf ("saving\n");
    r.set ("drum 1 direction", "120 deg"); r.set ("drum 2 height", "-3.00 m"); r.set ("character", "synth 60"); r.set ("crossfade", "1.00 s"); r.run (.1, 256);
    juce::MemoryBlock state; r.p->getStateInformation (state);
    std::printf ("       %d bytes\n", (int) state.getSize());
    {
        Rig z; z.p = make(); z.p->setPlayHead (&z.song); z.p->enableAllBuses(); z.p->setStateInformation (state.getData(), (int) state.getSize()); z.prepare (48000, 256); z.wait (60);
        int off = 0; for (int i = 0; i < r.p->getParameters().size(); ++i) { if (r.p->getParameters()[i]->getName (40).startsWith ("MIDI CC")) continue; const auto a = r.p->getParameters()[i]->getValue(), b = z.p->getParameters()[i]->getValue(); if (std::abs (a - b) > 1.0e-4f) { ++off; std::printf ("       %s: %f %f\n", r.p->getParameters()[i]->getName (40).toRawUTF8(), a, b); } }
        check (off == 0, "every setting comes back");
        z.run (1.0, 256, { { .1, on (36) } }); check (z.peak > .05f, "and it plays");
        juce::MemoryBlock broken (state); for (size_t i = 200; i < broken.getSize(); i += 97) broken[i] = (char) (broken[i] ^ 0x5a);
        z.p->setStateInformation (broken.getData(), (int) broken.getSize()); z.p->setStateInformation ("nonsense", 8); z.wait (60);
        z.run (.5, 256, { { .1, on (36) } }); check (z.bad == 0, "broken files do no harm");
    }

    std::printf ("a project from 2.0.0\n");
    if (const auto xml = juce::AudioProcessor::getXmlFromBinary (state.getData(), (int) state.getSize()); xml != nullptr && xml->getChildByName ("IComponent") != nullptr)
    {
        juce::MemoryBlock old; juce::File (__FILE__).getSiblingFile ("project-2.0.0.bin").loadFileAsData (old);
        auto* c = xml->getChildByName ("IComponent"); c->deleteAllTextElements(); c->addTextElement (old.toBase64Encoding());
        if (auto* e = xml->getChildByName ("IEditController")) xml->removeChildElement (e, true);
        juce::MemoryBlock wrapped; juce::AudioProcessor::copyXmlToBinary (*xml, wrapped);
        Rig z; z.p = make(); z.p->setPlayHead (&z.song); z.p->enableAllBuses(); z.p->setStateInformation (wrapped.getData(), (int) wrapped.getSize()); z.prepare (48000, 256); z.wait (120);
        check (old.getSize() > 1000 && z.knob ("character")->getCurrentValueAsText() == "synth 42" && z.knob ("drum 1 direction")->getCurrentValueAsText() == "-40 deg", "its settings are there: " + z.knob ("character")->getCurrentValueAsText());
        z.set ("play", "on"); z.song.runs = true; z.run (4.0, 256);
        std::printf ("       %.1f dB\n", db (z.level[0]));
        check (db (z.level[0]) > -40 && z.bad == 0, "and it plays its rhythm before the window is open");
    }
    else check (false, "no way to build the old project");

    std::printf ("words\n");
    {
        int wrong = 0;
        for (auto* q : r.p->getParameters())
            for (float x : { 0.f, .13f, .37f, .5f, .81f, 1.f })
            {
                const auto t = q->getText (x, 64); const auto back = q->getText (q->getValueForText (t), 64);
                if (q->getName (40).startsWith ("MIDI CC")) continue;
                if (t != back) { if (++wrong < 6) std::printf ("       %s: %s -> %s\n", q->getName (40).toRawUTF8(), t.toRawUTF8(), back.toRawUTF8()); }
            }
        check (wrong == 0, "what a parameter says, it also understands");
    }

    std::printf ("rates and blocks\n");
    r.song.runs = true; r.set ("play", "on");
    for (auto [sr, block] : { std::pair { 44100.0, 441 }, { 44100.0, 64 }, { 88200.0, 512 }, { 96000.0, 1024 }, { 48000.0, 1 }, { 48000.0, 37 }, { 48000.0, 2048 }, { 22050.0, 128 }, { 192000.0, 256 } })
    {
        r.prepare (sr, block); r.wait (20); r.song.beat = 0;
        r.run (.3, block); r.run (block < 8 ? .8 : 2.0, block);
        std::printf ("       %6.0f hz, %4d: %.1f dB\n", sr, block, db (r.level[0]));
        check (r.bad == 0 && db (r.level[0]) > -45 && db (r.level[0]) < -8, "fine");
    }
    check (r.bad == 0, "no bad samples anywhere");
    std::printf (failures == 0 ? "all fine\n" : "%d failed\n", failures);
    r.p.reset();
    return failures == 0 ? 0 : 1;
}
