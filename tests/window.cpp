// Opens the plugin's window in a small host and keeps it playing in real time, without a sound card, so that somebody (or a script) can click in it.
//   perkiestra_window_test <perkiestra.vst3> <seconds> [song] [moves] [file]     file: writes a second of the song to a file in the end, with the window
//   still open: whatever it shows, the ensemble has to be in it. song: the song runs too, at 120 bpm. moves: the host moves things, then opens another project
//   reopen: nothing else but this. a project is loaded, the window is opened, closed and opened again, <seconds> each time, and everything has to stay as it was
#include <juce_audio_processors/juce_audio_processors.h>
#include <juce_gui_basics/juce_gui_basics.h>

namespace
{
struct Song final : juce::AudioPlayHead
{
    std::atomic<double> beat { 0 }; bool runs = false;
    juce::Optional<PositionInfo> getPosition() const override { PositionInfo p; p.setBpm (120.0); p.setPpqPosition (beat.load()); p.setIsPlaying (runs); return p; }
};
struct Player final : juce::Thread
{
    Player (juce::AudioPluginInstance& x, Song& s) : Thread ("sound"), p (x), song (s) { startThread(); }
    ~Player() override { stopThread (2000); }
    void run() override
    {
        juce::AudioBuffer<float> b (juce::jmax (2, p.getTotalNumOutputChannels()), 480);
        auto next = juce::Time::getMillisecondCounterHiRes();
        while (! threadShouldExit())
        {
            juce::MidiBuffer m; b.clear(); p.processBlock (b, m);
            top = juce::jmax (top.load(), b.getMagnitude (0, 0, 480)); if (song.runs) song.beat = song.beat + 480 / 48000.0 * 2;
            next += 10; const auto now = juce::Time::getMillisecondCounterHiRes(); if (next > now) wait ((int) (next - now)); else next = now;
        }
    }
    juce::AudioPluginInstance& p; Song& song; std::atomic<float> top { 0 };
};

// what a project holds, as the plugin hands it to the host
juce::var inside (juce::AudioPluginInstance& p)
{
    juce::MemoryBlock all; p.getStateInformation (all);
    const auto xml = juce::AudioProcessor::getXmlFromBinary (all.getData(), (int) all.getSize());
    if (xml == nullptr || xml->getChildByName ("IComponent") == nullptr) return {};
    juce::MemoryBlock own; own.fromBase64Encoding (xml->getChildByName ("IComponent")->getAllSubText());
    if (own.getSize() < 13) return {};
    juce::MemoryInputStream in (static_cast<const char*> (own.getData()) + 12, own.getSize() - 12, false);
    juce::GZIPDecompressorInputStream unzip (&in, false);
    return juce::JSON::parse (unzip.readEntireStreamAsString());
}
void put (juce::AudioPluginInstance& p, const juce::File& f)
{
    juce::MemoryBlock all, own; p.getStateInformation (all); f.loadFileAsData (own);
    auto xml = juce::AudioProcessor::getXmlFromBinary (all.getData(), (int) all.getSize());
    auto* c = xml->getChildByName ("IComponent"); c->deleteAllTextElements(); c->addTextElement (own.toBase64Encoding());
    if (auto* e = xml->getChildByName ("IEditController")) xml->removeChildElement (e, true);
    juce::AudioProcessor::copyXmlToBinary (*xml, all); p.setStateInformation (all.getData(), (int) all.getSize());
}
// the same project with the modulators open or closed at the side of the window
void side (juce::AudioPluginInstance& p, bool open)
{
    juce::MemoryBlock all, own; p.getStateInformation (all);
    auto xml = juce::AudioProcessor::getXmlFromBinary (all.getData(), (int) all.getSize());
    auto* c = xml->getChildByName ("IComponent"); own.fromBase64Encoding (c->getAllSubText());
    auto v = inside (p); v.getDynamicObject()->setProperty ("panel", open);
    juce::MemoryOutputStream out; out.write (own.getData(), 12);
    { juce::GZIPCompressorOutputStream zip (out, 6); const auto t = juce::JSON::toString (v, true); zip.write (t.toRawUTF8(), t.getNumBytesAsUTF8()); }
    c->deleteAllTextElements(); c->addTextElement (out.getMemoryBlock().toBase64Encoding());
    if (auto* e = xml->getChildByName ("IEditController")) xml->removeChildElement (e, true);
    juce::AudioProcessor::copyXmlToBinary (*xml, all); p.setStateInformation (all.getData(), (int) all.getSize());
}
// every setting and everything the window keeps, one per line
juce::StringArray told (juce::AudioPluginInstance& p)
{
    juce::StringArray o;
    for (auto* q : p.getParameters()) if (! q->getName (40).startsWith ("MIDI CC")) o.add (q->getName (40) + ": " + juce::String (q->getValue(), 3));
    const auto v = inside (p), snap = juce::JSON::parse (v["snap"].toString());
    o.add ("page: " + v["page"].toString());
    if (auto* s = snap.getDynamicObject()) for (const auto& k : s->getProperties()) if (k.name != juce::Identifier ("base")) o.add (k.name.toString() + ": " + juce::JSON::toString (k.value, true));
    if (const auto* a = v["pieces"].getArray()) for (int i = 0; i < a->size(); ++i) o.add ("piece " + juce::String (i) + ": " + juce::String ((*a)[i].toString().length()) + " letters");
    return o;
}
int reopen (juce::AudioPluginInstance& p, Song& song, int ms)
{
    const auto pass = [] (int ms) { juce::MessageManager::getInstance()->runDispatchLoopUntil (ms); };
    Player player (p, song);
    put (p, juce::File (__FILE__).getSiblingFile ("project-3.0.0.bin")); pass (300);
    float shape = 0;   // how wide the window was for its height
    const auto open = [&]
    {
        std::unique_ptr<juce::AudioProcessorEditor> e (p.createEditorAndMakeActive());
        juce::DocumentWindow w ("perkiestra", juce::Colours::black, 0);
        w.setUsingNativeTitleBar (true); w.setContentNonOwned (e.get(), true); w.setTopLeftPosition (0, 0); w.setVisible (true); pass (ms);
        shape = (float) e->getWidth() / (float) e->getHeight();
        w.clearContentComponent(); w.setVisible (false);
    };
    int bad = 0;
    const auto same = [&] (const char* what, const juce::StringArray& a, const juce::StringArray& b)
    {
        int n = 0;
        for (int i = 0; i < juce::jmax (a.size(), b.size()); ++i) if (a[i] != b[i] && ++n <= 6) std::printf ("       was %s\n       now %s\n", a[i].substring (0, 150).toRawUTF8(), b[i].substring (0, 150).toRawUTF8());
        std::printf ("%s %s: %d of %d different\n", n > 0 ? "FAIL" : "  ok", what, n, a.size()); std::fflush (stdout); bad += n > 0;
    };
    auto first = told (p);
    if (first.size() < 60 || ! first.joinIntoString (" ").contains ("havana")) { std::printf ("FAIL the project did not load\n"); return 1; }
    open(); auto then = told (p);
    /* the keys are written in another way since 3.1: several drums can share one */
    for (auto* l : { &first, &then }) for (int i = l->size(); --i >= 0;) if ((*l)[i].startsWith ("piece 9")) l->remove (i);
    same ("the window was opened", first, then);
    for (auto* q : p.getParameters()) { const auto n = q->getName (40); if (n == "character") q->setValueNotifyingHost (.9f); if (n == "drum 2 coarse") q->setValueNotifyingHost (.7f); }
    pass (300); const auto moved = told (p);
    open(); open();
    auto now = told (p);
    /* the window may catch up with what the host has moved while it was closed: only the settings themselves have to agree here */
    for (auto* l : { &now, const_cast<juce::StringArray*> (&moved) }) for (int i = l->size(); --i >= 0;) if ((*l)[i].startsWith ("p: ") || (*l)[i].startsWith ("seats: ") || (*l)[i].startsWith ("piece ")) l->remove (i);
    same ("closed, something moved by the host, opened twice more", moved, now);
    side (p, true); pass (300); const auto wide = told (p); open();
    std::printf ("%s with the modulators open the window is wider: %.2f\n", std::abs (shape - 1600.0f / 760.0f) < .02f ? "  ok" : "FAIL", shape); bad += std::abs (shape - 1600.0f / 760.0f) >= .02f;
    same ("opened with the modulators at its side", wide, told (p));
    if (! (bool) inside (p)["panel"]) { std::printf ("FAIL the panel is forgotten\n"); ++bad; }
    return bad > 0 ? 1 : 0;
}
}

