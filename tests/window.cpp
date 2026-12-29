// Opens the plugin's window in a small host and keeps it playing in real time, without a sound card, so that somebody (or a script) can click in it.
//   perkiestra_window_test <perkiestra.vst3> <seconds> [song] [moves] [file]     file: writes a second of the song to a file in the end, with the window
//   still open: whatever it shows, the ensemble has to be in it. song: the song runs too, at 120 bpm. moves: the host moves things, then opens another project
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