int main (int argc, char** argv)
{
    juce::ScopedJuceInitialiser_GUI gui;
    if (argc < 3) return 2;
    juce::VST3PluginFormat format; juce::OwnedArray<juce::PluginDescription> found; format.findAllTypesForFile (found, argv[1]);
    if (found.isEmpty()) { std::printf ("nothing found\n"); return 1; }
    juce::String error; auto p = format.createInstanceFromDescription (*found[0], 48000.0, 480, error);
    if (p == nullptr) { std::printf ("%s\n", error.toRawUTF8()); return 1; }
    const juce::StringArray how (argv + 3, argc - 3);
    Song song; song.runs = how.contains ("song"); p->setPlayHead (&song); p->enableAllBuses(); p->prepareToPlay (48000.0, 480);
    if (how.contains ("reopen")) return reopen (*p, song, 1000 * juce::String (argv[2]).getIntValue());
    float most = 0;
    juce::MemoryBlock before;
    {
        auto player = std::make_unique<Player> (*p, song);
        std::unique_ptr<juce::AudioProcessorEditor> e (p->createEditorAndMakeActive());
        if (e == nullptr) { std::printf ("no window\n"); return 1; }
        juce::DocumentWindow w ("perkiestra", juce::Colours::black, 0);
        w.setUsingNativeTitleBar (true); w.setContentNonOwned (e.get(), true); w.setTopLeftPosition (0, 0); w.setVisible (true);
        std::printf ("window %d x %d\n", e->getWidth(), e->getHeight()); std::fflush (stdout);
        for (int i = 0; i < juce::String (argv[2]).getIntValue(); ++i)
        {
            if (how.contains ("moves"))
                for (auto* q : p->getParameters())
                {
                    const auto n = q->getName (30);
                    if (i == 5 && (n == "character" || n == "you, up")) q->setValueNotifyingHost (.9f);
                    if (i == 5 && n == "drum 2 direction") q->setValueNotifyingHost (.1f);
                }
            if (how.contains ("moves") && i == 4) p->getStateInformation (before);
            if (how.contains ("moves") && i == 9) p->setStateInformation (before.getData(), (int) before.getSize());
            juce::MessageManager::getInstance()->runDispatchLoopUntil (1000);
            const float x = player->top.exchange (0); most = juce::jmax (most, x);
            juce::String moved; for (auto* q : p->getParameters()) if (! q->getName (30).startsWith ("MIDI CC") && std::abs (q->getValue() - q->getDefaultValue()) > .001f) moved << q->getName (30) << " " << q->getCurrentValueAsText() << ", ";
            std::printf ("%d s: peak %.2f  %s\n", i + 1, x, moved.toRawUTF8()); std::fflush (stdout);
        }
        if (how.contains ("file"))
        {
            player.reset();
            for (auto* q : p->getParameters()) if (q->getName (30) == "separate outputs") q->setValueNotifyingHost (1.0f);
            const auto second = [&] (const char* what)
            {
                juce::AudioBuffer<float> b (p->getTotalNumOutputChannels(), 480);
                float drums = 0;
                for (int i = 0; i < 100; ++i)
                {
                    juce::MidiBuffer m; if (i == 5) m.addEvent (juce::MidiMessage::noteOn (1, 36, (juce::uint8) 110), 0);
                    b.clear(); p->processBlock (b, m); drums = juce::jmax (drums, b.getMagnitude (2, 0, 480));
                }
                std::printf ("%s: the first drum of the ensemble %.3f\n", what, drums);
                return drums;
            };
            second ("live");
            p->setNonRealtime (true); p->prepareToPlay (48000.0, 480);
            const bool there = second ("to a file") > .01f;
            p->setNonRealtime (false); p->prepareToPlay (48000.0, 480);
            second ("live again");
            if (! there) { std::printf ("FAIL: the ensemble is not in the file\n"); most = 9; }
        }
        w.clearContentComponent(); w.setVisible (false); e.reset();
    }
    return most < 1.01f ? 0 : 1;
}
